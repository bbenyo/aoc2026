import { Problem, Location } from "./problem"
import { PriorityQueue, Node } from "./heap"
import { ReturnStatement } from "@angular/compiler"
import { provideLocationMocks } from "@angular/common/testing"

class SearchNode implements Node {
    robots: Location[]
    steps: number
    h: number
    key: string

    constructor(r: Location[], steps: number, h: number) {
        this.key = r.toString();
        this.robots = r;
        this.steps = steps;
        this.h = h;  // Heuristic
        // Heuristic is max distance to the goal for any robot
        // The overall solution can't be less than the max dist for any robot
    }

    solved(board: Board): boolean {
        for (const r of this.robots) {
            if (board.board[r.i][r.j] != 'S') {
                return false
            }
        }
        return true
    }
}

class Board {
    board: string[][] = []
    distances: number[][] = []
    day10: Problem

    init_distances() {
        for (let i=0; i<this.board.length; ++i) {
            this.distances[i] = []
            for (let j=0; j<this.board[i].length; ++j) {
                this.distances[i][j] = -1
            }
        }
    }

    find_locations(val: string): Location[] {
        const locs: Location[] = []
        for (let i=0; i<this.distances.length; ++i) {
            for (let j=0; j<this.distances[i].length; ++j) {
                if (this.board[i][j] == val) {
                    locs.push(new Location(i,j));
                }
            }
        }
        return locs
    }

    get_neighbors(loc: Location, dist: number): Location[] {
        let locs = [new Location(loc.i-1, loc.j), new Location(loc.i+1, loc.j), new Location(loc.i, loc.j-1), new Location(loc.i, loc.j+1)]
        let nbrs = []
        for (const nloc of locs) {
            const cell = this.day10.getCell(this.board, nloc.i, nloc.j);
            const d =  this.distances[nloc.i][nloc.j]
            if ((cell == '.' || cell == '@') && (d == -1 || d > dist)) {
                nbrs.push(nloc)
            }
        }
        return nbrs
    }

    // Fill the distance matrix, each square should hold the shortest dist to the goal
    flood_fill(loc: Location, dist_from_goal: number) {
        let nbrs = this.get_neighbors(loc, dist_from_goal)
        for (const nbr of nbrs) {
            this.distances[nbr.i][nbr.j] = dist_from_goal + 1
            if (dist_from_goal < 2000) {
                this.flood_fill(nbr, dist_from_goal + 1)
            }
        }
    }

    public write_board() {
        for (let i=0; i<this.board.length; ++i) {
            let r = ""
            for (let j=0; j<this.board[i].length; ++j) {
                const dist = this.distances[i][j]
                if (dist >= 0) {
                    r = r + ""+(dist % 10)
                } else {
                    r = r + this.board[i][j]
                }
            }
            this.day10.log(r)
        }
    }

    constructor(problem: Problem) {
        this.day10 = problem
    }

    // A*
    async astar(problem: Problem): Promise<number> {
        // Init node
        let robots = this.find_locations('@')
        let dists = robots.map((r) => this.distances[r.i][r.j])
        const node = new SearchNode(robots, 0, Math.max(...dists))
        
        const worklist = new PriorityQueue<SearchNode>()
        worklist.insert(node, node.h)
        const closed = new Map<string, number>
        const open = new Map<string, number>

        let best: SearchNode | undefined = undefined
        let best_f = 0
        while (worklist.size() > 0) {
            const node_tuple = worklist.pop()
            if (node_tuple == undefined) {
                break
            } 
            if (problem.stop) {
                problem.clearLog()
                problem.setResult("Stopped with worklist: "+worklist.size())
                for (let i=0; i<200; ++i) {
                    const n3 = worklist.pop()
                    if (n3 != undefined) {
                        problem.log(n3[0].key+" = (steps "+n3[0].steps+" h "+n3[0].h+")");
                    }
                }
                return -1
            }

            const node = node_tuple[0]
            if (best != undefined && best.steps <= node.steps) {
                problem.log("Pruning node with "+node.steps+" steps. Best = "+best.steps)
                continue;
            }

            closed.set(node.key, node.steps)
            problem.clearLog()
            problem.log("Searching ["+node.key+"]: "+node.steps+" h: "+node.h+" Closed size: "+closed.size+" Best: "+(best?.steps || 0))
            problem.setSearchState(worklist.size(), 0, node.h)
            await scheduler.yield()
            const f = node.steps + node.h
            if (best_f > 0 && best_f <= f) {
                continue
            }

            if (node.solved(this)) {
                problem.log("Found solution in "+node.steps)
                if (best == undefined || best_f > f) {
                    best = node
                    best_f = f
                }
                continue
            }

            // Try all possible moves, drop any move that doesn't change any location of any robot
            for (const move of ["u","d","l","r"]) {
                let r2: Location[] = []
                for (const r of node.robots) {
                    let next_loc = new Location(r.i, r.j)
                    next_loc.move(move)
                    const npos = this.board[next_loc.i][next_loc.j]
                    if (npos == "#" || npos == undefined) {
                        // Invalid move, robot stays put
                        next_loc = new Location(r.i, r.j)
                    }
                    r2.push(next_loc)
                }
                let k2 = r2.toString()
                if (k2 == node.key) {
                    // No-op
                    continue
                }
                let prev = closed.get(k2)
                if (prev != undefined && ((node.steps + 1) < prev)) {
                    // Skip, already searched this
                    problem.log("Already searched "+move+" in "+prev+" steps")
                    continue
                }
                let d2 = r2.map((rl) => this.distances[rl.i][rl.j])
                const n2 = new SearchNode(r2, node.steps + 1, Math.max(...d2))
                let exist = open.get(k2)
                if (exist != undefined) {
                    if (exist <= n2.steps) {
                        problem.log("Skipping existing step: "+n2)
                        continue
                    }
                }
                worklist.insert(n2, n2.steps + n2.h)
                open.set(k2, n2.steps)
                problem.log("Searching "+move+" f: "+(n2.steps+n2.h)+" g: "+n2.steps+" h: "+n2.h)
            }
        }
        return best?.steps || -1
    }
}


export class Day10 extends Problem {

    boards: Board[] = []

    solve_board_A(board: Board): number {
        let goals = board.find_locations('S')
        for (const goal of goals) {
            board.flood_fill(goal, 0)
        }
        board.write_board()
        let robots = board.find_locations('@')
        let sum = 0
        for (const robot of robots) {
            const dist = board.distances[robot.i][robot.j]
            this.log("Robot "+robot+" distance: "+dist)
            sum += dist
        }
        return sum
    }

    public parse_boards(text: string) {
        let board = new Board(this)
        const rows = text.split(/\r?\n/)
        for (const row_str of rows) {
            if (row_str.trim().length == 0) {
                // New board
                this.boards.push(board)
                board.init_distances()
                board = new Board(this)
            } else {
                const row_arr = row_str.split('')
                board.board.push(row_arr)
            }
        }
        if (board.board.length > 0) {
            this.boards.push(board)
        }
        this.log("Parsed "+this.boards.length+" boards")
    }

    partA(text: string) {
        this.parse_boards(text)
        let prod = 1
        for (const board of this.boards) {
            const dist = this.solve_board_A(board)
            this.log("Distance sum: "+dist)
            prod = prod * dist
        }
        this.setResult(""+prod)
    }

    async partB(text: string) {
        // A*
        this.partA(text)
        let prod = 1
        let res = ""
        for (const board of this.boards) {
            const dist = await board.astar(this)
            if (this.stop) {
                return
            }
            this.log("A* Distance sum: "+dist)
            res = res + "A* Distance: "+dist+"\n"
            this.setResult(res)
            prod = prod * dist
        }
        res = res + "Product: "+prod
        this.setResult(res)
    }
    
}
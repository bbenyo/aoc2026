import { Problem } from "./problem"

class Cell {
    i: number
    j: number
    v: string

    constructor(i: number, j: number, c: string) {
        this.i = i
        this.j = j
        this.v = c
    }

    public toString(): string {
        return "("+this.i+","+this.j+") = "+this.v
    }
}

// Search node from the first attempt where we did a depth first search
//  This is no longer necessary, could be refactored
class Node {
    // Current loc we're placing
    i: number
    j: number
    dir: string  // Direction we're moving
    circuit: Cell[] = [] // traces we added

    constructor(i: number, j: number, d: string, c: Cell[]) {
        this.i = i;
        this.j = j;
        this.dir = d;
        this.circuit = c
    }

    static createNode(n: Node, c: string | undefined, d: string): Node | undefined {
        let c2 = [...n.circuit]
        if (c != undefined) {
            c2.push(new Cell(n.i, n.j, c))
        }
        switch (d) {
            case "u": return new Node(n.i-1, n.j, d, c2);
            case "d": return new Node(n.i+1, n.j, d, c2);
            case "l": return new Node(n.i, n.j-1, d, c2);
            case "r": return new Node(n.i, n.j+1, d, c2);
        }
        return undefined
    }

    public toString(): string {
        return this.i+","+this.j+" ["+this.dir+"] len: "+this.circuit.length
    }

    public circuit_contains(i: number, j: number): boolean {
        for (const cell of this.circuit) {
            if (cell.i == i && cell.j == j) {
                return true
            }
        }
        return false
    }
}

// Template to cut-and-paste to create DayX
export class Day9 extends Problem {

    grid: string[][] = []

    follow_trace(cell: string, dir: string): string | undefined {
        switch(cell) {
            case '-': if (dir == 'l') { return 'l' } else {return 'r'}; break;
            case '|': if (dir == 'u') { return 'u' } else {return 'd'}; break;
            case '7': if (dir == 'u') { return 'l' } else {return 'd'}; break;
            case 'F': if (dir == 'u') { return 'r' } else {return 'd'}; break;
            case 'L': if (dir == 'd') { return 'r' } else {return 'u'}; break;
            case 'J': if (dir == 'd') { return 'l' } else {return 'u'}; break;
        }
        return undefined
    }

    // Follow a circuit to the end, return length of the circuit, -1 if it's not closed
    follow_circuit(n: Node): Node | undefined {
        let dir = n.dir
        let len = 0
        let i = n.i
        let j = n.j
        let giveup = this.grid.length * this.grid[0].length
        let circuit_node = new Node(i,j,"",[]);
        while (i != undefined && len < giveup) {
            switch(dir) {
                case 'u': i = i - 1; break;
                case 'd': i = i + 1; break;
                case 'l': j = j - 1; break;
                case 'r': j = j + 1; break;
                default:
                    this.log("Unknown direction: "+dir)
                    return undefined
            }
            const cell = this.get_cell(n, i, j);
            if (circuit_node.circuit_contains(i,j)) {
                return undefined
            }
            if (cell == undefined) {
                return undefined
            }
            circuit_node.circuit.push(new Cell(i,j,cell))
            // given the circuit at this cell, where do we go next?  We're following it
            if (cell == '.') {
                // Empty, not a closed loop
                return new Node(i, j, cell, circuit_node.circuit)
            }
            if (cell == '#') {
                // failed circuit, can't go further
                return undefined
            }
            len = len + 1
            let new_dir = this.follow_trace(cell, dir);
            if (new_dir == undefined) {
                return undefined
            }
            dir = new_dir
        }
        return undefined
    }

    get_udlr(i: number, j: number): [string | undefined, string | undefined, string | undefined, string | undefined] {
        const up = ((i-1 >= 0) ? this.grid[i-1][j] : undefined)
        const down = ((i+1 < this.grid.length) ? this.grid[i+1][j] : undefined)
        const left = ((j-1 >= 0) ? this.grid[i][j-1] : undefined)
        const right = ((j+1 < this.grid[i].length) ? this.grid[i][j+1] : undefined)
        return [up, down, left, right]
    }

    determine_damaged_trace_can(connect_udlr: number): string | undefined{
        // only 2 true:
        // 0011 = 3 = LR = -
        if (connect_udlr == 3) { return '-'}
        // 0101 = 5 = DR = F
        if (connect_udlr == 5) { return 'F'}
        // 1001 = 9 = UR = L 
        if (connect_udlr == 9) { return 'L'}
        // 0110 = 6 = DL = 7 
        if (connect_udlr == 6) { return '7'}
        // 1010 = 10 = UL = J
        if (connect_udlr == 10) { return 'J'}
        // 1100 = 12 = UD = |
        if (connect_udlr == 12) { return '|'}
        return undefined
    }

    determine_damaged_trace(i: number, j: number, p2: boolean): string {
        const uldr = this.get_udlr(i, j)
        let up = uldr[0]
        let down = uldr[1]
        let left = uldr[2]
        let right = uldr[3]

        let can_connect_udlr: number = 0 // bit vector
        let can_count = 0
        if (up == '.' || up == '|' || up == 'F' || up == '7') { can_connect_udlr += 8; can_count ++ }
        if (down == '.' || down == '|' || down == 'L' || down == 'J') { can_connect_udlr += 4; can_count ++ }
        if (left == '.' || left == '-' || left == 'F' || left == 'L') { can_connect_udlr += 2; can_count ++ }
        if (right == '.' || right == '-' || right == '7' || right == 'J') { can_connect_udlr += 1; can_count ++ }

        let must_connect_udlr: number = 0 // bit vector
        let must_count = 0
        if (up == '|' || up == 'F' || up == '7') { must_connect_udlr += 8; must_count++}
        if (down == '|' || down == 'L' || down == 'J') { must_connect_udlr += 4; must_count++}
        if (left == '-' || left == 'F' || left == 'L') { must_connect_udlr += 2; must_count++}
        if (right == '-' || right == '7' || right == 'J') { must_connect_udlr += 1; must_count++}
        //this.log(i+","+j+": "+can_connect_udlr+" "+must_connect_udlr+" u: "+up+" down: "+down+" left: "+left+ " right: "+right)

        // only 2 true:
        // 0011 = 3 = LR = -
        const must = this.determine_damaged_trace_can(must_connect_udlr)
        const can = this.determine_damaged_trace_can(can_connect_udlr)
        if (must != undefined) {
            return must
        }
        if (can != undefined) {
            return can
        }
        
        if (p2) {
            // Additional rule for part 2 that should? fill the grid
            // if there's 1 must connect and 2 can connects, see if we can elimimate one of the can connects
            // We can eliminate one if we go the must way and find a closed loop
            //  I.e. if we follow the circuit going the must_connect way, if we end up at a can_connect
            //   The this would make a closed circuit, but we still have the other can_connect cell, so we're not done
            //   In this case, that can_connect can't work and can be eliminated.  This leaves only 1 possibility
            if (must_count == 1 && can_count == 3) {  // can_count 3 since it includes the must direction
                let endNode = undefined
                if (must_connect_udlr == 1) {
                    const n = new Node(i, j, "r", []);
                    endNode = this.follow_circuit(n)
                } else if (must_connect_udlr == 2) {
                    const n = new Node(i, j, "l", []);
                    endNode = this.follow_circuit(n)
                } else if (must_connect_udlr == 4) {
                    const n = new Node(i, j, "d", []);
                    endNode = this.follow_circuit(n)
                } else if (must_connect_udlr == 8) {
                    const n = new Node(i, j, "u", []);
                    endNode = this.follow_circuit(n)
                }
                if (endNode != undefined) {
                    if (endNode.i == i-1 && endNode.j == j) {
                        // This would be a closed loop, if we went up, so can't go up
                        up = '#'
                    } else if (endNode.i == i+1 && endNode.j == j) {
                        down = '#'
                    } else if (endNode.i == i && endNode.j == j-1) {
                        left = '#'
                    } else if (endNode.i == i && endNode.j == j+1) {
                        right = '#'
                    }
                    can_connect_udlr = 0 // bit vector
                    can_count = 0
                    if (up == '.' || up == '|' || up == 'F' || up == '7') { can_connect_udlr += 8; can_count ++ }
                    if (down == '.' || down == '|' || down == 'L' || down == 'J') { can_connect_udlr += 4; can_count ++ }
                    if (left == '.' || left == '-' || left == 'F' || left == 'L') { can_connect_udlr += 2; can_count ++ }
                    if (right == '.' || right == '-' || right == '7' || right == 'J') { can_connect_udlr += 1; can_count ++ }
                    const must = this.determine_damaged_trace_can(can_connect_udlr)
                    if (must != undefined) {
                        return must;
                    }
                }
            }
        }
        return '.'
    }

    determine_traces(p2: boolean): boolean {
        let change = false
        for (let i=0; i<this.grid.length; ++i) {
            for (let j=0; j<this.grid[i].length; ++j) {
                if (this.grid[i][j] == '.') {
                    const orig = this.grid[i][j]
                    this.grid[i][j] = this.determine_damaged_trace(i, j, p2)
                    if (this.grid[i][j] != orig) {
                        change = true
                    }
                }
            }
        }
        return change
    }

    score_grid(): number {
        let score = 0
        for (let i=0; i<this.grid.length; ++i) {
            for (let j=0; j<this.grid[i].length; ++j) {
                const factor = 1 + i + (j * 1000)
                let ms = 0
                switch (this.grid[i][j]) {
                    case '|': ms = 2; break;
                    case '-': ms = 3; break;
                    case 'F': ms = 5; break;
                    case '7': ms = 7; break;
                    case 'L': ms = 11; break;
                    case 'J': ms = 13; break;
                    default: ms = 0; break;
                }
                score = score + (ms * factor)
            }
        }
        return score
    }

    partA(text: string) {
        this.grid = this.parseGrid(text)
        let changed = true
        while (changed) {
            changed = this.determine_traces(false)
            this.writeGrid(this.grid)
            this.log("")
        }
        this.writeGrid(this.grid)
        this.setResult(""+this.score_grid())
    }

    get_cell(cur: Node, i: number, j: number): string | undefined {
        let v = this.getCell(this.grid, i, j);
        for (const cell of cur.circuit) {
            if (cell.i == i && cell.j == j) {
                return cell.v
            }
        }
        return v
    }

    get_remaining(): number {
        let count = 0
        for (let i=0; i<this.grid.length; ++i) {
            for (let j=0; j<this.grid[i].length; ++j) {
                if (this.grid[i][j] == '.') {
                    count++
                }
            }
        }
        return count
    }

    async partB(text: string) {
        this.grid = this.parseGrid(text)
        let changed = true
        let iterations = 0
        while (changed) {
            this.setSearchState(this.get_remaining(), 0, iterations)
            changed = this.determine_traces(true)
            await scheduler.yield();
            iterations ++
            if (this.stop) {
                this.setResult("Stopped at "+iterations)
                this.writeGrid(this.grid)
                return
            }
        }
        this.writeGrid(this.grid)
        this.setResult(""+this.score_grid())
    } 
}
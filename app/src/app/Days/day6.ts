import { Problem } from "./problem"

class Light {
    id: number = -999
    connections: Set<number> = new Set()

    constructor(text: string) {
        const ids = text.split(/[-,]/)
        var first = true
        for (const val of ids) {
            if (first) {
                this.id = +val
                first = false
            } else {
                this.connections.add(+val)
            }
        }
    }

    public isCorner(): boolean {
        return (this.connections.size == 2)
    }

    public isEdge(): boolean {
        return (this.connections.size == 3)
    }

    public toString(): string {
        return "Light: "+this.id+" Connected to: "+[...this.connections].join(",")
    }
}

class SearchNode {
    value: number = 0
    id: number = 0 // light id we're searching

    constructor(i: number) {
        this.id = i
        this.value = 0
    }

    public toString(): string {
        return this.id+"|"+this.value
    }
}

class Coordinate {
    id: number = 0
    coords: number[] = []
    dist: number

    constructor(i: number, c: number[], d: number) {
        this.id = i;
        this.coords = c;
        this.dist = d
    }
}

export class Day6 extends Problem {
    lights: Map<number, Light> = new Map<number, Light>()

    createLights(text: string) {
        const strs = text.split(/\r?\n/).filter( e => e.trim().length > 0)
        for (const light_str of strs) {
            const light = new Light(light_str)
            this.lights.set(light.id, light)
            for (const conn of light.connections) {
                if (!this.lights.has(conn)) {
                    const l2 = new Light(""+conn+"-"+light.id)
                    //this.log("Creating new light from connection: "+conn)
                    this.lights.set(conn, l2)
                }
            }
        }

        // Update connections, since they're bidirectional
        // If 7-8, then 8-7, add 7 to 8's connection list
        for (const light of this.lights.entries()) {
            for (const con of light[1].connections) {
                const l2 = this.lights.get(con)
                if (l2 == undefined) {
                    this.log("Unknown Light from connection: "+con)
                } else {
                    l2.connections.add(light[1].id)
                }
            }
        }

        /*for (const light of this.lights.entries()) {
            this.log(light[1])
        }*/
    }

    // BFS to get to an edge
    // Returns step count
    isGoal(light: Light, goal: number): boolean {
        if (goal == -1) {
            if (light.isEdge() || light.isCorner()) {
                return true
            } else {
                return false
            }
        } else {
            return light.id == goal
        }
    }

    // BFS to find path to goal, if goal = -1, goal is any edge or corner
    bfs(light: Light, goal: number): number {
        let worklist: SearchNode[] = []
        let start = new SearchNode(light.id)
        worklist.push(start)
        const searched: Set<number> = new Set<number>()

        while (worklist.length > 0) {
            const node = worklist.shift()
            if (node == undefined) {
                break
            }
            //this.log("Searching "+node.id+","+node.value+" worklist: "+[...worklist].join(","))
            const light = this.lights.get(node.id)
            if (light == undefined) {
                this.log("Logic error: can't find light: "+node.id)
                break
            }
            if (this.isGoal(light, goal)) {
                this.log("Found path to edge from "+start.id+" = "+node.value)
                return node.value
            }
            if (searched.has(node.id)) {
                continue
            }
            searched.add(node.id)
            for (const conn of light.connections) {
                if (searched.has(conn)) {
                    continue
                }
                const n2 = new SearchNode(conn)
                n2.value = node.value + 1
                worklist.push(n2)
            }
        }
        this.log("Can't find path to an edge from "+light.id)
        return -1
    }
    
    // Breath first search:  Find the shortest path from each light to an edge or corner
    //  The light with the longest shortest path is at the center
    partA(text: string) {
        this.createLights(text)
        let max = 0
        let center = undefined

        for (const l of this.lights.entries()) {
            const toedge = this.bfs(l[1], -1)
            if (toedge > max) {
                max = toedge
                center = l
            }
        }
        if (center != undefined) {
            this.setResult(center.toString())
        } else {
            this.setResult("Can't find the center?")
        }
        this.log("Light count: "+this.lights.size)
        this.log("Expected steps to edge from center: "+(Math.ceil(Math.sqrt(this.lights.size) / 2) - 1))

    }

    manhattan_distance(c1: number[], c2: number[]) {
        return Math.abs(Math.abs(c1[0] - c2[0]) + Math.abs(c1[1] - c2[1]))
    }

    // This doesn't fully solve part B, it returns multiple answers, one of which is correct
    // Find possible valuse for 2026 where the distances to the 3 known coords are the same
    // Get the distance from light 1,2,3 to 2026
    //  For the shortest of those 3 distances, find all points that distance from the light
    //  Check if that point is also the correct distance from the other 2 lights
    //  This is the set of possible coords for 2026, try them all until we get the right one
    partB(text: string) {
        this.createLights(text)
        let max = 0
        let center = undefined

        const n1 = this.lights.get(1)
        if (n1 == undefined) {
            this.log("Can't find node 1");
            return
        }
        const d1 = this.bfs(n1, 2026)
        this.log("1->2026 = "+d1)
        const n2 = this.lights.get(2)
        if (n2 == undefined) {
            this.log("Can't find node 2");
            return
        }
        const d2 = this.bfs(n2, 2026)
        this.log("2->2026 = "+d2)
        const n3 = this.lights.get(3)
        if (n3 == undefined) {
            this.log("Can't find node 3");
            return
        }
        const d3 = this.bfs(n3, 2026)
        this.log("3->2026 = "+d3)

        let shortest_distance = d1
        let shortest_node = n1
        if (d2 < d1) {
            shortest_distance = d2
            shortest_node = n2
        }
        if (d3 < shortest_distance) {
            shortest_distance = d3
            shortest_node = n3
        }

        let locs = new Map<number, Coordinate>
        locs.set(1, new Coordinate(1, [47,30], d1))
        locs.set(2, new Coordinate(2, [29,59], d2))
        locs.set(3, new Coordinate(3, [56,35], d3))

        const cloc = locs.get(shortest_node.id)
        if (cloc == undefined) {
            this.log("Can't find "+shortest_node)
            return
        }

        for (let i=-shortest_distance; i<=shortest_distance; ++i) {
            for (let j=-shortest_distance; j<=shortest_distance; ++j) {
                // Lets assume all coords are positive, and we don't wrap around?
                let coord = [cloc.coords[0] + i, cloc.coords[1] + j]
                if (Math.abs(i) + Math.abs(j) != shortest_distance) {
                    continue
                }
                //this.log("Searching "+coord.toString())
                let found = true
                for (const loc of locs.entries()) {
                    const d = this.manhattan_distance(coord, loc[1].coords)
                    if (d != loc[1].dist) {
                        found = false
                        break
                    }
                }
                if (found) {
                    this.log("Found coordinate: "+coord+" where distances are all correct")
                    for (const loc of locs.entries()) {
                        const d = this.manhattan_distance(coord, loc[1].coords)
                        this.log("Distance to "+loc[1].id+" at "+loc[1].coords+" is "+loc[1].dist)
                    }
                    this.setResult(coord.toString())
                }   
            }
        }
        this.setResult("Couldn't find any spot with correct distances to each of the 3 nodes")
    }
}
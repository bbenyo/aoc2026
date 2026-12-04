import { Problem } from "./problem"

export class Day3 extends Problem {
    grid: string[][] = [] 

    initGrid(text: string) {
      const result = text.split(/\r?\n/)
      for (const row of result) {
        this.grid.push(row.split(''))  // doesn't handle unicode, but thats ok here
      }
      for (const row of this.grid) {
        console.log(row)
      }
    }

    isSquare(i: number, j: number, k: number): boolean {
        // Top right
        if (this.grid[i][j+k] != "#") {
            return false
        }
        const bottom = this.grid[i+k]
        if (bottom == undefined) {
            return false
        }
        if (bottom[j] != "#") {
            return false
        }
        if (bottom[j+k] != "#") {
            return false
        }
        return true
    }

    countSquares(i: number, j: number, k: number): number {
        let count = 0
        if (this.isSquare(i, j, k)) {
            count += 1
        }
        // Try each rotation possible
        for (let r=1; r<k; ++r) {
            // Top right is k-r right, r down
            const r2 = this.grid[i+r]
            if (r2 == undefined) {
                continue
            }
            if (r2[j+k-r] != "#") {
                continue
            }
            // bot left is down k-r, left r
            const r3 = this.grid[i+k-r]
            if (r3 == undefined) {
                continue
            }
            if (r3[j-r] != "#") {
                continue
            }
            // Bot right is top right down k-r, left r
            const r4 = this.grid[i+k]
            if (r4 == undefined) {
                continue
            }
            if (r4[j+k-r-r] != "#") {
                continue
            }
            count +=1
            this.log("Tree Square rotated found at "+i+","+j+" size: "+k+" rotation: "+r)
        }
        return count
    }

    partA(text: string) {
        this.initGrid(text)
        let count = 0
        for (let i=0; i<this.grid.length; ++i) {
            for (let j=0; j<this.grid[i].length; ++j) {
                const cell = this.grid[i][j];
                if (cell == "#") {
                    // Look for all possible trees with this as the top left
                    // Start at size 1 then keep going until we hit the right side
                    for (let k=1; k<this.grid[i].length; ++k) {
                        if (this.isSquare(i, j, k)) {
                            this.log("Tree Square found at "+i+","+j+" size: "+k)
                            count += 1
                        }
                    }
                }
            }
        }
        this.setResult("Squares: "+count)
    }

    partB(text: string) {
        this.initGrid(text)
        let count = 0
        for (let i=0; i<this.grid.length; ++i) {
            for (let j=0; j<this.grid[i].length; ++j) {
                const cell = this.grid[i][j];
                if (cell == "#") {
                    // Look for all possible trees with this as the top left
                    // Start at size 1 then keep going until we hit the right side
                    for (let k=1; k<this.grid[i].length; ++k) {
                        const scount = this.countSquares(i, j, k)
                        if (scount > 0) {
                            this.log(scount+" Tree Squares found at "+i+","+j+" size: "+k)
                            count += scount
                        }
                    }
                }
            }
        }
        this.setResult("Squares: "+count)
    }
}
export abstract class Problem {

  logArea = document.getElementById('outputArea')
  logLines = 0
  MAX_LOG = 10000

  stop: boolean = false

  public setResult(text: string) {
    const ResultArea = document.getElementById('result');
    if (ResultArea != null) {
       ResultArea.textContent = text
    }
  }

  public setSearchState(wl: number, stop: number, cur: number) {
    const worklist = document.getElementById('worklist')
    if (worklist != null) {
       worklist.textContent = ""+wl
    }
    const stopcond = document.getElementById('stopcond');
    if (stopcond != null) {
       stopcond.textContent = ""+stop
    }
    const curr = document.getElementById('current');
    if (curr != null) {
       curr.textContent = ""+cur
    }
  }

  public log(text: any) {
    console.log(text)
    if (this.logArea != undefined) {
        if (this.logLines < this.MAX_LOG) {
            this.logArea.textContent += text + "\n"
            this.logLines += 1
        }
    }
  }

  public init() {
    this.clearLog();
    this.setSearchState(0,0,0);
  }

  public clearLog() {
     if (this.logArea != undefined) {
        this.logArea.textContent = ""
        this.logLines = 0
    }
  }

  public parseGrid(text: string): string[][] {
    let grid: string[][] = []
    const rows = text.split(/\r?\n/).filter( e => e.trim().length > 0)
    for (const row_str of rows) {
      const row_arr = row_str.split('')
      grid.push(row_arr)
    }
    return grid
  }

  public writeGrid(grid: string[][]) {
    for (const row of grid) {
      this.log(row.join(''))
    }
  }

  public getCell(grid: string[][], i: number, j: number): string | undefined {
    if (i < 0 || i >= grid.length) {
      return undefined
    }
    const row = grid[i]
    if (j < 0 || j >= row.length) {
      return undefined
    }
    return row[j]
  }

  public abstract partA(text: string): any

  public abstract partB(text: string): any

}

export class Location {
    i: number
    j: number

    constructor(i: number, j: number) {
        this.i = i
        this.j = j
    }

    public toString(): string {
        return "("+this.i+","+this.j+")"
    }

    public move(dir: string) {
      switch(dir) {
        case "u": this.i = this.i - 1; break
        case "d": this.i = this.i + 1; break
        case "l": this.j = this.j - 1; break
        case "r": this.j = this.j + 1; break
      }
    }
}
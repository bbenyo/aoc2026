import { Problem } from "./problem"

export class Day2 extends Problem {

  // roygbvroygbv
  colors: string = "roygbv"

  distance(from: string, to: string): number {
    // r: 6, 1, 2, 3, 4, 5
    // o: 5, 6, 1, 2, 3, 4
    const fIndex = this.colors.indexOf(from);
    const tIndex = this.colors.indexOf(to);
    if (fIndex == undefined) {
      this.log("Unknown starting color: "+from)
      return 0
    }
    if (tIndex == undefined) {
      this.log("Unknown target color: "+to);
      return 0
    }
    if (fIndex == tIndex) {
      return 6
    }
    return (6 + (tIndex - fIndex)) % 6
  }

  parseInput(text: string): number[] {
    // Split string input into an array by line ending
    const result = text.split(/\r?\n/)
    // Convert strings to numbers, TODO: error checking
    // For now, it's ok to error here if we get a bad input
    let numArray = result.map((i) => Number(i));
    return numArray
  }

  partA(text: string) {
    let curcolor = "r"
    let totaldist = 0
    for (const pos of text) {
      if (!pos || pos.trim() === "") { break }
      const curdist = this.distance(curcolor, pos);
      this.log("Moving from "+curcolor+" to "+pos+": "+curdist)
      totaldist += curdist
      curcolor = pos
    }
    this.setResult("Part A: "+totaldist)
  }

  getBestMove(cur: string, programMap: Map<string, number>): string {
    let index = this.colors.indexOf(cur)
    if (index == undefined) {
      this.log("Unrecognized position: "+cur)
      return ""
    }

    for (let i=0; i<6; ++i) {
      let nindex = ((index + (6 - i)) % 6)
      let nextPos = this.colors.charAt(nindex)
      this.log("trying "+nextPos+"|"+nindex+" from "+cur+"|"+index)
      let count = programMap.get(nextPos) || 0
      if (count > 0) {
        this.log("Using next "+nextPos+" from "+cur+" "+(count - 1)+" "+nextPos+"'s left")
        if (count == 1) {
          programMap.delete(nextPos)
          return nextPos
        } else {
          programMap.set(nextPos, count - 1)
          return nextPos
        }
      }
    }
    this.log("Logic error: No next position found")
    return ""
  }

  partB(text: string) {
    let curcolor = "r"
    let totaldist = 0
    let program = [...text]
    // Sort program into buckets, counts per char
    let programMap: Map<string, number> = new Map<string, number>()
    for (const v of program) {
      const cur = programMap.get(v) || 0
      programMap.set(v, cur + 1)
    }
      
    this.log("R: "+programMap.get("r"))
    this.log("O: "+programMap.get("o"))
    this.log("Y: "+programMap.get("y"))
    this.log("G: "+programMap.get("g"))
    this.log("B: "+programMap.get("b"))
    this.log("V: "+programMap.get("v"))

    while (programMap.size > 0) {
      let next = this.getBestMove(curcolor, programMap)
      if (next == "") {
        break;
      }
      const curdist = this.distance(curcolor, next);
      this.log("Moving from "+curcolor+" to "+next+": "+curdist)
      totaldist += curdist
      curcolor = next
    }

    this.setResult("Part B: "+totaldist)
  }
}

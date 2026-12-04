
import { Problem } from "./problem"

export class Day1 extends Problem {

  parseInput(text: string): number[] {
    // Split string input into an array by line ending
    const result = text.split(/\r?\n/)
    // Convert strings to numbers, TODO: error checking
    // For now, it's ok to error here if we get a bad input
    let numArray = result.map((i) => Number(i));
    return numArray.filter(n => n != 0)
  }

  computeSortedFrequencyMap(numArray: number[]): Map<Number, Number> {
    // Store frequencies per value in a map (value, frequency count)
    var freqArray = new Map();

    numArray.map((i) => {
        const curVal = freqArray.get(i) ?? 0
        freqArray.set(i, curVal.valueOf() + 1)
    })

    // Sort the array by frequency count
    const mapSort1 = new Map([...freqArray.entries()].sort((a, b) => b[1] - a[1]));
    return mapSort1
  }

  partA(text: string) {
    var mapSort1 = this.computeSortedFrequencyMap(this.parseInput(text))
    this.log("Map Sort: "+mapSort1);

    // Top 3 entries in the iterator are the top 3
    const mEntries = mapSort1.entries()
    var product = 1;
    var count = 0
    for (let [key, value] of mEntries) {
      product = product * key.valueOf()
      this.log("Key: "+key+" Count: "+value)
      count += 1
      if (count >= 3) {
        break
      }
    }
    this.setResult("Part A: "+product)
  }

  partB(text: string) {
    var mapSort1 = this.computeSortedFrequencyMap(this.parseInput(text))
    this.log(mapSort1);

    // Bottom 3 entries in the iterator are the top 3
    const mEntries = mapSort1.entries()
    var product = 1;
    var count = 0
    var limit = mapSort1.size - 4
    for (let [key, value] of mEntries) {
      this.log("Count: "+count+" Key: "+key+" Value: "+value)
      count += 1
      if (count < (mapSort1.size - limit)) {
        continue;
      }
      this.log("  Last 3 key: "+key)
      product = product * key.valueOf()
    }
    this.setResult("Part B: "+product)
  }
}

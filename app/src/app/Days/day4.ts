import { Problem } from "./problem"

export class Day4 extends Problem {

    // Does this code have a subsequence of length L?
    // Starting at 0, the sequence must repeat, and can go past the end of the string (wild cards)
    // Any ? will be bound when it has to in order to match
    get_subseq_for_length(l: number, code: string): string | undefined {
        let subseq: string = code.substring(0, l)
        let codeIndex = 0 
        for (const char of code) {
            const ss_val = subseq.charAt(codeIndex)
            // Does char match ss_val?
            if (char == "?" || ss_val == char) {
                codeIndex = (codeIndex + 1) % subseq.length
                continue
            } else if (ss_val == "?") {
                // Don't match, but we have a wildcard in the seq.  So we can bind it and make it match
                let nsubseq = [...subseq]
                nsubseq[codeIndex] = char
                subseq = nsubseq.join('')
                codeIndex = (codeIndex + 1) % subseq.length
            } else {
                // fail
                return undefined
            }
        }
        return subseq
    }

    // Get the shortest sequence in the code, by trying each sequence length from 1
    get_shortest_sequence(code: string): [number, string] {
        this.log("Barcode: "+code)
        for (let i=1; i<code.length; ++i) {
            const sseq = this.get_subseq_for_length(i, code)
            if (sseq != undefined) {
                return [i, sseq]
            }
        }
        return [code.length, code]
    }

    partA(text: string) {
      const result = text.split(/\r?\n/)
      let count = 0
      for (const code of result) {
        let [shortest_seq, seq] = this.get_shortest_sequence(code)
        this.log(code+" Shortest: "+seq+" Length: "+shortest_seq)
        count += shortest_seq
      }

      this.setResult("Total: "+count)
    }

    partB(text: string) {
        const code = text.replace(/(\r\n|\n|\r)/gm, "")
        this.log("Code length: "+code.length)
        const [shortest_seq, seq] = this.get_shortest_sequence(code)
        this.log("Found seq: "+seq)
        this.setResult("Total: "+shortest_seq)
    }
}
import { Problem } from "./problem"

class Password {
    seed: string
    start: number
    length: number

    constructor(seed: string, s: number, l: number) {
        this.seed = seed
        this.start = s
        this.length = l
    }

    public toString(): string {
        return "Seed: "+this.seed+" Start: "+this.start+" Length: "+this.length
    }

    // This surely won't work for part B
    // Just do the algorithm and extend the string until length
    public extend(day8: Problem): string {
        let pwd = this.seed
        const total_len = this.start + this.length
        let step = 1
        while (pwd.length < total_len) {
            const substr = pwd.substring(step - 1, step - 1 + step)
            const rev = substr.split('').reverse().join('') // must be a simpler way, but this will do
            day8.log("Step "+step+" Substr: "+substr+" rev: "+rev)
            pwd = pwd + rev
            day8.log("Pwd: "+pwd)
            step = step + 1
        }
        return pwd.substring(this.start - 1, this.start - 1 + this.length)
    }
}

export class Day8 extends Problem {

    parseInput(text: string): Password {
        const strs = text.split(/\r?\n/).filter( e => e.trim().length > 0)
        let seed = ""
        let start = 0
        let length = 0
        for (const rule_str of strs) {
            const strs = rule_str.split(' ')
            if (rule_str.startsWith("Seed:")) {
                seed = strs[1]
            } else if (rule_str.startsWith("Password start:")) {
                start = +strs[2]
            } else if (rule_str.startsWith("Password length:")) {
                length = +strs[2]
            }
        }
        return new Password(seed, start, length)
    }

    partA(text: string) {
        const password = this.parseInput(text)
        this.log(password)
        this.setResult(password.extend(this))
    }

    // Of course direct expansion won't work
    /**
     * abcde - a - cb - edc - caed - 
     * String increases length by n every n steps for total len: seedLen + n(n+1)/2 (Tn)
     * len = seedLen + (n^2 + n) / 2
     * 1/2n^2 + 1/2n + seedLen - len = 0
     * a = 0.5, b = 0.5, c = seedLen-len  (quadratic formula)
     * n = (-b +- sqrt(b^2 - 4ac)) / 2a
     * 
     * Character at Tn+SeedLen = Char at n
     */
    getStep(len: number, password: Password): number {
        let c = password.seed.length - len
        let n1 = -0.5 + Math.sqrt(0.25 - (2*c))
        // denominator (2a) is 1
        return Math.ceil(n1)
    }

    get_char_at(spos: number, password: Password): string {
        // Until we can just read the n in the current password seed, recurse
        // Character at Tn+SeedLen = Char at n
        let pos = spos
        while (pos > password.seed.length) {
            // Could recurse, but a while loop should be fine, this won't be long
            let step = this.getStep(pos, password)
            // How long is the string at this step (need to find our exact position)
            let slen = Math.floor(step * (step + 1) / 2) + password.seed.length
            let npos = slen - pos
            // char at slen = char at n
            pos = step + npos
            this.log("Step: "+step+" slen: "+slen+" npos: "+npos+" pos: "+pos)
        }
        this.log("Char at "+spos+" = "+password.seed.charAt(pos-1))
        return password.seed.charAt(pos-1)
    }

    // 
    partB(text: string) {
        const password = this.parseInput(text)
        this.log(password)
        this.log("100000000000068 = "+this.getStep(100000000000068, password))
        const plstep = this.getStep(100000000000068, password)
        const flen = plstep * (plstep + 1) / 2

        let spos = 100000000000000 + password.start
        let pwd = ""
        for (let pos = spos; pos < spos + password.length; ++pos) {
            pwd = pwd + this.get_char_at(pos, password)
        }
        this.setResult(pwd)
    }
    
}
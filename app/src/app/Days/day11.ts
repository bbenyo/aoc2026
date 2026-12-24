import { Problem } from "./problem"

class Range {
    min: number
    max: number

    constructor(a: number, b: number) {
        this.min = a;
        this.max = b;
    }

    toString(): string {
        return "["+this.min+" - "+this.max+"]"
    }
}

abstract class Instruction {
    val: number
    cond: number | undefined
    gt: boolean

    constructor(v: number, cond: number | undefined, g: boolean) {
        this.val = v
        this.cond = cond
        this.gt = g
    }

    run(acc: number): number {
        if ((this.cond == undefined) ||
            (this.gt && acc > this.cond) ||
            (!this.gt && acc < this.cond)) {
            return this.execute(acc);
        }
        return acc
    }

    // Execute the instruction, return acc 
    abstract execute(acc: number): number

    toString(): string {
        if (this.cond == undefined) {
            return ""
        } else if (this.gt) {
            return " if acc > "+this.cond
        } else {
            return " if acc < "+this.cond
        }
    }

    // Reverse the instruction, return the range of values that will result in a value in the ranges accs
    abstract reverse_op(accs: Range): Range

    // Return a range of values that satisfies the condition from the passed in range
    get_range_satisfies_cond(acc_range: Range): Range | undefined {
        if (this.cond == undefined) {
            return undefined
        }
        // e.g. acc > 10, satisfies if max > 10, some of the range satisfies
        // If max <= 10, none of the range is > 10
        if (this.gt && acc_range.max > this.cond) { // e.g. range 8-12, cond > 10
                                                    // We want satisfy range to be 11-12.  Min is higher of 8,10+1
            const min1 = Math.max(this.cond + 1, acc_range.min)
            return new Range(min1, acc_range.max)
        }
        else if (!this.gt && acc_range.min < this.cond) { // range 8-10, cond < 10.  Range should be 8-9
            const max1 = Math.min(this.cond - 1, acc_range.max)
            return new Range(acc_range.min, max1)
        }
        return undefined
    }

    // Return a range of values from the passed in range that doesn't satisfy the condition
    get_range_fail_cond(acc_range: Range): Range | undefined {
        if (this.cond == undefined) {
            return undefined
        }
        if (this.gt) { //  e.g. range 8-12, cond > 10, fail range is 8-10
            if (acc_range.min <= this.cond) {
                const max1 = Math.min(this.cond, acc_range.max)
                return new Range(acc_range.min, max1)
            } else {
                // e.g. range is 12-16, cond > 10, none of the range fails
                return undefined
            }
        } else if (!this.gt) { // e.g. range 8-12, cond < 10, fail range is 10-12
            if (acc_range.max >= this.cond) {
                const min1 = Math.max(this.cond, acc_range.min)
                return new Range(min1, acc_range.max)
            } else {
                // e.g. range is 6-8, cond < 10, none of the range fails
                return undefined
            }
        }
        // shouldn't get here
        return acc_range
    }

    // Given ranges of values, return all ranges of values that produce any result in the input range
    reverse(accs: Range[], prob: Problem): Range[] {
        // If we have a condition that is not met, this op results in a no-op.
        const ranges: Range[] = []
        if (this.cond == undefined) {
            for (const r of accs) {
                // We just reverse the operation and are done
                const r1 = this.reverse_op(r)
                ranges.push(r1)
            }
            return ranges;
        }

        // All ranges that don't meet the condition are a no-op
        for (const r1 of accs) {
            const r2 = this.get_range_fail_cond(r1)
            //prob.log(r1+" don't meet: "+r2)
            if (r2 != undefined) {
                ranges.push(r2)
            }
        }

        // All ranges that meet the condition, we need to reverse it
        for (const r1 of accs) {
            const r2 = this.reverse_op(r1)
            //prob.log(r1+" reverse: "+r2)
            const r3 = this.get_range_satisfies_cond(r2)
            //prob.log("Meets: "+r3)
            if (r3 != undefined) {
                ranges.push(r3)
            }
        }
        // Need to merge these
        return ranges
    }
}

class AddInstruction extends Instruction {

    override execute(acc: number): number {
        return acc + this.val
    }

    override toString(): string {
        return "acc = acc + "+this.val + super.toString()
    }

    override reverse_op(r: Range): Range {
        return new Range(r.min - this.val, r.max - this.val)
    }
    
}

class SubtractInstruction extends Instruction {
    
    override execute(acc: number): number {
        return this.val - acc
    }

    override toString(): string {
        return "acc = "+this.val+" - acc" + super.toString()
    }

    override reverse_op(r: Range): Range {
        return new Range(this.val - r.max, this.val - r.min)
    }
}

export class Day11 extends Problem {

    program: Instruction[] = []

    parse_program(text: string) {
        const rows = text.split(/\r?\n/)
        for (const row_str of rows) {
            if (row_str.trim().length == 0) {
                continue;
            }
            const row = row_str.split(" ");
            let cond = undefined
            let gt = true
            if (row.length == 9) {
                // conditional version
                cond = Number(row[8])
                if (row[7] == "<") {
                    gt = false
                }
            }
            if (row[3] == "+") {
                const ins = new AddInstruction(Number(row[4]), cond, gt)
                this.program.push(ins)
            } else {
                const ins = new SubtractInstruction(Number(row[2]), cond, gt);
                this.program.push(ins)
            }
        }
    }

    forward(acc1: number): number {
        let acc = acc1
        for (const ins of this.program) {
            this.log(ins)
            acc = ins.run(acc)
            this.log("acc = "+acc)
        }
        this.log(acc1+" -> "+acc+"\n")
        return acc
    }

    partA(text: string) {
        this.parse_program(text)
        const acc = this.forward(2026)
        this.setResult(""+acc)
    }

    merge_ranges(accs: Range[]): Range[] {
        accs.sort((a,b) => a.min - b.min)
        var merged: Range[] = []
        var last: Range | undefined = undefined;
        for (const r of accs) {
            if (last == undefined || r.min > (last.max + 1)) {
                last = r
                merged.push(last)
            } else if (r.max >= last.max) {
                last.max = r.max
            }
        }
        return merged
    }

    async partB(text: string) {
        this.parse_program(text)
        const r1 = new Range(2026, 2026)
        let ranges: Range[] = []
        ranges.push(r1)

        let idx = 0
        for (const ins of this.program.reverse()) {
            this.log(ins)
            idx++
            this.setSearchState(ranges.length, this.program.length, idx)
            await scheduler.yield()
            if (this.stop) {
                this.clearLog()
                for (const r2 of ranges) {
                    this.log(r2)
                }
                this.setResult("Stopped at "+idx)
                return
            }

            let ranges2 = ins.reverse(ranges, this)
            //this.log(ranges2)
            ranges = this.merge_ranges(ranges2)
            //this.log(ranges)
            //this.log("----")
        }

        let sum = 0
        this.clearLog()
        this.log("\n---\n")
        for (const r of ranges) {
            const len = ((r.max - r.min) + 1)
            this.log(r+" = "+len)
            sum += len
        }
        this.setResult(""+sum)

        // check results for sample
        //this.check_results(sum, ranges)
    }

    check_results(sum: number, ranges: Range[]) {
        // Check
        let all = true
        let errors = []
        this.program.reverse()
        for (const r of ranges) {
            for (let acc=r.min; acc<=r.max; ++acc) {
                let val = this.forward(acc);
                if (val != 2026) {
                    this.log("ERROR: "+r+": "+acc+" -> "+val)
                    all = false
                    errors.push(acc)
                }
            }
        }
        if (all) {
            this.setResult("All correct, sum = "+sum)
        } else {
            this.setResult("ERRORS: "+errors)
        }
    }
    
}
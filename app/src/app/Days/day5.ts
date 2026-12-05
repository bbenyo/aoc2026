import { Problem } from "./problem"

enum ButtonType {
    Append,
    Multiply,
    Divide,
    Replace,
    Octal,
    Backspace
}

class MicrowaveState {
    val: number = 0   // Displayed value
    presses: number = 0  // number of button presses to get to this state
    lastPressed: number = -1  // last button we pressed (index in buttons)

    public toString(): string {
        return "["+this.val+"] last: "+this.lastPressed+" total: "+this.presses;
    }
}

class Button {
    type: ButtonType
    val1?: number
    val2?: number
    day: Problem
    index: number

    constructor(label: string, prob: Problem, i: number) {
        this.day = prob
        if (label.startsWith("*")) {
            this.type = ButtonType.Multiply
            this.val1 = +label.substring(1)
        } else if (label.startsWith("/")) {
            this.type = ButtonType.Divide
            this.val1 = +label.substring(1)
        } else if (label.indexOf("->") > 0) {
            this.type = ButtonType.Replace
            const vals = label.split("->");
            this.val1 = +vals[0]
            this.val2 = +vals[1]
        } else if (label == "oct") {
            this.type = ButtonType.Octal
        } else if (label == "bksp") {
            this.type = ButtonType.Backspace
        } else {
            this.type = ButtonType.Append
            this.val1 = +label
        }
        this.index = i
    }

    public toString() : string {
        switch(this.type) {
            case ButtonType.Append: return "APP:"+this.val1
            case ButtonType.Backspace: return "BKSP";
            case ButtonType.Divide: return "DIV:"+this.val1
            case ButtonType.Multiply: return "MULT:"+this.val1
            case ButtonType.Octal: return "OCT";
            case ButtonType.Replace: return "REP:"+this.val1+"->"+this.val2
        }
    }

    public press(state: MicrowaveState): MicrowaveState {
        // this.day.log("Pressing: "+this)
        // Part b: if this.val > 4 digits, button press is a no-op
        const newState = new MicrowaveState()
        newState.val = state.val

        switch (this.type) {
            case ButtonType.Append: newState.val = (newState.val * 10) + (this.val1 || 0); break;
            case ButtonType.Multiply: newState.val = (newState.val * (this.val1 || 1)); break;
            case ButtonType.Divide: {
                if (newState.val == 0) 
                    break;
                newState.val = Math.floor(newState.val / (this.val1 || 1)); break;
            }
            case ButtonType.Replace: {
                if (this.val1 == undefined || this.val2 == undefined) {
                    this.day.log("UNDEFINED button: "+this)
                    return state
                }
                const strs = newState.val.toString().replaceAll(this.val1.toString(), this.val2.toString());
                newState.val = +strs
                break;
            }
            case ButtonType.Octal:
                newState.val = +newState.val.toString(8);
                break;
            case ButtonType.Backspace:
                newState.val = Math.floor(newState.val / 10)
                break;
        }

        if (newState.val > 9999) {
            // Part B: no-op.  Won't affect part A either
            newState.val = state.val
            return newState
        }
        newState.lastPressed = this.index
        newState.presses = state.presses + 1
        // this.day.log("\t"+newState)
        return newState
    }
}

export class Day5 extends Problem {

    buttons: Button[] = []
    foundVals: Set<number> = new Set<number>()
    microwave: MicrowaveState = new MicrowaveState()

    parseButtons(text: string) {
        const btns = text.split(/[\s+\[\]]/).filter( e => e.trim().length > 0)
        let idx = 0
        for (const btn of btns) {
            this.log("Parsing btn: "+btn)
            const b = new Button(btn, this, idx)
            idx += 1
            if (b != undefined) {
                this.buttons.push(b)
            }
        }

        for (const b of this.buttons) {
            this.log("Button: "+b)
        }
    }

    partA(text: string) {
        this.parseButtons(text)

        // Brute force part A, we'll need to do something different for B
        this.microwave.val = 0
        this.microwave.presses = 0
        
        for (const b1 of this.buttons) {
            for (const b2 of this.buttons) {
                for (const b3 of this.buttons) {
                    this.microwave.val = 0
                    const s1 = b1.press(this.microwave);
                    const s2 = b2.press(s1);
                    const s3 = b3.press(s2);
                    this.foundVals.add(s3.val)
                    this.log(b1+" "+b2+" "+b3+" = "+s3.val)
                }
            }
        }

        let sum = 0
        for (const found of this.foundVals) {
            this.log("Found: "+found)
            sum += found
        }

        this.setResult("Part A: "+sum)
    }

    partB(text: string) {
        this.parseButtons(text)

        // Brute force part A, we'll need to do something different for B
        const origState = new MicrowaveState();
        origState.presses = 0

        let worklist: Array<MicrowaveState> = []
        worklist.push(origState)

        while (worklist.length > 0) {
            const state = worklist.pop()
            if (state == undefined) {
                break;
            }
            this.log("Worklist size: "+worklist.length+" cur state: "+state);
            // Did we already search this state with this state.val?  Doesn't matter what path we took to get here
            if (this.foundVals.has(state.val)) {
                // Found and searched, we don't need to search this again
                continue
            }
            this.foundVals.add(state.val)

            for (const b of this.buttons) {
                const nstate = b.press(state)
                // Already found, skip it
                if (!this.foundVals.has(nstate.val)) {
                    worklist.push(nstate)
                }
            }
        }

        let sum = 0
        for (const found of this.foundVals) {
            this.log("Found: "+found)
            sum += found
        }

        this.setResult("Part B: "+sum)
    }
}
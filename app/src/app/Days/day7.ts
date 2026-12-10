import { Problem } from "./problem"
import { Arith, init } from "z3-solver"

class Location {
    name: string
    x?: number
    y?: number

    constructor(n: string) {
        this.name = n
    }

    public toString(): string {
        return this.name+" is at "+this.x+","+this.y
    }
}

class Rule {
    loc: string

    constructor(l: string) {
        this.loc = l
    }

    apply(prob: Day7): boolean {
        return false
    }
}

class FromRule extends Rule {
    from: string
    xoffset: number
    yoffset: number

    constructor(l: string, n: string, xo: number, yo: number) {
        super(l)
        this.from = n
        this.xoffset = xo
        this.yoffset = yo
    }

    public override toString(): string {
        return this.loc+" is "+this.xoffset+","+this.yoffset+" from "+this.from
    }

    override apply(prob: Day7): boolean {
        const other = prob.locations.get(this.from)
        const me = prob.locations.get(this.loc)
        if (other != undefined && me != undefined) {
            if (me.x != undefined || me.y != undefined) {
                return false
            }
            if (other.x == undefined || other.y == undefined) {
                return false
            }
            me.x = other.x + this.xoffset
            me.y = other.y + this.yoffset
            return true
        }
        return false
    }
}

class BetweenRule extends Rule {
    a: string
    b: string

    constructor(l: string, a: string, b: string) {
        super(l)
        this.a = a
        this.b = b
    }

    override apply(prob: Day7): boolean {
        const other1 = prob.locations.get(this.a)
        const other2 = prob.locations.get(this.b)
        const me = prob.locations.get(this.loc)
        if (other1 != undefined && me != undefined && other2 != undefined) {
            if (me.x != undefined || me.y != undefined) {
                return false
            }
            if (other1.x == undefined || other1.y == undefined || other2.x == undefined || other2.y == undefined) {
                return false
            }
            me.x = (other1.x + other2.x) / 2
            me.y = (other1.y + other2.y) / 2
            return true
        }
        return false 
    }

    public override toString(): string {
        return this.loc+" is between "+this.a+" and "+this.b
    }
}

export class Day7 extends Problem {

    locations: Map<string, Location> = new Map<string, Location>()
    rules: Rule[] = []

    getOrCreateLocation(lbl: string): Location {
        let loc = this.locations.get(lbl)
        if (loc == undefined) {
            loc = new Location(lbl)
            this.locations.set(lbl, loc)
        }
        return loc
    }

    parseRules(text: string) {
        const strs = text.split(/\r?\n/).filter( e => e.trim().length > 0)
        for (const rule_str of strs) {
            const rule_arr = rule_str.split(' ')
            const lbl = rule_arr[0]
            if (lbl == undefined || rule_arr[1] != "is") {
                this.log("Unable to parse: "+rule_str)
                continue
            }
            if (rule_arr[2] == "at") {
                const loc = this.getOrCreateLocation(lbl)
                const coords = rule_arr[3].split(",")
                loc.x = +coords[0]
                loc.y = +coords[1]
            } else if (rule_arr[2] == "between") {
                this.getOrCreateLocation(lbl)
                this.getOrCreateLocation(rule_arr[3])
                this.getOrCreateLocation(rule_arr[5])
                let rule = new BetweenRule(lbl, rule_arr[3], rule_arr[5])
                this.rules.push(rule)
            } else {
                this.getOrCreateLocation(lbl)
                this.getOrCreateLocation(rule_arr[4])
                const coords = rule_arr[2].split(",")
                let rule = new FromRule(lbl, rule_arr[4], +coords[0], +coords[1])
                this.rules.push(rule)
            }
        }
    }

    partA(text: string) {
        this.parseRules(text)
        for (const loc of this.locations) {
            this.log(loc[1])
        }

        for (const rule of this.rules) {
            this.log(rule)
        }

        // Iterate through rules, updating locations where we can.  Keep going until we don't make any more changes
        // Surely this won't work for part B, but lets see what that is first
        let change = true
        let iteration = 0
        while (change || iteration > this.rules.length) {
            change = false
            this.log("Rule iteration: "+iteration)
            iteration++
            for (const r of this.rules) {
                if (r.apply(this)) {
                    change = true
                    this.log("Applied "+r)
                }
            }
        }

        for (const loc of this.locations) {
            this.log(loc[1])
        }

        this.setResult(this.locations.get("SHOVEL")?.toString() || "Unknown");
    }

    partB(text: string) {
        this.parseRules(text)
        // This doesn't work in the browser, we get an error about initializing a global
        //  Likely missing some installation step?
        // For now, we'll solve this standalone with node.js, see day7-standalone.ts
        const solve = async() => {
            const { Z3, Context } = await init();
            const {Solver, Real} = new Context("main")
            const solver = new Solver()

            // Need to use a gaussian elimination solver, z3
            const solver_vars = new Map<string, Arith>()
            for (const loc of this.locations) {            
                const lx = loc[1].name+"_x"
                const ly = loc[1].name+"_y"
                let varx = Real.const(lx)
                let vary = Real.const(ly)
                solver_vars.set(lx, varx);
                solver_vars.set(ly, vary);
                if (loc[1].x != undefined) {
                    solver.add(varx.eq(Real.val(loc[1].x))) 
                }
                if (loc[1].y != undefined) {
                    solver.add(vary.eq(Real.val(loc[1].y))) 
                }
            }

            for (const rule of this.rules) {
                this.log("Adding "+rule+" to solver")
                const tx = solver_vars.get(rule.loc+"_x")
                const ty = solver_vars.get(rule.loc+"_y")
                if (tx == undefined || ty == undefined) {
                    this.log("Can't find variables for "+rule.loc)
                    return
                }
                if (rule instanceof FromRule) {
                    const fx = solver_vars.get(rule.from+"_x")
                    const fy = solver_vars.get(rule.from+"_y")
                    if (fx == undefined || fy == undefined) {
                        this.log("Can't find variables for "+rule.from)
                        return
                    }
                    solver.add(tx.eq(fy.add(rule.xoffset)))
                    solver.add(ty.eq(fy.add(rule.yoffset)))
                } else if (rule instanceof BetweenRule) {
                    const ax = solver_vars.get(rule.a+"_x")
                    const ay = solver_vars.get(rule.a+"_y")
                    if (ax == undefined || ay == undefined) {
                        this.log("Can't find variables for "+rule.a)
                        return
                    }
                    const bx = solver_vars.get(rule.b+"_x")
                    const by = solver_vars.get(rule.b+"_y")
                    if (bx == undefined || by == undefined) {
                        this.log("Can't find variables for "+rule.b)
                        return
                    }
                    solver.add(tx.eq(ax.add(bx).div(Real.val(2))))
                    solver.add(ty.eq(ay.add(by).div(Real.val(2))))
                }
            }
            
            await solver.check()
            const model = solver.model()
            const xx = solver_vars.get("X_x")
            const xy = solver_vars.get("X_y")
            if (xx != undefined && xy != undefined) {
                this.setResult("X = "+model.eval(xx)+","+model.eval(xy))
            } else {
                this.setResult("Unable to find X_x or X_y!")
            }
        }
        solve()
    }
    
}
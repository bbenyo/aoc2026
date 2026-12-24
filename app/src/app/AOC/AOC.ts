import { Component } from '@angular/core';
import { Day1 } from '../Days/day1'
import { Day2 } from '../Days/day2'
import { Day3 } from '../Days/day3'
import { Day4 } from '../Days/day4'
import { Day5 } from '../Days/day5'
import { Day6 } from '../Days/day6'
import { Day7 } from '../Days/day7'
import { Day8 } from '../Days/day8'
import { Day9 } from '../Days/day9'
import { Day10 } from '../Days/day10'
import { Day11 } from '../Days/day11'
import { Problem } from "../Days/problem"

@Component({
  imports: [],
  selector: 'app-problem',
  styleUrl: './AOC.css',
  template: `
    <p>
      AOC 2026
    </p>
    <section>
      <form>
        <select id="daySelector" class="daySelector">
          <option value="day1">Day1</option> 
          <option value="day2">Day2</option>
          <option value="day3">Day3</option>
          <option value="day4">Day4</option>
          <option value="day5">Day5</option>
          <option value="day6">Day6</option>
          <option value="day7">Day7</option>
          <option value="day8">Day8</option>
          <option value="day9">Day9</option>
          <option value="day10">Day10</option>
          <option value="day11" selected="true">Day11</option>
        </select>
        <button class="primary" type="button" (click)=partA(input.value) >Part A</button>
        <button class="primary" type="button" (click)=partB(input.value) >Part B</button>
        <button class="primary" type="button" (click)=setStop() >STOP</button>
        <br>
        <div class="box">
          <div class="interiorbox">
            <label for="inputArea" style="display: block;">Input</label>
            <textarea class="txtArea" id="inputArea" rows="18" cols="50" #input></textarea>
          </div>
          <div class="interiorbox">
            <label for="outputArea" style="display: block;">Output</label>
            <div>
              <label for="worklist">Worklist</label>
              <label type="text" class="primary100" id="worklist">0</label>
              <label for="stopcond" style="display; block;">Stop At</label>
              <label type="text" class="primary100" id="stopcond">0</label>
              <label for="current" style="display; block;">Current</label>
              <label type="text" class="primary100" id="current">0</label>
            </div>
            <textarea class="txtArea" id="outputArea" rows="18" cols="50" #output></textarea>
          </div>
        </div>
        <div class="box">
          <label for="result" style="display: block;">Answer</label>
          <textarea class="txtArea" id="result" rows="3" cols="115" #result></textarea>
        </div>
      </form>
    </section>
  `,
})

export class AOC {
  
  problem: Problem | undefined

  public getDay(): string {
    const selector = document.getElementById('daySelector') as HTMLSelectElement
    return selector.options[selector.selectedIndex].value ?? "None"
  }

  public getDayProblem(): Problem | undefined {
    const day = this.getDay()
    let problem: Problem | undefined = undefined
    switch(day) {
      case "day1": problem = new Day1(); break;
      case "day2": problem = new Day2(); break;
      case "day3": problem = new Day3(); break;
      case "day4": problem = new Day4(); break;
      case "day5": problem = new Day5(); break;
      case "day6": problem = new Day6(); break;
      case "day7": problem = new Day7(); break;
      case "day8": problem = new Day8(); break;
      case "day9": problem = new Day9(); break;
      case "day10": problem = new Day10(); break;
      case "day11": problem = new Day11(); break;
      default: console.log("Unknown Day: "+day); return;
    }
    return problem
  }

  public init(): void {
    const logArea = document.getElementById('outputArea')
    if (logArea != null) {
      logArea.textContent = ""
    }
    const resultArea = document.getElementById('resultArea')
    if (resultArea != null) {
      resultArea.textContent = ""
    }
  }

  public partA(text: string) {
    this.init()
    this.problem = this.getDayProblem()
    if (this.problem == undefined) {
      return
    }
    this.problem.init()
    this.problem.stop = false
    this.problem.partA(text);
  }

  public async partB(text: string) {
    this.problem = this.getDayProblem()
    if (this.problem == undefined) {
      return
    }
    this.problem.init()
    this.problem.stop = false
    setTimeout(() => {
      this.problem?.partB(text);
    }, 0);
  }

  public setStop() {
    if (this.problem != undefined) {
      this.problem.stop = true
    }
  }
}



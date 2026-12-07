export abstract class Problem {

  logArea = document.getElementById('outputArea')
  logLines = 0
  MAX_LOG = 10000

  public setResult(text: string) {
    const ResultArea = document.getElementById('result');
    if (ResultArea != null) {
       ResultArea.textContent = text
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
     if (this.logArea != undefined) {
        this.logArea.textContent = ""
        this.logLines = 0
    }
  }

  public abstract partA(text: string): any

  public abstract partB(text: string): any

}
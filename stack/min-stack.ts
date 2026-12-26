class MinStack {
  private stack: number[] = [];
  private minStack: number[] = [];

  push(val: number): void {
    this.stack.push(val);

    // Push onto minStack if it's empty or val is <= current minimum
    if (
      this.minStack.length === 0 ||
      val <= this.minStack[this.minStack.length - 1]
    ) {
      this.minStack.push(val);
    }
  }

  pop(): number | undefined {
    const popped = this.stack.pop();

    // If the popped value was the current minimum, remove it from minStack too
    if (
      popped !== undefined &&
      popped === this.minStack[this.minStack.length - 1]
    ) {
      this.minStack.pop();
    }

    return popped;
  }

  top(): number | undefined {
    return this.stack[this.stack.length - 1];
  }

  getMin(): number | undefined {
    return this.minStack[this.minStack.length - 1];
  }
}

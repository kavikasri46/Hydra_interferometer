export class MoveBudget {
  constructor(maxMoves = 6) {
    this.maxMoves = maxMoves;
    this.remaining = maxMoves;
    this.consumed = 0;
    this.refunds = 0;
  }

  reset(maxMoves) {
    this.maxMoves = maxMoves;
    this.remaining = maxMoves;
    this.consumed = 0;
    this.refunds = 0;
  }

  consumeMove() {
    if (this.remaining <= 0) return false;
    this.remaining -= 1;
    this.consumed += 1;
    return true;
  }

  refundMove(amount = 1) {
    const before = this.remaining;
    this.remaining = Math.min(this.maxMoves, this.remaining + amount);
    const actual = this.remaining - before;
    this.refunds += actual;
    return actual;
  }

  isLow() {
    return this.remaining === 2;
  }

  isFinal() {
    return this.remaining === 1;
  }

  isExhausted() {
    return this.remaining <= 0;
  }
}

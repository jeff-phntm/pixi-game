export class ObjectPool<T> {
  private pool: T[] = [];

  constructor(
    private readonly createFn: () => T,
    private readonly resetFn: (item: T) => void,
    initialCapacity = 25,
  ) {
    for (let i = 0; i < initialCapacity; i++) {
      this.pool.push(this.createFn());
    }
  }

  acquire(): T {
    const item = this.pool.pop() ?? this.createFn();
    this.resetFn(item);
    return item;
  }

  release(item: T) {
    this.resetFn(item);
    this.pool.push(item);
  }

  clear() {
    this.pool = [];
  }
}

export class Cascade {
  constructor(world) {
    this.world = world;
    this.queues = [];
  }

  add(blocks, speed = 15) {
    if (blocks.length === 0) return;
    this.queues.push({ blocks, idx: 0, speed });
  }

  update() {
    let any = false;
    for (const q of this.queues) {
      if (q.idx >= q.blocks.length) continue;
      const end = Math.min(q.idx + q.speed, q.blocks.length);
      for (let i = q.idx; i < end; i++) {
        const { x, y, z, type } = q.blocks[i];
        this.world.addBlock(x, y, z, type);
      }
      q.idx = end;
      any = true;
    }
    this.queues = this.queues.filter(q => q.idx < q.blocks.length);
    return any;
  }

  clear() { this.queues = []; }

  get active() { return this.queues.length > 0; }
}

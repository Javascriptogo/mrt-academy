import type { IoBusSnapshot, VirtualTag } from './types';

export class VirtualIoBus {
  private tags = new Map<string, VirtualTag>();
  private tick = 0;
  private running = false;

  loadInitialTags(initialTags: Omit<VirtualTag, 'updatedAt'>[]): void {
    this.tags.clear();
    this.tick = 0;
    for (const tag of initialTags) {
      this.tags.set(tag.id, { ...tag, updatedAt: 0 });
    }
  }

  read(id: string): boolean | number {
    const tag = this.tags.get(id);
    if (!tag) throw new Error(`VirtualIoBus: Unknown tag "${id}"`);
    return tag.value;
  }

  readBool(id: string): boolean {
    return Boolean(this.read(id));
  }

  write(id: string, value: boolean | number, ignoreForce = false): void {
    const tag = this.tags.get(id);
    if (!tag) throw new Error(`VirtualIoBus: Unknown tag "${id}"`);
    if (tag.forced && !ignoreForce) return;
    tag.value = value;
    tag.updatedAt = this.tick;
  }

  forceTag(id: string, forcedValue: boolean | number): void {
    const tag = this.tags.get(id);
    if (!tag) throw new Error(`VirtualIoBus: Unknown tag "${id}"`);
    tag.forced = true;
    tag.value = forcedValue;
    tag.updatedAt = this.tick;
  }

  releaseForce(id: string): void {
    const tag = this.tags.get(id);
    if (tag) tag.forced = false;
  }

  advanceTick(): number {
    this.tick += 1;
    return this.tick;
  }

  setRunning(running: boolean): void {
    this.running = running;
  }

  snapshot(): IoBusSnapshot {
    const record: Record<string, VirtualTag> = {};
    for (const [id, tag] of this.tags.entries()) {
      record[id] = { ...tag };
    }
    return { tick: this.tick, running: this.running, tags: record };
  }
}

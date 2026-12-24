import { describe, it, expect, beforeEach } from 'vitest';
import { VirtualIoBus } from './bus';

describe('VirtualIoBus', () => {
  let bus: VirtualIoBus;

  beforeEach(() => {
    bus = new VirtualIoBus();
    bus.loadInitialTags([
      { id: 'I0.0', name: 'PB_Start', type: 'DI', value: false },
      { id: 'I0.1', name: 'PB_Stop', type: 'DI', value: true },
      { id: 'Q0.0', name: 'Conveyor_Motor', type: 'DO', value: false },
    ]);
  });

  it('loads initial tags and resets tick to 0', () => {
    bus.advanceTick();
    bus.write('Q0.0', true);
    bus.loadInitialTags([{ id: 'I0.0', name: 'PB_Start', type: 'DI', value: false }]);
    const snap = bus.snapshot();
    expect(snap.tick).toBe(0);
    expect(Object.keys(snap.tags)).toEqual(['I0.0']);
    expect(snap.tags['I0.0'].value).toBe(false);
  });

  it('reads and writes values normally when not forced', () => {
    bus.write('Q0.0', true);
    expect(bus.readBool('Q0.0')).toBe(true);
    expect(bus.read('Q0.0')).toBe(true);
  });

  it('throws on unknown tag IDs', () => {
    expect(() => bus.read('I99.9')).toThrowError(/Unknown tag "I99.9"/);
    expect(() => bus.write('Q99.9', true)).toThrowError(/Unknown tag "Q99.9"/);
    expect(() => bus.forceTag('M99.9', true)).toThrowError(/Unknown tag "M99.9"/);
  });

  it('respects fault-injected forced tags against standard writes', () => {
    bus.forceTag('I0.1', false);
    expect(bus.readBool('I0.1')).toBe(false);
    bus.write('I0.1', true);
    expect(bus.readBool('I0.1')).toBe(false);
    bus.write('I0.1', true, true);
    expect(bus.readBool('I0.1')).toBe(true);
  });

  it('allows normal writes again after releaseForce()', () => {
    bus.forceTag('I0.1', false);
    bus.write('I0.1', true);
    expect(bus.readBool('I0.1')).toBe(false);
    bus.releaseForce('I0.1');
    bus.write('I0.1', true);
    expect(bus.readBool('I0.1')).toBe(true);
  });

  it('returns an immutable snapshot copy', () => {
    const snap = bus.snapshot();
    snap.tags['I0.0'].value = true;
    expect(bus.readBool('I0.0')).toBe(false);
  });
});

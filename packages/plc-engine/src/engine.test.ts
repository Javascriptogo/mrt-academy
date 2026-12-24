import { describe, it, expect, beforeEach } from 'vitest';
import { VirtualIoBus } from '@mrt/io-bus';
import { SiemensPlcEngine } from './engine';
import type { LadderNetwork } from './types';

const PLC_SIE_101_PROGRAM: LadderNetwork[] = [
  {
    id: 'NW1',
    title: 'Motor Start / Latch (SET)',
    branches: [[{ kind: 'NO', tagId: 'I0.0' }, { kind: 'NO', tagId: 'I0.1' }]],
    outputs: [{ kind: 'SET', tagId: 'M0.0' }],
  },
  {
    id: 'NW2',
    title: 'Motor Stop / Fault Trip (RST)',
    branches: [[{ kind: 'NC', tagId: 'I0.1' }]],
    outputs: [{ kind: 'RST', tagId: 'M0.0' }],
  },
  {
    id: 'NW3',
    title: 'Conveyor Output & 3s TON Startup Delay',
    branches: [[{ kind: 'NO', tagId: 'M0.0' }]],
    outputs: [
      { kind: 'OUT', tagId: 'Q0.0' },
      { kind: 'TON', id: 'TON_Startup', ptMs: 3000, qTagId: 'Q0.1' },
    ],
  },
];

describe('SiemensPlcEngine', () => {
  let bus: VirtualIoBus;
  let plc: SiemensPlcEngine;

  beforeEach(() => {
    bus = new VirtualIoBus();
    bus.loadInitialTags([
      { id: 'I0.0', name: 'PB_Start', type: 'DI', value: false },
      { id: 'I0.1', name: 'PB_Stop', type: 'DI', value: true },
      { id: 'M0.0', name: 'Motor_Run_Latch', type: 'FLAG', value: false },
      { id: 'Q0.0', name: 'Conveyor_Motor', type: 'DO', value: false },
      { id: 'Q0.1', name: 'Delay_Done_Light', type: 'DO', value: false },
    ]);
    plc = new SiemensPlcEngine(bus);
    plc.loadProgram(PLC_SIE_101_PROGRAM);
  });

  it('latches M0.0 and energizes Q0.0 after momentary PB_Start press', () => {
    bus.write('I0.0', true);
    plc.scanOnce(20);
    expect(bus.readBool('M0.0')).toBe(true);
    expect(bus.readBool('Q0.0')).toBe(true);
    bus.write('I0.0', false);
    plc.scanOnce(20);
    expect(bus.readBool('M0.0')).toBe(true);
    expect(bus.readBool('Q0.0')).toBe(true);
  });

  it('resets M0.0 and drops Q0.0 when NC PB_Stop is pressed', () => {
    bus.write('I0.0', true);
    plc.scanOnce(20);
    bus.write('I0.0', false);
    bus.write('I0.1', false);
    plc.scanOnce(20);
    expect(bus.readBool('M0.0')).toBe(false);
    expect(bus.readBool('Q0.0')).toBe(false);
  });

  it('accumulates TON timer ET and sets Q only after PT (3000ms) is reached', () => {
    bus.write('I0.0', true);
    plc.scanOnce(20);
    bus.write('I0.0', false);
    for (let i = 0; i < 148; i++) plc.scanOnce(20);
    expect(plc.getTimerState('TON_Startup')?.etMs).toBe(2980);
    expect(plc.getTimerState('TON_Startup')?.q).toBe(false);
    plc.scanOnce(20);
    expect(plc.getTimerState('TON_Startup')?.etMs).toBe(3000);
    expect(plc.getTimerState('TON_Startup')?.q).toBe(true);
    expect(bus.readBool('Q0.1')).toBe(true);
  });

  it('drops motor and blocks restart when I0.1 is forced false', () => {
    bus.write('I0.0', true);
    plc.scanOnce(20);
    bus.forceTag('I0.1', false);
    plc.scanOnce(20);
    expect(bus.readBool('Q0.0')).toBe(false);
    bus.releaseForce('I0.1');
    bus.write('I0.1', true);
    plc.scanOnce(20);
    expect(bus.readBool('Q0.0')).toBe(true);
  });
});

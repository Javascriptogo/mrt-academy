import { describe, it, expect, beforeEach } from 'vitest';
import { VirtualIoBus } from '@mrt/io-bus';
import { RobotController } from './controller';
import { DEFAULT_HANDSHAKE_TAGS, PlcRobotHandshakeAdapter } from './handshake';

describe('PlcRobotHandshakeAdapter', () => {
  let bus: VirtualIoBus;
  let robot: RobotController;
  let handshake: PlcRobotHandshakeAdapter;

  beforeEach(() => {
    bus = new VirtualIoBus();
    bus.loadInitialTags([
      { id: 'Q1.0', name: 'ROBOT_ENABLE', type: 'DO', value: true },
      { id: 'Q1.1', name: 'ROBOT_START', type: 'DO', value: false },
      { id: 'Q1.2', name: 'ROBOT_RESET', type: 'DO', value: false },
      { id: 'I1.0', name: 'ROBOT_READY', type: 'DI', value: false },
      { id: 'I1.1', name: 'ROBOT_BUSY', type: 'DI', value: false },
      { id: 'I1.2', name: 'ROBOT_DONE', type: 'DI', value: false },
      { id: 'I1.3', name: 'ROBOT_FAULT', type: 'DI', value: false },
    ]);
    robot = new RobotController();
    handshake = new PlcRobotHandshakeAdapter(bus, robot, DEFAULT_HANDSHAKE_TAGS);
    handshake.setTargetPose([45, 25, -20, 0, 30, 0], 1000);
  });

  it('starts in IDLE and publishes READY when enabled', () => {
    expect(handshake.step(20)).toBe('IDLE');
    expect(bus.readBool('I1.0')).toBe(true);
  });

  it('transitions IDLE -> MOVING -> DONE -> IDLE', () => {
    bus.write('Q1.1', true);
    expect(handshake.step(20)).toBe('MOVING');
    for (let i = 0; i < 50; i++) handshake.step(20);
    expect(handshake.getState()).toBe('DONE');
    bus.write('Q1.1', false);
    expect(handshake.step(20)).toBe('IDLE');
  });

  it('faults when enable drops mid-move and recovers on reset', () => {
    bus.write('Q1.1', true);
    handshake.step(20);
    bus.forceTag('Q1.0', false);
    expect(handshake.step(20)).toBe('FAULT');
    expect(bus.readBool('I1.3')).toBe(true);
    bus.releaseForce('Q1.0');
    bus.write('Q1.0', true);
    bus.write('Q1.1', false);
    bus.write('Q1.2', true);
    expect(handshake.step(20)).toBe('IDLE');
    expect(bus.readBool('I1.3')).toBe(false);
  });
});

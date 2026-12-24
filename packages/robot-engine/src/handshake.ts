import type { VirtualIoBus } from '@mrt/io-bus';
import type { RobotController } from './controller';
import type { JointAnglesDeg } from './types';

export interface HandshakeTagMap {
  enableTagId: string;
  startTagId: string;
  resetTagId: string;
  readyTagId: string;
  busyTagId: string;
  doneTagId: string;
  faultTagId: string;
}

export const DEFAULT_HANDSHAKE_TAGS: HandshakeTagMap = {
  enableTagId: 'Q1.0',
  startTagId: 'Q1.1',
  resetTagId: 'Q1.2',
  readyTagId: 'I1.0',
  busyTagId: 'I1.1',
  doneTagId: 'I1.2',
  faultTagId: 'I1.3',
};

export type HandshakeState = 'IDLE' | 'MOVING' | 'DONE' | 'FAULT';

export class PlcRobotHandshakeAdapter {
  private state: HandshakeState = 'IDLE';
  private elapsedMs = 0;
  private cycleDurationMs = 2000;
  private startPose: JointAnglesDeg = [0, 0, 0, 0, 0, 0];
  private targetPose: JointAnglesDeg = [45, 25, -20, 0, 30, 0];

  constructor(
    private readonly bus: VirtualIoBus,
    private readonly robot: RobotController,
    private readonly tags: HandshakeTagMap = DEFAULT_HANDSHAKE_TAGS
  ) {}

  step(deltaMs: number): HandshakeState {
    const enabled = this.bus.readBool(this.tags.enableTagId);
    const startCmd = this.bus.readBool(this.tags.startTagId);
    const resetCmd = this.bus.readBool(this.tags.resetTagId);

    if (!enabled && this.state === 'MOVING') {
      this.state = 'FAULT';
    }

    switch (this.state) {
      case 'IDLE':
        if (enabled && startCmd) {
          this.state = 'MOVING';
          this.elapsedMs = 0;
          this.startPose = this.robot.getState().jointsDeg;
        }
        break;
      case 'MOVING': {
        this.elapsedMs += deltaMs;
        const progress = Math.min(1, this.elapsedMs / this.cycleDurationMs);
        const nextJoints = this.startPose.map(
          (startDeg, i) => startDeg + (this.targetPose[i] - startDeg) * progress
        ) as JointAnglesDeg;
        this.applyPoseToRobot(nextJoints);
        if (progress >= 1) this.state = 'DONE';
        break;
      }
      case 'DONE':
        if (!startCmd || resetCmd) this.state = 'IDLE';
        break;
      case 'FAULT':
        if (resetCmd && enabled) {
          this.robot.moveHome();
          this.elapsedMs = 0;
          this.state = 'IDLE';
        }
        break;
    }

    this.bus.write(this.tags.readyTagId, enabled && this.state === 'IDLE');
    this.bus.write(this.tags.busyTagId, this.state === 'MOVING');
    this.bus.write(this.tags.doneTagId, this.state === 'DONE');
    this.bus.write(this.tags.faultTagId, this.state === 'FAULT');
    return this.state;
  }

  getState(): HandshakeState {
    return this.state;
  }

  setTargetPose(pose: JointAnglesDeg, durationMs = 2000): void {
    this.targetPose = pose;
    this.cycleDurationMs = durationMs;
  }

  reset(): void {
    this.state = 'IDLE';
    this.elapsedMs = 0;
    this.robot.moveHome();
    this.bus.write(this.tags.readyTagId, false);
    this.bus.write(this.tags.busyTagId, false);
    this.bus.write(this.tags.doneTagId, false);
    this.bus.write(this.tags.faultTagId, false);
  }

  private applyPoseToRobot(target: JointAnglesDeg): void {
    const current = this.robot.getState().jointsDeg;
    for (let i = 0; i < 6; i++) {
      const diff = target[i] - current[i];
      if (Math.abs(diff) > 0.01) {
        this.robot.jogJoint(i as 0 | 1 | 2 | 3 | 4 | 5, diff > 0 ? 1 : -1, 0.02);
      }
    }
  }
}

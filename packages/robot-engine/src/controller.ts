import type {
  CartesianPose,
  JointAnglesDeg,
  JointIndex,
  JointLimit,
  LinkDimensions,
  RobotState,
} from './types';

export const DEFAULT_JOINT_LIMITS: JointLimit[] = [
  { name: 'J1', minDeg: -170, maxDeg: 170, maxSpeedDegPerSec: 90, axis: 'y' },
  { name: 'J2', minDeg: -110, maxDeg: 110, maxSpeedDegPerSec: 75, axis: 'z' },
  { name: 'J3', minDeg: -135, maxDeg: 135, maxSpeedDegPerSec: 90, axis: 'z' },
  { name: 'J4', minDeg: -180, maxDeg: 180, maxSpeedDegPerSec: 120, axis: 'x' },
  { name: 'J5', minDeg: -120, maxDeg: 120, maxSpeedDegPerSec: 120, axis: 'z' },
  { name: 'J6', minDeg: -360, maxDeg: 360, maxSpeedDegPerSec: 150, axis: 'x' },
];

export const DEFAULT_LINKS: LinkDimensions = {
  baseHeight: 0.45,
  upperArmLength: 0.65,
  forearmLength: 0.55,
  wristLength: 0.18,
};

export const HOME_JOINTS_DEG: JointAnglesDeg = [0, 0, 0, 0, 0, 0];
const degToRad = (deg: number) => (deg * Math.PI) / 180;

export function computeForwardKinematics(
  jointsDeg: JointAnglesDeg,
  links: LinkDimensions = DEFAULT_LINKS
): CartesianPose {
  const j1 = degToRad(jointsDeg[0]);
  const j2 = degToRad(jointsDeg[1]);
  const j3 = degToRad(jointsDeg[2]);
  const j5 = degToRad(jointsDeg[4]);

  const pitch2 = j2;
  const pitch3 = j2 + j3;
  const pitch5 = j2 + j3 + j5;

  const r =
    links.upperArmLength * Math.sin(pitch2) +
    links.forearmLength * Math.sin(pitch3) +
    links.wristLength * Math.sin(pitch5);

  const y =
    links.baseHeight +
    links.upperArmLength * Math.cos(pitch2) +
    links.forearmLength * Math.cos(pitch3) +
    links.wristLength * Math.cos(pitch5);

  return {
    x: Number((r * Math.cos(j1)).toFixed(3)),
    y: Number(y.toFixed(3)),
    z: Number((-r * Math.sin(j1)).toFixed(3)),
  };
}

export class RobotController {
  private jointsDeg: JointAnglesDeg = [...HOME_JOINTS_DEG];
  private speedOverridePct = 30;
  private limitWarning: string | null = null;

  constructor(
    public readonly limits: JointLimit[] = DEFAULT_JOINT_LIMITS,
    public readonly links: LinkDimensions = DEFAULT_LINKS
  ) {}

  setSpeedOverride(pct: number): void {
    this.speedOverridePct = Math.max(1, Math.min(100, Math.round(pct)));
  }

  jogJoint(index: JointIndex, direction: -1 | 1, deltaSec: number): RobotState {
    const limit = this.limits[index];
    const stepDeg =
      direction * limit.maxSpeedDegPerSec * (this.speedOverridePct / 100) * deltaSec;
    const rawNext = this.jointsDeg[index] + stepDeg;

    if (rawNext <= limit.minDeg) {
      this.jointsDeg[index] = limit.minDeg;
      this.limitWarning = `${limit.name} reached MIN limit (${limit.minDeg}°)`;
    } else if (rawNext >= limit.maxDeg) {
      this.jointsDeg[index] = limit.maxDeg;
      this.limitWarning = `${limit.name} reached MAX limit (${limit.maxDeg}°)`;
    } else {
      this.jointsDeg[index] = Number(rawNext.toFixed(2));
      this.limitWarning = null;
    }

    return this.getState();
  }

  moveHome(): RobotState {
    this.jointsDeg = [...HOME_JOINTS_DEG];
    this.limitWarning = null;
    return this.getState();
  }

  getState(): RobotState {
    return {
      jointsDeg: [...this.jointsDeg] as JointAnglesDeg,
      speedOverridePct: this.speedOverridePct,
      tcp: computeForwardKinematics(this.jointsDeg, this.links),
      limitWarning: this.limitWarning,
    };
  }
}

export type JointIndex = 0 | 1 | 2 | 3 | 4 | 5;
export type JointAnglesDeg = [number, number, number, number, number, number];

export interface JointLimit {
  name: string;
  minDeg: number;
  maxDeg: number;
  maxSpeedDegPerSec: number;
  axis: 'y' | 'z' | 'x';
}

export interface LinkDimensions {
  baseHeight: number;
  upperArmLength: number;
  forearmLength: number;
  wristLength: number;
}

export interface CartesianPose {
  x: number;
  y: number;
  z: number;
}

export interface RobotState {
  jointsDeg: JointAnglesDeg;
  speedOverridePct: number;
  tcp: CartesianPose;
  limitWarning: string | null;
}

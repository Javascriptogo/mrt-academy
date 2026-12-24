export type DomainCode = 'PLC' | 'ROB' | 'ENG' | 'PY' | 'STAT' | 'FAC' | 'TS';
export type PlatformCode = 'SIE' | 'AB' | 'BEC' | 'KUK' | 'FAN' | 'ABB' | 'GEN';
export type LessonId = `${DomainCode}-${PlatformCode}-${string}`;

export type SignalType = 'DI' | 'DO' | 'AI' | 'AO' | 'FLAG';

export interface VirtualTag {
  id: string;
  name: string;
  type: SignalType;
  value: boolean | number;
  unit?: string;
  forced?: boolean;
  description?: string;
  updatedAt: number;
}

export interface IoBusSnapshot {
  tick: number;
  running: boolean;
  tags: Record<string, VirtualTag>;
}

export type FaultCategory =
  | 'electrical'
  | 'pneumatic'
  | 'plc_logic'
  | 'robot'
  | 'drive'
  | 'network'
  | 'sensor';

export interface FaultScenario {
  id: string;
  lessonId: LessonId;
  title: string;
  category: FaultCategory;
  symptom: string;
  overrides: Array<{
    tagId: string;
    forcedValue: boolean | number;
  }>;
  diagnosticHints: string[];
  rootCause: string;
  recoverySteps: string[];
}

export interface LabConfig {
  lessonId: LessonId;
  title: string;
  platform: PlatformCode;
  objectives: string[];
  initialTags: Omit<VirtualTag, 'updatedAt'>[];
  availableFaults?: FaultScenario[];
  disclaimer: 'EDUCATIONAL_SIMULATION_ONLY';
}

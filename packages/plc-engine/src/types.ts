export type LadderContact =
  | { kind: 'NO'; tagId: string }
  | { kind: 'NC'; tagId: string };

export type LadderCoil =
  | { kind: 'OUT'; tagId: string }
  | { kind: 'SET'; tagId: string }
  | { kind: 'RST'; tagId: string };

export interface TonTimerInstruction {
  kind: 'TON';
  id: string;
  ptMs: number;
  qTagId?: string;
  etTagId?: string;
}

export type LadderOutput = LadderCoil | TonTimerInstruction;

export interface LadderNetwork {
  id: string;
  title: string;
  branches: LadderContact[][];
  outputs: LadderOutput[];
}

export interface TonInstanceState {
  in: boolean;
  q: boolean;
  etMs: number;
  ptMs: number;
}

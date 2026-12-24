import type { VirtualIoBus } from '@mrt/io-bus';
import type {
  LadderContact,
  LadderNetwork,
  LadderOutput,
  TonInstanceState,
} from './types';

export interface PlcEngineStats {
  scanCount: number;
  lastScanDurationMs: number;
  cpuMode: 'STOP' | 'RUN';
}

export class SiemensPlcEngine {
  private networks: LadderNetwork[] = [];
  private timers = new Map<string, TonInstanceState>();
  private processImage = new Map<string, boolean | number>();
  private scanCount = 0;
  private lastScanDurationMs = 0;
  private cpuMode: 'STOP' | 'RUN' = 'STOP';
  private intervalHandle: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly bus: VirtualIoBus) {}

  loadProgram(networks: LadderNetwork[]): void {
    this.networks = networks;
    this.resetMemory();
  }

  scanOnce(deltaMs: number): void {
    const start = performance.now();
    const snap = this.bus.snapshot();

    for (const [id, tag] of Object.entries(snap.tags)) {
      this.processImage.set(id, tag.value);
    }

    for (const network of this.networks) {
      const rlo = this.evaluateBranches(network.branches);
      for (const output of network.outputs) {
        this.executeOutput(output, rlo, deltaMs);
      }
    }

    for (const [id, tag] of Object.entries(snap.tags)) {
      if (tag.type === 'DO' || tag.type === 'FLAG' || tag.type === 'AO') {
        const nextValue = this.processImage.get(id);
        if (nextValue !== undefined) {
          this.bus.write(id, nextValue);
        }
      }
    }

    this.scanCount += 1;
    this.bus.advanceTick();
    this.lastScanDurationMs = performance.now() - start;
  }

  start(cycleMs = 20): void {
    if (this.intervalHandle) return;
    this.cpuMode = 'RUN';
    this.bus.setRunning(true);
    this.intervalHandle = setInterval(() => this.scanOnce(cycleMs), cycleMs);
  }

  stop(): void {
    if (this.intervalHandle) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
    this.cpuMode = 'STOP';
    this.bus.setRunning(false);
  }

  resetMemory(): void {
    this.timers.clear();
    this.processImage.clear();
    this.scanCount = 0;
    this.lastScanDurationMs = 0;
  }

  getTimerState(timerId: string): TonInstanceState | undefined {
    const state = this.timers.get(timerId);
    return state ? { ...state } : undefined;
  }

  getStats(): PlcEngineStats {
    return {
      scanCount: this.scanCount,
      lastScanDurationMs: this.lastScanDurationMs,
      cpuMode: this.cpuMode,
    };
  }

  private evaluateBranches(branches: LadderContact[][]): boolean {
    if (branches.length === 0) return true;
    return branches.some((branch) =>
      branch.every((contact) => {
        const val = Boolean(this.processImage.get(contact.tagId));
        return contact.kind === 'NO' ? val : !val;
      })
    );
  }

  private executeOutput(output: LadderOutput, rlo: boolean, deltaMs: number): void {
    switch (output.kind) {
      case 'OUT':
        this.processImage.set(output.tagId, rlo);
        break;
      case 'SET':
        if (rlo) this.processImage.set(output.tagId, true);
        break;
      case 'RST':
        if (rlo) this.processImage.set(output.tagId, false);
        break;
      case 'TON': {
        const prev = this.timers.get(output.id) ?? {
          in: false,
          q: false,
          etMs: 0,
          ptMs: output.ptMs,
        };
        if (rlo) {
          const nextEt = Math.min(prev.etMs + deltaMs, output.ptMs);
          this.timers.set(output.id, { in: true, q: nextEt >= output.ptMs, etMs: nextEt, ptMs: output.ptMs });
        } else {
          this.timers.set(output.id, { in: false, q: false, etMs: 0, ptMs: output.ptMs });
        }
        const updated = this.timers.get(output.id)!;
        if (output.qTagId) this.processImage.set(output.qTagId, updated.q);
        if (output.etTagId) this.processImage.set(output.etTagId, updated.etMs);
        break;
      }
    }
  }
}

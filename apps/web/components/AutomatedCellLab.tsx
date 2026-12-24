'use client';
import React, { useEffect, useRef, useState } from 'react';
import { VirtualIoBus } from '@mrt/io-bus';
import { SiemensPlcEngine } from '@mrt/plc-engine';
import { DEFAULT_HANDSHAKE_TAGS, PlcRobotHandshakeAdapter, RobotController, type HandshakeState } from '@mrt/robot-engine';

const TAGS = [
  { id: 'Q1.0', name: 'ROBOT_ENABLE', type: 'DO' as const, value: true },
  { id: 'Q1.1', name: 'ROBOT_START', type: 'DO' as const, value: false },
  { id: 'Q1.2', name: 'ROBOT_RESET', type: 'DO' as const, value: false },
  { id: 'I1.0', name: 'ROBOT_READY', type: 'DI' as const, value: false },
  { id: 'I1.1', name: 'ROBOT_BUSY', type: 'DI' as const, value: false },
  { id: 'I1.2', name: 'ROBOT_DONE', type: 'DI' as const, value: false },
  { id: 'I1.3', name: 'ROBOT_FAULT', type: 'DI' as const, value: false },
];

export default function AutomatedCellLab() {
  const busRef = useRef<VirtualIoBus | null>(null);
  const [state, setState] = useState<HandshakeState>('IDLE');

  useEffect(() => {
    const bus = new VirtualIoBus();
    bus.loadInitialTags(TAGS);
    const plc = new SiemensPlcEngine(bus);
    const robot = new RobotController();
    const hs = new PlcRobotHandshakeAdapter(bus, robot, DEFAULT_HANDSHAKE_TAGS);
    busRef.current = bus;
    const id = setInterval(() => { plc.scanOnce(20); setState(hs.step(20)); }, 20);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="rounded border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
          <strong>EDUCATIONAL SIMULATION ONLY:</strong> FAC-GEN-001 PLC-to-Robot Handshake
        </div>
        <h1 className="text-xl font-semibold">Cell State: {state}</h1>
        <div className="flex gap-3">
          <button onMouseDown={() => busRef.current?.write('Q1.1', true)} onMouseUp={() => busRef.current?.write('Q1.1', false)} className="px-4 py-2 bg-emerald-600 rounded">Start Cycle</button>
          <button onMouseDown={() => busRef.current?.write('Q1.2', true)} onMouseUp={() => busRef.current?.write('Q1.2', false)} className="px-4 py-2 bg-sky-600 rounded">Reset</button>
          <button onClick={() => busRef.current?.forceTag('Q1.0', false)} className="px-4 py-2 bg-amber-600 rounded">Drop Enable Fault</button>
          <button onClick={() => { busRef.current?.releaseForce('Q1.0'); busRef.current?.write('Q1.0', true); }} className="px-4 py-2 bg-slate-700 rounded">Restore Enable</button>
        </div>
      </div>
    </div>
  );
}

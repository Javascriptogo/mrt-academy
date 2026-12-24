'use client';
import React, { useEffect, useRef, useState } from 'react';
import { VirtualIoBus, type IoBusSnapshot } from '@mrt/io-bus';
import { SiemensPlcEngine, type LadderNetwork, type TonInstanceState } from '@mrt/plc-engine';

const INITIAL_TAGS = [
  { id: 'I0.0', name: 'PB_Start', type: 'DI' as const, value: false },
  { id: 'I0.1', name: 'PB_Stop', type: 'DI' as const, value: true },
  { id: 'M0.0', name: 'Motor_Run_Latch', type: 'FLAG' as const, value: false },
  { id: 'Q0.0', name: 'Conveyor_Motor', type: 'DO' as const, value: false },
  { id: 'Q0.1', name: 'Delay_Done_Light', type: 'DO' as const, value: false },
];

const LAB_PROGRAM: LadderNetwork[] = [
  { id: 'NW1', title: 'Start', branches: [[{ kind: 'NO', tagId: 'I0.0' }, { kind: 'NO', tagId: 'I0.1' }]], outputs: [{ kind: 'SET', tagId: 'M0.0' }] },
  { id: 'NW2', title: 'Stop', branches: [[{ kind: 'NC', tagId: 'I0.1' }]], outputs: [{ kind: 'RST', tagId: 'M0.0' }] },
  { id: 'NW3', title: 'Motor & TON', branches: [[{ kind: 'NO', tagId: 'M0.0' }]], outputs: [{ kind: 'OUT', tagId: 'Q0.0' }, { kind: 'TON', id: 'TON_Startup', ptMs: 3000, qTagId: 'Q0.1' }] },
];

export default function SiemensPlcLab() {
  const busRef = useRef<VirtualIoBus | null>(null);
  const plcRef = useRef<SiemensPlcEngine | null>(null);
  const [snapshot, setSnapshot] = useState<IoBusSnapshot | null>(null);
  const [timer, setTimer] = useState<TonInstanceState>({ in: false, q: false, etMs: 0, ptMs: 3000 });
  const [fault, setFault] = useState(false);

  useEffect(() => {
    const bus = new VirtualIoBus();
    bus.loadInitialTags(INITIAL_TAGS);
    const plc = new SiemensPlcEngine(bus);
    plc.loadProgram(LAB_PROGRAM);
    plc.start(20);
    busRef.current = bus;
    plcRef.current = plc;
    const id = setInterval(() => {
      setSnapshot(bus.snapshot());
      const t = plc.getTimerState('TON_Startup');
      if (t) setTimer(t);
    }, 50);
    return () => { clearInterval(id); plc.stop(); };
  }, []);

  const toggleFault = () => {
    if (!busRef.current) return;
    if (!fault) { busRef.current.forceTag('I0.1', false); setFault(true); }
    else { busRef.current.releaseForce('I0.1'); busRef.current.write('I0.1', true); setFault(false); }
  };

  const tags = snapshot ? Object.values(snapshot.tags) : [];
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="rounded border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
          <strong>EDUCATIONAL SIMULATION ONLY:</strong> PLC-SIE-101 Siemens S7-1200/1500 Lab
        </div>
        <div className="flex gap-4">
          <button onMouseDown={() => busRef.current?.write('I0.0', true)} onMouseUp={() => busRef.current?.write('I0.0', false)} className="flex-1 py-4 rounded bg-emerald-600 font-semibold">PB_Start (I0.0)</button>
          <button onMouseDown={() => busRef.current?.write('I0.1', false)} onMouseUp={() => busRef.current?.write('I0.1', true)} className="flex-1 py-4 rounded bg-rose-600 font-semibold">PB_Stop (I0.1 NC)</button>
          <button onClick={toggleFault} className="px-4 py-4 rounded bg-amber-600 text-xs font-semibold">{fault ? 'Clear Fault' : 'Break Stop Wire'}</button>
        </div>
        <div className="space-y-1 text-xs font-mono">
          <div>TON_Startup: {timer.etMs} ms / {timer.ptMs} ms (Q={String(timer.q)})</div>
          <div className="h-3 bg-slate-800 rounded overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, (timer.etMs / timer.ptMs) * 100)}%` }} />
          </div>
        </div>
        <table className="w-full text-sm text-left bg-slate-900 rounded overflow-hidden">
          <thead className="bg-slate-950 text-xs uppercase text-slate-400">
            <tr><th className="p-3">Address</th><th className="p-3">Name</th><th className="p-3">Value</th></tr>
          </thead>
          <tbody>
            {tags.map((t) => (
              <tr key={t.id} className="border-t border-slate-800">
                <td className="p-3 font-mono text-sky-300">{t.id}</td>
                <td className="p-3">{t.name}</td>
                <td className="p-3 font-mono">{String(t.value).toUpperCase()}{t.forced ? ' (FORCED)' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

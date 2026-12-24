'use client';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { DEFAULT_JOINT_LIMITS, DEFAULT_LINKS, RobotController, type JointIndex, type RobotState } from '@mrt/robot-engine';

const degToRad = (d: number) => (d * Math.PI) / 180;

export default function RobotJogLab() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef(new RobotController());
  const activeJogRef = useRef<{ index: JointIndex; dir: -1 | 1 } | null>(null);
  const [state, setState] = useState<RobotState>(() => controllerRef.current.getState());

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020617');
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.1, 20);
    camera.position.set(2.1, 1.7, 2.3);
    camera.lookAt(0, 0.75, 0);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);
    scene.add(new THREE.AmbientLight('#cbd5e1', 0.8));
    const light = new THREE.DirectionalLight('#fff', 1.4);
    light.position.set(4, 6, 3);
    scene.add(light);
    scene.add(new THREE.GridHelper(4, 16, '#334155', '#1e293b'));

    const arm = new THREE.MeshStandardMaterial({ color: '#f97316' });
    const j1 = new THREE.Group(); j1.position.y = 0.12; scene.add(j1);
    const j2 = new THREE.Group(); j2.position.y = DEFAULT_LINKS.baseHeight - 0.12; j1.add(j2);
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.13, DEFAULT_LINKS.upperArmLength, 0.13), arm); m2.position.y = DEFAULT_LINKS.upperArmLength / 2; j2.add(m2);
    const j3 = new THREE.Group(); j3.position.y = DEFAULT_LINKS.upperArmLength; j2.add(j3);
    const m3 = new THREE.Mesh(new THREE.BoxGeometry(0.1, DEFAULT_LINKS.forearmLength, 0.1), arm); m3.position.y = DEFAULT_LINKS.forearmLength / 2; j3.add(m3);
    const j4 = new THREE.Group(); j4.position.y = DEFAULT_LINKS.forearmLength; j3.add(j4);
    const j5 = new THREE.Group(); j4.add(j5);
    const j6 = new THREE.Group(); j6.position.y = DEFAULT_LINKS.wristLength; j6.add(new THREE.AxesHelper(0.18)); j5.add(j6);

    let last = performance.now();
    let raf = 0;
    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (activeJogRef.current) setState(controllerRef.current.jogJoint(activeJogRef.current.index, activeJogRef.current.dir, dt));
      const { jointsDeg } = controllerRef.current.getState();
      j1.rotation.y = degToRad(jointsDeg[0]);
      j2.rotation.z = degToRad(-jointsDeg[1]);
      j3.rotation.z = degToRad(-jointsDeg[2]);
      j4.rotation.y = degToRad(jointsDeg[3]);
      j5.rotation.z = degToRad(-jointsDeg[4]);
      j6.rotation.y = degToRad(jointsDeg[5]);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(raf); renderer.dispose(); el.removeChild(renderer.domElement); };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div ref={mountRef} className="lg:col-span-2 h-[480px] rounded-xl overflow-hidden border border-slate-800" />
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <h2 className="text-sm font-semibold">MrT Virtual Teach Pendant (ROB-GEN-001)</h2>
          <div className="text-xs font-mono text-sky-300">TCP: X {state.tcp.x} Y {state.tcp.y} Z {state.tcp.z}</div>
          {DEFAULT_JOINT_LIMITS.map((j, idx) => (
            <div key={j.name} className="flex items-center justify-between bg-slate-950 p-2 rounded">
              <span className="text-xs font-mono">{j.name}: {state.jointsDeg[idx].toFixed(1)}°</span>
              <div className="flex gap-2">
                <button onMouseDown={() => activeJogRef.current = { index: idx as JointIndex, dir: -1 }} onMouseUp={() => activeJogRef.current = null} className="px-3 py-1 bg-slate-800 rounded">-</button>
                <button onMouseDown={() => activeJogRef.current = { index: idx as JointIndex, dir: 1 }} onMouseUp={() => activeJogRef.current = null} className="px-3 py-1 bg-slate-800 rounded">+</button>
              </div>
            </div>
          ))}
          <button onClick={() => setState(controllerRef.current.moveHome())} className="w-full py-2 bg-sky-600 rounded text-xs font-semibold">HOME</button>
        </div>
      </div>
    </div>
  );
}

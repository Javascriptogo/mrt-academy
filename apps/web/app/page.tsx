import Link from 'next/link';

const LIVE_LABS = [
  {
    lessonId: 'PLC-SIE-101',
    title: 'Siemens S7-1200/1500 Start/Stop Latch & TON',
    description:
      'Practice NO/NC contacts, Set/Reset latching, a 3.0s TON startup delay timer, live tag monitoring, and broken stop-wire fault injection.',
    tags: ['Siemens LAD', 'TON Timer', 'Fault Injection'],
    href: '/lab/PLC-SIE-101',
  },
  {
    lessonId: 'ROB-GEN-001',
    title: '6-Axis Robot Joint Jogging & TCP Readout',
    description:
      'Three.js 3D articulated robot simulator featuring an original virtual teach pendant (J1–J6), speed override, soft limits, and live forward kinematics.',
    tags: ['Three.js 3D', 'Virtual Pendant', 'Forward Kinematics'],
    href: '/lab/ROB-GEN-001',
  },
  {
    lessonId: 'FAC-GEN-001',
    title: 'Combined PLC-to-Robot Automated Cell',
    description:
      'Integrated workcell connecting SiemensPlcEngine and RobotController over the shared VirtualIoBus 4-signal handshake with enable-drop fault recovery.',
    tags: ['Virtual I/O Bus', '4-Signal Handshake', 'Troubleshooting'],
    href: '/lab/FAC-GEN-001',
  },
];

const ECOSYSTEM_PRODUCTS = [
  { name: 'MrT Publishing', purpose: 'Technical books, workbooks, and QR-linked browser laboratories.', status: 'In Progress' },
  { name: 'MrT Learning', purpose: 'Video lessons, structured learning paths, and reference library.', status: 'In Progress' },
  { name: 'MrT PLC Simulator', purpose: 'Siemens S7-1200/1500, Allen-Bradley, and Beckhoff TwinCAT 3 training.', status: 'Prototype Live' },
  { name: 'MrT Robot Simulator', purpose: 'KUKA, FANUC, and ABB educational programming and jogging.', status: 'Prototype Live' },
  { name: 'MrT Virtual Factory', purpose: 'Integrated 6-station virtual manufacturing line and capstone projects.', status: 'Prototype Live' },
  { name: 'MrT Intelligence', purpose: 'Python, Fearless Statistics, machine learning, and OEE analytics.', status: 'Planned (Q2)' },
  { name: 'MrT Troubleshooting', purpose: 'Equipment fault-injection scenarios and root-cause diagnostics.', status: 'Prototype Live' },
  { name: 'MrT Certification', purpose: 'Practical assessments, rubrics, and academy completion certificates.', status: 'Planned (Q4)' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <div className="border-b border-amber-500/30 bg-amber-500/10 px-6 py-2 text-center text-xs text-amber-200">
        <strong>EDUCATIONAL SIMULATION ONLY:</strong> Independent vendor-neutral training platform.
        Not a safety-rated controller and not for live equipment control or validation.
      </div>
      <main className="max-w-6xl mx-auto px-6 py-14 space-y-16">
        <section className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-sky-300">
            BUILD. PROGRAM. SOLVE.
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
            MrT Industrial Automation Academy
          </h1>
          <p className="text-lg text-slate-400">
            Connect technical books, browser-based PLC and 6-axis robot simulators, and fault-diagnosis scenarios using one unified lesson architecture.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/lab/PLC-SIE-101" className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold">
              Launch Siemens PLC Lab
            </Link>
            <Link href="/lab/FAC-GEN-001" className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm font-semibold">
              Open Automated Cell
            </Link>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold border-b border-slate-800 pb-3">Live Interactive Labs</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LIVE_LABS.map((lab) => (
              <Link key={lab.lessonId} href={lab.href} className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 hover:border-sky-500/60 transition space-y-3">
                <div className="text-xs font-mono font-semibold text-sky-400">{lab.lessonId}</div>
                <h3 className="text-lg font-semibold text-white">{lab.title}</h3>
                <p className="text-sm text-slate-400">{lab.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold border-b border-slate-800 pb-3">The 8-Product MrT Ecosystem</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ECOSYSTEM_PRODUCTS.map((p) => (
              <div key={p.name} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
                <h3 className="font-semibold text-white">{p.name}</h3>
                <p className="text-xs text-slate-400">{p.purpose}</p>
                <span className="inline-block px-2 py-0.5 rounded text-[11px] font-mono bg-slate-950 border border-slate-800 text-slate-300">
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

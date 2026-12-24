import Link from 'next/link';
import SiemensPlcLab from '../../../components/SiemensPlcLab';
import RobotJogLab from '../../../components/RobotJogLab';
import AutomatedCellLab from '../../../components/AutomatedCellLab';

const LAB_REGISTRY: Record<string, () => React.JSX.Element> = {
  'PLC-SIE-101': () => <SiemensPlcLab />,
  'ROB-GEN-001': () => <RobotJogLab />,
  'FAC-GEN-001': () => <AutomatedCellLab />,
};

export default async function LabPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const renderLab = LAB_REGISTRY[lessonId.toUpperCase()];

  if (!renderLab) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
        <div className="max-w-xl mx-auto rounded-xl border border-slate-800 bg-slate-900 p-8 space-y-4">
          <h1 className="text-xl font-semibold">Lab Not Found: {lessonId.toUpperCase()}</h1>
          <Link href="/" className="text-sm text-sky-400 hover:underline">← Back to plctech.pro</Link>
        </div>
      </main>
    );
  }
  return renderLab();
}

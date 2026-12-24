import Link from 'next/link';
import SiemensPlcLab from '../../../components/SiemensPlcLab';
import RobotJogLab from '../../../components/RobotJogLab';
import AutomatedCellLab from '../../../components/AutomatedCellLab';

export const metadata: Metadata = {
  title: 'MrT Industrial Automation Academy | plctech.pro',
  description: 'Vendor-independent PLC, robotics, and virtual factory training.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}

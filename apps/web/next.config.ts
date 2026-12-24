import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@mrt/io-bus', '@mrt/plc-engine', '@mrt/robot-engine'],
};

export default nextConfig;

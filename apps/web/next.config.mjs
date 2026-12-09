/** Static export for Firebase Hosting (docs/design-docs/deployment.md). No server runtime. */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['@concourse/ui', '@concourse/contracts'],
  reactStrictMode: true,
};
export default nextConfig;

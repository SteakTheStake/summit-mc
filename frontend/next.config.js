/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/prism/index.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
  images: {
    remotePatterns: [
      {
        hostname: "*.patreonusercontent.com",
      },
      {
        hostname: "localhost",
      },
      {
        hostname: "*.summitmc.xyz",
      },
    ],
  },
};

module.exports = nextConfig;

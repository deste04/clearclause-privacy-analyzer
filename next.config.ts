import type { NextConfig } from "next";

const MODEL = ["./public/model/**", "./node_modules/@tensorflow/tfjs-backend-wasm/dist/*.wasm"];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The WASM backend loads its binary from its own folder, and the model is read from disk at run time.
  serverExternalPackages: ["@tensorflow/tfjs", "@tensorflow/tfjs-backend-wasm"],
  outputFileTracingIncludes: {
    "/api/analyze": MODEL,
    "/api/score/*": MODEL,
    "/og/*": MODEL,
  },
};

export default nextConfig;

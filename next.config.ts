import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The WASM backend loads its binary from its own folder, and the model is read from disk at run time.
  serverExternalPackages: ["@tensorflow/tfjs", "@tensorflow/tfjs-backend-wasm"],
  outputFileTracingIncludes: { "/api/analyze": ["./public/model/**", "./node_modules/@tensorflow/tfjs-backend-wasm/dist/*.wasm"] },
};

export default nextConfig;

import { headers } from "./headers.mjs";
export default {
  poweredByHeader: false,
  devIndicators: false,
  experimental: { cpus: 2 },
  async headers() {
    return process.env.NODE_ENV === "production"
      ? [
          {
            source: "/:path*",
            headers: Object.entries(headers).map(([key, value]) => ({
              key,
              value,
            })),
          },
        ]
      : [];
  },
};

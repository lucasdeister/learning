import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: "/img/**",
        search: "",
      },
      {
        pathname: "/api/sharepoint/learning/file",
      },
    ],
  },
};

export default nextConfig;

import type { NextConfig } from "next";

function getWordPressImagesHostname() {
  if (process.env.WORDPRESS_IMAGES_HOSTNAME) return process.env.WORDPRESS_IMAGES_HOSTNAME;

  try {
    const apiUrl = process.env.WORDPRESS_API_URL || "https://filamentohub.ar/noticias/wp-json/wp/v2";
    return new URL(apiUrl).hostname;
  } catch {
    return "filamentohub.ar";
  }
}

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: getWordPressImagesHostname(),
        pathname: "/**/wp-content/uploads/**"
      }
    ]
  }
};

export default nextConfig;

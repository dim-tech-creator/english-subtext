import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sous-entendu",
    short_name: "Sous-entendu",
    description: "Le shot du jour pour lire ce que l'anglais veut vraiment dire.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f1e7",
    theme_color: "#1c1915",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

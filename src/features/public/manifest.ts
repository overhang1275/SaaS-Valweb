import type { MetadataRoute } from "next";

export function publicValidationManifest(token: string, title: string, brandName = "Verifolia", primaryColor = "#183d38"): MetadataRoute.Manifest {
  const path = `/v/${token}`;
  return {
    id: path, name: `${Array.from(title).slice(0, 80).join("")} · ${brandName}`, short_name: Array.from(title).slice(0, 12).join("") || brandName.slice(0, 12),
    description: "Consulta documentos con el código que te compartieron. Necesitas conexión a internet.",
    lang: "es-MX", start_url: path, scope: path, display: "standalone", background_color: "#edf3ee", theme_color: primaryColor,
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

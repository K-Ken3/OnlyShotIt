import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "O N 1 Y Creatives",
    short_name: "O N 1 Y",
    description: "Cinematic video production, cinematography and creative direction from Kigali, Rwanda.",
    start_url: "/",
    display: "standalone",
    background_color: "#070707",
    theme_color: "#070707",
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Roomie — Better living, together",
    short_name: "Roomie",
    description: "Fair household tasks, good habits and transparent shared expenses.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7fa",
    theme_color: "#7659e8",
    orientation: "portrait"
  };
}
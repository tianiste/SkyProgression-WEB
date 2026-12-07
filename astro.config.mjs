import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://skyprogression.dev",
  output: "static",
  // Cloudflare Pages serves each page as a folder and redirects to the trailing-slash URL.
  trailingSlash: "always",
  // Islands are Preact, except the armor page's shadcn/ui island (src/components/gear-ui), which is React.
  integrations: [
    preact({ exclude: ["**/gear-ui/**"] }),
    react({ include: ["**/gear-ui/**"] }),
    // sitemap-index.xml, declared in public/robots.txt. Player shells are per-player, noindex and reached by rewrite.
    sitemap({ filter: (page) => !/\/(player-page|schema)\/|\/404\/?$/.test(new URL(page).pathname) }),
  ],
  build: { inlineStylesheets: "always" },
  // Keep source whitespace: compression drops the space between text and a following link on a new line.
  compressHTML: false,
  // The 3D player model is imported on demand; prebundle it so the dev server serves it on the first request.
  // react-dom/client is CommonJS: without prebundling, the Gear island fails to hydrate in dev ("no export createRoot").
  // The React renderer asks for it, but this list replaces the renderer's, so it is named here too.
  vite: { plugins: [tailwindcss()], optimizeDeps: { include: ["skinview3d", "react-dom/client"] } },
});

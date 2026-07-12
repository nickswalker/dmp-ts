import {defineConfig} from "vite";

// Phase 0: minimal Vite config. `app/` is the project root; `app/public/`
// (css) is served as static assets, `app/index.html` is the single entry
// Vite drives.
export default defineConfig({
    server: {
        port: 5173,
    },
    build: {
        outDir: "dist",
    },
});

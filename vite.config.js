import { defineConfig } from "vite";
import glsl from "vite-plugin-glsl";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: 'localhost',
    port: 5173,
    hmr: { host: 'localhost' }
  },
  build: {
    outDir: "dist",  // default build output folder
    sourcemap: true  // debugging ke liye
  },
  plugins: [glsl()] // GLSL/frag/vert file import support
});



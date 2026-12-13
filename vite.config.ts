import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The Research & Design section imports the Markdown files in /research and
// /documentation with `?raw`, so the in-app documentation and the GitHub
// documentation are always the same source.
export default defineConfig({
  // Relative base so the build works on GitHub Pages under /civic-control/.
  base: './',
  plugins: [react(), tailwindcss()],
  server: { fs: { allow: ['..'] } },
});

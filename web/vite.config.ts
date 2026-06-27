import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: {
      "/api": {
        target: "http://backend:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  optimizeDeps: {
    // Pre-bundle Three.js dependencies for faster dev startup
    include: [
      "three",
      "@react-three/fiber",
      "@react-three/drei",
      "gsap",
      "@gsap/react",
      "lenis",
    ],
    exclude: [],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react":  ["react", "react-dom", "react-router-dom"],
          "vendor-query":  ["@tanstack/react-query"],
          "vendor-motion": ["framer-motion"],
          "three-bundle":  ["three", "@react-three/fiber", "@react-three/drei"],
          "gsap-bundle":   ["gsap", "@gsap/react", "lenis"],
        },
      },
    },
  },
});

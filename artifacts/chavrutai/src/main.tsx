import { createRoot } from "react-dom/client";
import App from "./App";
import { startAnalytics } from "./lib/analytics";
import { offerChunkRefresh } from "./lib/chunk-recovery";
import "./index.css";

window.addEventListener("vite:preloadError", offerChunkRefresh);

createRoot(document.getElementById("root")!).render(<App />);
startAnalytics();

// Register service worker only in production
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

window.onerror = (msg, src, line, col, err) => {
  document.body.innerHTML = `<pre style="color:#ff6b00;background:#09090b;padding:16px;white-space:pre-wrap;font-size:13px;">ERROR: ${msg}\n${src}:${line}:${col}\n${err?.stack || ""}</pre>`;
};

window.onunhandledrejection = (ev) => {
  document.body.innerHTML = `<pre style="color:#ff6b00;background:#09090b;padding:16px;white-space:pre-wrap;font-size:13px;">PROMISE ERROR: ${ev.reason?.stack || ev.reason}</pre>`;
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

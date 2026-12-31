import "./index.css";
import { bind, setTheme } from "@anaarsonist/ruido";
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { acrylic } from "./utils/sound/acrylic";

setTheme(acrylic);
bind();

const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}

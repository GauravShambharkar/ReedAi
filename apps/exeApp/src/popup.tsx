import "./index.css";
import React from "react";
import { createRoot } from "react-dom/client";
import { PopupWindow } from "./features/player/components/popupWindow/PopupWindow";

const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(<PopupWindow />);
}

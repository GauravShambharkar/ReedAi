import "./index.css";
import { setTheme } from "@anaarsonist/ruido";
import React from "react";
import { createRoot } from "react-dom/client";
import { TranslationPopup } from "./features/translation/components/translationPopup/TranslationPopup";
import { acrylic } from "./utils/sound/acrylic";

setTheme(acrylic);

const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(<TranslationPopup />);
}

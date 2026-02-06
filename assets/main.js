// assets/main.js (entry)
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

const el = document.getElementById("app");
if (!el) throw new Error('React mount point "#app" not found');

createRoot(el).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
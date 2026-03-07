import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import './index.css'
import App from "./App.jsx";
import LiveVideo from "./LiveVideo.jsx";

const root = document.getElementById("root");

ReactDOM.createRoot(root).render(
  <BrowserRouter>
    <Routes>
      <Route index element={<App />} />

      <Route path="live" element={<LiveVideo />} />
    </Routes>
  </BrowserRouter>,
);


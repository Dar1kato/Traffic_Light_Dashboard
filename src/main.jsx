import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import './styles/main.css'
import App from "./pages/App.jsx";
import LiveVideo from "./pages/LiveVideo.jsx";

const root = document.getElementById("root");

ReactDOM.createRoot(root).render(
  <BrowserRouter>
    <Routes>
      <Route index element={<App />} />
      <Route path="live" element={<LiveVideo />} />
    </Routes>
  </BrowserRouter>,
);


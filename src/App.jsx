import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./styles.css";

import Home from "./pages/Home.jsx";
import Builder from "./pages/Builder.jsx";
import Menu from "./pages/Menu.jsx";
import ItemDetail from "./pages/ItemDetail.jsx";
import Checkout from "./pages/Checkout.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/builder" element={<Builder />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/menu/item/:id" element={<ItemDetail />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

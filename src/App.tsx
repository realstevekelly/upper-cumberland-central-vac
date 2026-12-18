import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import LandingPage from "./components/LandingPage";
import CityLandingPage from "./components/CityLandingPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          {/* Dedicated Local SEO Sub-Pages (add more cities here & in src/data/content.ts) */}
          <Route
            path="/cookeville"
            element={<CityLandingPage citySlug="cookeville" />}
          />
          <Route
            path="/crossville"
            element={<CityLandingPage citySlug="crossville" />}
          />
          <Route
            path="/sparta"
            element={<CityLandingPage citySlug="sparta" />}
          />
          {/* Clean fallback so legacy routes never dead-end on a 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

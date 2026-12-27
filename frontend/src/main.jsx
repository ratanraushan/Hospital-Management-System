
import React from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import "./index.css";

// MEDCARE API configuration
const MEDCARE_API_ORIGIN = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/$/, "")
  : import.meta.env.DEV
    ? "http://localhost:8080"
    : "https://hospital-management-system-production-e9d93f53.up.railway.app";

// Keep the original browser fetch function
const originalFetch = window.fetch.bind(window);

// Automatically attach JWT to MEDCARE backend requests
window.fetch = (input, init = {}) => {
  const requestUrl =
    typeof input === "string" || input instanceof URL
      ? input.toString()
      : input.url;

  let isMedcareRequest = false;

  try {
    const url = new URL(requestUrl, window.location.href);
    isMedcareRequest = url.origin === MEDCARE_API_ORIGIN;
  } catch (error) {
    console.error("Invalid API request URL:", error);
  }

  // Do not modify requests to other services
  if (!isMedcareRequest) {
    return originalFetch(input, init);
  }

  const token = localStorage.getItem("token");

  const headers = new Headers(
    input instanceof Request ? input.headers : undefined
  );

  // Include headers supplied by the component
  new Headers(init.headers || {}).forEach((value, key) => {
    headers.set(key, value);
  });

  // Attach JWT only when available and not already provided
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return originalFetch(input, {
    ...init,
    headers
  });
};

// Start MEDCARE application
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

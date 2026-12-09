import React from "react";

export default function Toast({ message = "" }) {
  return (
    <div id="toast" className={`toast ${message ? "show" : ""}`}>
      <span className="material-symbols-outlined">check_circle</span>
      <span id="toast-text">{message}</span>
    </div>
  );
}

import React from "react";

export default function BottomNav({ active, onNavigate }) {
  const items = [
    { id: "home", label: "Início", icon: "home" },
    { id: "racha", label: "Racha", icon: "groups" },
  ];

  return (
    <nav id="nav" className="bottom-nav">
      <div className="wrap bottom-nav-inner">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${active === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="label-md">{item.label}</span>
          </button>
        ))}
        <button type="button" className="nav-center" onClick={() => onNavigate("quadra")}>
          <span className="nav-center-btn">
            <span className="material-symbols-outlined">add</span>
          </span>
          <span className="nav-center-label">Reservar</span>
        </button>
      </div>
    </nav>
  );
}

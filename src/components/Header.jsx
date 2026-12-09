import React from "react";

export default function Header({ variant = "tab", title = "", onBack }) {
  if (variant === "stack") {
    return (
      <header id="header-stack" className="header">
        <div className="wrap header-inner">
          <div className="header-left">
            <button className="icon-btn" type="button" aria-label="Voltar" onClick={onBack}>
              <span className="material-symbols-outlined icon-24">arrow_back</span>
            </button>
            <img src="/images/logo-placeholder.svg" alt="Logo" className="logo-small" />
            <h1 className="headline-sm truncate">{title}</h1>
          </div>
          <img src="/images/avatar-placeholder.jpg" alt="Perfil" className="avatar" />
        </div>
      </header>
    );
  }

  return (
    <header id="header-tab" className="header">
      <div className="wrap header-inner">
        <div className="header-left">
          <img src="/images/logo-placeholder.svg" alt="Logo" className="logo" />
          <button className="location-btn" type="button">
            <div className="col">
              <span className="label-sm text-outline upper">Localização</span>
              <div className="row">
                <span className="semibold truncate location-city">São Paulo, SP</span>
                <span className="material-symbols-outlined icon-18 text-muted">expand_more</span>
              </div>
            </div>
          </button>
        </div>
        <div className="row gap-4">
          <button className="icon-btn" type="button" aria-label="Notificações">
            <span className="material-symbols-outlined icon-24">notifications</span>
            <span className="notif-badge">3</span>
          </button>
          <img src="/images/avatar-placeholder.jpg" alt="Perfil" className="avatar" />
        </div>
      </div>
    </header>
  );
}

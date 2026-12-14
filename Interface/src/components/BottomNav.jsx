import { useLocation, useNavigate } from "react-router-dom";
import { ehDono } from "../services/authService";

export default function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const itens = [
    { caminho: "/", texto: "Início", icone: "home" },
    { caminho: "/racha", texto: "Racha", icone: "groups" },
    { caminho: "/reservas", texto: "Reservas", icone: "event_available" },
  ];

  // Só o dono de quadra vê a opção de gerenciar
  if (ehDono()) {
    itens.push({ caminho: "/gerenciar", texto: "Gerenciar", icone: "storefront" });
  }

  function estaAtivo(caminho) {
    if (caminho === "/") return pathname === "/";
    return pathname.startsWith(caminho);
  }

  return (
    <nav className="bottom-nav">
      <div className="wrap bottom-nav-inner">
        {itens.map((item) => (
          <button
            key={item.caminho}
            type="button"
            className={estaAtivo(item.caminho) ? "nav-item active" : "nav-item"}
            onClick={() => navigate(item.caminho)}
          >
            <span className="material-symbols-outlined icon-24">{item.icone}</span>
            <span className="label-md">{item.texto}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

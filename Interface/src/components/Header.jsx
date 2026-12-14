import { useNavigate } from "react-router-dom";
import { nomeDoUsuario, sair } from "../services/authService";

// variant "tab"   = cabeçalho das telas principais
// variant "stack" = cabeçalho das telas internas (com botão voltar)
export default function Header({ variant = "tab", title = "" }) {
  const navigate = useNavigate();
  const primeiroNome = nomeDoUsuario().split(" ")[0];

  function sairDaConta() {
    sair();
    navigate("/login");
  }

  return (
    <header className="header">
      <div className="wrap header-inner">
        <div className="header-left">
          {variant === "stack" && (
            <button className="icon-btn" type="button" aria-label="Voltar" onClick={() => navigate(-1)}>
              <span className="material-symbols-outlined icon-24">arrow_back</span>
            </button>
          )}
          <span className="logo-text">QuadraFácil</span>
          {variant === "stack" && <h1 className="headline-sm truncate">{title}</h1>}
        </div>

        <div className="row gap-8">
          <span className="semibold">Olá, {primeiroNome}</span>
          <button className="icon-btn" type="button" aria-label="Sair" onClick={sairDaConta}>
            <span className="material-symbols-outlined icon-24">logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

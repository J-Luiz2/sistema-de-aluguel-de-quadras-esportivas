import { useNavigate } from "react-router-dom";
import { formatarPreco } from "../utils/formatar";

// Cartão de uma quadra na lista da página inicial
export default function CardQuadra({ quadra }) {
  const navigate = useNavigate();

  return (
    <div className="court-card">
      <div className="court-cover">
        <span className="material-symbols-outlined">sports_soccer</span>
        <span className="court-tag label-sm bg-b">{quadra.modalidade}</span>
      </div>

      <div className="court-body">
        <div className="row between">
          <div>
            <h3 className="headline-sm">{quadra.nome}</h3>
            <p className="body-sm text-outline">
              {quadra.estabelecimento_nome} • {quadra.estabelecimento_endereco}
            </p>
          </div>
          <div className="court-price">
            <small>a partir de</small>
            <strong className="headline-md">{formatarPreco(quadra.preco_base)}</strong>
          </div>
        </div>

        {quadra.descricao && <p className="body-sm text-muted">{quadra.descricao}</p>}

        <div className="row between">
          <span className="feature">
            <span className="material-symbols-outlined">groups</span>
            Até {quadra.capacidade} jogadores
          </span>
          <button className="btn-dark label-md" type="button" onClick={() => navigate(`/quadras/${quadra.id}`)}>
            Ver Horários
          </button>
        </div>
      </div>
    </div>
  );
}

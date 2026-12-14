import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { pegarErro } from "../services/api";
import { buscar, listarHorarios } from "../services/quadraService";
import { formatarDiaMes, formatarHora, formatarPreco, jaPassou, nomeDoDia } from "../utils/formatar";

export default function CourtDetails() {
  const { id } = useParams(); // pega o :id da URL
  const navigate = useNavigate();

  const [quadra, setQuadra] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [dia, setDia] = useState("");
  const [horarioEscolhido, setHorarioEscolhido] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const dadosQuadra = await buscar(id);
        const dadosHorarios = await listarHorarios(id);
        setQuadra(dadosQuadra);
        setHorarios(dadosHorarios);
        if (dadosHorarios.length > 0) {
          setDia(dadosHorarios[0].data);
        }
      } catch (e) {
        setErro(pegarErro(e));
      }
    }
    carregar();
  }, [id]);

  if (erro) return <p className="msg-erro page">{erro}</p>;
  if (!quadra) return <p className="vazio page">Carregando...</p>;

  // Lista de dias sem repetir (ex.: ["2026-12-14", "2026-12-15"])
  const dias = [...new Set(horarios.map((h) => h.data))];
  const horariosDoDia = horarios.filter((h) => h.data === dia);

  function escolherDia(novoDia) {
    setDia(novoDia);
    setHorarioEscolhido(null);
  }

  return (
    <div className="page details">
      <div className="court-cover big">
        <span className="material-symbols-outlined">sports_soccer</span>
        <span className="court-tag label-sm bg-b">{quadra.modalidade}</span>
      </div>

      <h2 className="headline-lg">{quadra.nome}</h2>
      <p className="body-sm text-outline">
        {quadra.estabelecimento_nome} • {quadra.estabelecimento_endereco}
      </p>
      {quadra.descricao && <p className="text-muted">{quadra.descricao}</p>}

      <div className="chips">
        <span className="chip label-sm">
          <span className="material-symbols-outlined">groups</span>
          Até {quadra.capacidade} jogadores
        </span>
        <span className="chip label-sm">
          <span className="material-symbols-outlined">payments</span>
          A partir de {formatarPreco(quadra.preco_base)}/h
        </span>
      </div>

      <h3 className="headline-sm">Horários Disponíveis</h3>

      {dias.length === 0 && <p className="vazio">Essa quadra ainda não tem horários cadastrados.</p>}

      <div className="days no-scrollbar">
        {dias.map((d) => (
          <button
            key={d}
            type="button"
            className={d === dia ? "day-btn active" : "day-btn"}
            onClick={() => escolherDia(d)}
          >
            <span className="day-name label-sm">{nomeDoDia(d)}</span>
            <span className="day-num headline-sm">{formatarDiaMes(d)}</span>
          </button>
        ))}
      </div>

      <div className="slots">
        {horariosDoDia.map((h) => {
          const livre = h.status === "disponivel" && !jaPassou(h);
          const texto = `${formatarHora(h.hora_inicio)} - ${formatarHora(h.hora_fim)}`;

          if (!livre) {
            return (
              <div key={h.id} className="slot disabled">
                <span className="slot-time headline-sm">{texto}</span>
                <small className="label-sm">{h.status === "disponivel" ? "Encerrado" : "Indisponível"}</small>
              </div>
            );
          }

          const selecionado = horarioEscolhido && horarioEscolhido.id === h.id;
          return (
            <button
              key={h.id}
              type="button"
              className={selecionado ? "slot selected" : "slot"}
              onClick={() => setHorarioEscolhido(h)}
            >
              <span className="headline-sm">{texto}</span>
              <span className="slot-price headline-sm">{formatarPreco(h.valor)}</span>
            </button>
          );
        })}
      </div>

      <div className="bottom-bar">
        <div className="bottom-bar-inner">
          <div className="col">
            <span className="label-sm text-outline">
              {horarioEscolhido
                ? `${formatarDiaMes(horarioEscolhido.data)} • ${formatarHora(horarioEscolhido.hora_inicio)}`
                : "Escolha um horário"}
            </span>
            <span className="headline-md text-primary">
              {horarioEscolhido ? formatarPreco(horarioEscolhido.valor) : "—"}
            </span>
          </div>
          <button
            className="btn-green"
            type="button"
            disabled={!horarioEscolhido}
            onClick={() => navigate(`/confirmar/${horarioEscolhido.id}`)}
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}

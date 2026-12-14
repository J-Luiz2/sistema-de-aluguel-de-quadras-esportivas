import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { pegarErro } from "../services/api";
import { buscarHorario } from "../services/quadraService";
import { criar } from "../services/reservaService";
import { formatarData, formatarHora, formatarPreco } from "../utils/formatar";

export default function ConfirmBooking() {
  const { horarioId } = useParams();
  const navigate = useNavigate();

  const [horario, setHorario] = useState(null);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [confirmado, setConfirmado] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        setHorario(await buscarHorario(horarioId));
      } catch (e) {
        setErro(pegarErro(e));
      }
    }
    carregar();
  }, [horarioId]);

  async function confirmar() {
    setErro("");
    setEnviando(true);
    try {
      await criar(horario.id);
      setConfirmado(true);
    } catch (e) {
      setErro(pegarErro(e));
    } finally {
      setEnviando(false);
    }
  }

  if (!horario) {
    return erro ? <p className="msg-erro page">{erro}</p> : <p className="vazio page">Carregando...</p>;
  }

  return (
    <div className="page confirm">
      <div className="box">
        <span className="label-sm upper text-green">Etapa Final</span>
        <h2 className="headline-sm">Confirmação da Reserva</h2>
      </div>

      <div className="box-white">
        <span className="small-pill label-sm">
          <span className="material-symbols-outlined">sports_soccer</span>
          {horario.modalidade}
        </span>
        <h3 className="headline-sm">{horario.quadra_nome}</h3>
        <p className="body-sm text-muted">{horario.estabelecimento_nome}</p>

        <div className="when-box">
          <div className="row gap-8">
            <div className="when-icon">
              <span className="material-symbols-outlined icon-18">calendar_today</span>
            </div>
            <div>
              <p className="label-md">{formatarData(horario.data)}</p>
              <p className="body-sm text-muted">
                {formatarHora(horario.hora_inicio)} às {formatarHora(horario.hora_fim)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="box-white">
        <h3 className="headline-sm">Resumo Financeiro</h3>
        <div className="summary-lines body-sm">
          <div className="summary-line">
            <span>Aluguel da quadra</span>
            <b>{formatarPreco(horario.valor)}</b>
          </div>
          <div className="summary-line">
            <span>Taxa de serviço</span>
            <b>R$ 0,00</b>
          </div>
          <div className="total-box">
            <span className="headline-sm">Total a pagar</span>
            <span className="total-value">{formatarPreco(horario.valor)}</span>
          </div>
        </div>
      </div>

      <div className="box row gap-8">
        <span className="material-symbols-outlined text-green">event_available</span>
        <p className="body-sm text-muted">Cancelamento gratuito até 2 horas antes do horário reservado.</p>
      </div>

      {erro && <p className="msg-erro">{erro}</p>}

      <div className="bottom-bar">
        <div className="bottom-bar-inner">
          {confirmado ? (
            <button className="btn-confirm done" type="button" onClick={() => navigate("/reservas")}>
              Reserva garantida! Ver minhas reservas
            </button>
          ) : (
            <button className="btn-confirm" type="button" onClick={confirmar} disabled={enviando}>
              {enviando ? "Processando..." : `Confirmar Reserva por ${formatarPreco(horario.valor)}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

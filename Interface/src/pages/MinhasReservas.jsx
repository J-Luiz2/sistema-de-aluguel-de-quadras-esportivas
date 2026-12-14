import { useEffect, useState } from "react";
import Toast from "../components/Toast";
import { pegarErro } from "../services/api";
import { cancelar, listarMinhas } from "../services/reservaService";
import { formatarData, formatarHora, formatarPreco } from "../utils/formatar";

export default function MinhasReservas() {
  const [reservas, setReservas] = useState([]);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    try {
      setReservas(await listarMinhas());
    } catch (e) {
      setErro(pegarErro(e));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function cancelarReserva(id) {
    if (!window.confirm("Deseja cancelar essa reserva?")) return;

    setErro("");
    try {
      await cancelar(id);
      setAviso("Reserva cancelada!");
      carregar(); // atualiza a lista
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  return (
    <div className="page">
      <h1 className="headline-lg">Minhas Reservas</h1>

      {erro && <p className="msg-erro">{erro}</p>}
      {carregando && <p className="vazio">Carregando...</p>}
      {!carregando && reservas.length === 0 && <p className="vazio">Você ainda não fez nenhuma reserva.</p>}

      <div className="lista">
        {reservas.map((r) => (
          <div key={r.id} className="item-card">
            <div className="row between">
              <h3 className="headline-sm">{r.quadra_nome}</h3>
              <span className={r.status === "confirmada" ? "badge badge-ok" : "badge badge-cancelada"}>
                {r.status}
              </span>
            </div>
            <p className="body-sm text-muted">{r.estabelecimento_nome}</p>
            <p className="semibold">
              {formatarData(r.data)} • {formatarHora(r.hora_inicio)} às {formatarHora(r.hora_fim)}
            </p>
            <div className="row between">
              <span className="headline-sm text-green">{formatarPreco(r.valor)}</span>
              {r.status === "confirmada" && (
                <button className="btn-perigo" type="button" onClick={() => cancelarReserva(r.id)}>
                  Cancelar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Toast mensagem={aviso} aoFechar={() => setAviso("")} />
    </div>
  );
}

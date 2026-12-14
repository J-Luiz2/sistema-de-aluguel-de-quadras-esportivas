import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Toast from "../components/Toast";
import { pegarErro } from "../services/api";
import {
  bloquearHorario,
  buscar,
  criarRegra,
  liberarHorario,
  listarHorarios,
  listarRegras,
} from "../services/quadraService";
import { diasDaSemana, formatarDiaMes, formatarHora, formatarPreco, nomeDoDia } from "../utils/formatar";

const formVazio = {
  dia_semana: 0,
  hora_inicio: "18:00",
  hora_fim: "23:00",
  duracao_minutos: 60,
  intervalo_minutos: 0,
  valor: "",
};

// Cria as regras de horário (que geram os horários dos próximos 30 dias)
// e permite bloquear/liberar horários.
export default function GerenciarHorarios() {
  const { quadraId } = useParams();

  const [quadra, setQuadra] = useState(null);
  const [regras, setRegras] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [form, setForm] = useState(formVazio);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  async function carregar() {
    try {
      setQuadra(await buscar(quadraId));
      setRegras(await listarRegras(quadraId));
      setHorarios(await listarHorarios(quadraId));
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  useEffect(() => {
    carregar();
  }, [quadraId]);

  function mudar(evento) {
    setForm({ ...form, [evento.target.name]: evento.target.value });
  }

  async function salvarRegra(evento) {
    evento.preventDefault();
    setErro("");
    try {
      const resposta = await criarRegra(quadraId, {
        ...form,
        dia_semana: Number(form.dia_semana),
        duracao_minutos: Number(form.duracao_minutos),
        intervalo_minutos: Number(form.intervalo_minutos),
        valor: Number(form.valor),
      });
      setAviso(resposta.message);
      carregar();
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  async function trocarBloqueio(horario) {
    setErro("");
    try {
      if (horario.status === "disponivel") {
        await bloquearHorario(horario.id);
      } else {
        await liberarHorario(horario.id);
      }
      carregar();
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  return (
    <div className="page">
      <h1 className="headline-lg">Horários</h1>
      {quadra && <p className="text-muted">{quadra.nome}</p>}

      <form className="form-card" onSubmit={salvarRegra}>
        <h2 className="headline-sm">Nova regra de horário</h2>
        <p className="body-sm text-muted">A regra gera os horários dos próximos 30 dias no dia da semana escolhido.</p>

        <label className="field">
          Dia da semana
          <select className="input" name="dia_semana" value={form.dia_semana} onChange={mudar}>
            {diasDaSemana.map((nome, i) => (
              <option key={nome} value={i}>{nome}</option>
            ))}
          </select>
        </label>
        <div className="row gap-8">
          <label className="field">
            Início
            <input className="input" type="time" name="hora_inicio" value={form.hora_inicio} onChange={mudar} required />
          </label>
          <label className="field">
            Fim
            <input className="input" type="time" name="hora_fim" value={form.hora_fim} onChange={mudar} required />
          </label>
        </div>
        <div className="row gap-8">
          <label className="field">
            Duração (min)
            <input className="input" type="number" min="15" name="duracao_minutos" value={form.duracao_minutos} onChange={mudar} required />
          </label>
          <label className="field">
            Intervalo (min)
            <input className="input" type="number" min="0" name="intervalo_minutos" value={form.intervalo_minutos} onChange={mudar} />
          </label>
        </div>
        <label className="field">
          Valor de cada horário (R$)
          <input className="input" type="number" min="0" step="0.01" name="valor" value={form.valor} onChange={mudar} required />
        </label>

        {erro && <p className="msg-erro">{erro}</p>}

        <button className="btn-green btn-full" type="submit">Criar regra e gerar horários</button>
      </form>

      <h2 className="headline-sm">Regras cadastradas</h2>
      {regras.length === 0 && <p className="vazio">Nenhuma regra ainda.</p>}
      <div className="lista">
        {regras.map((r) => (
          <div key={r.id} className="item-card">
            <p className="semibold">
              {diasDaSemana[r.dia_semana]} • {formatarHora(r.hora_inicio)} às {formatarHora(r.hora_fim)}
            </p>
            <p className="body-sm text-muted">
              {r.duracao_minutos} min por horário • {formatarPreco(r.valor)}
            </p>
          </div>
        ))}
      </div>

      <h2 className="headline-sm">Próximos horários</h2>
      {horarios.length === 0 && <p className="vazio">Nenhum horário gerado.</p>}
      <div className="lista">
        {horarios.map((h) => (
          <div key={h.id} className="item-card linha">
            <div>
              <p className="semibold">
                {nomeDoDia(h.data)} {formatarDiaMes(h.data)} • {formatarHora(h.hora_inicio)} às {formatarHora(h.hora_fim)}
              </p>
              <p className="body-sm text-muted">{formatarPreco(h.valor)}</p>
            </div>
            {h.status === "reservado" ? (
              <span className="badge badge-ok">reservado</span>
            ) : (
              <button className="btn-contorno" type="button" onClick={() => trocarBloqueio(h)}>
                {h.status === "disponivel" ? "Bloquear" : "Liberar"}
              </button>
            )}
          </div>
        ))}
      </div>

      <Toast mensagem={aviso} aoFechar={() => setAviso("")} />
    </div>
  );
}

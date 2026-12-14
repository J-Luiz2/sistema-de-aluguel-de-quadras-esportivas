import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Toast from "../components/Toast";
import { pegarErro } from "../services/api";
import { buscar as buscarEstabelecimento, listarQuadras } from "../services/estabelecimentoService";
import { criar, editar, excluir } from "../services/quadraService";
import { formatarPreco, modalidades } from "../utils/formatar";

const formVazio = { nome: "", modalidade: "Society", descricao: "", capacidade: 10, preco_base: "", status: "ativa" };

// CRUD de quadras de um estabelecimento
export default function GerenciarQuadras() {
  const { estabId } = useParams();
  const navigate = useNavigate();

  const [estabelecimento, setEstabelecimento] = useState(null);
  const [quadras, setQuadras] = useState([]);
  const [form, setForm] = useState(formVazio);
  const [editandoId, setEditandoId] = useState(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  async function carregar() {
    try {
      setEstabelecimento(await buscarEstabelecimento(estabId));
      setQuadras(await listarQuadras(estabId));
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  useEffect(() => {
    carregar();
  }, [estabId]);

  function mudar(evento) {
    setForm({ ...form, [evento.target.name]: evento.target.value });
  }

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");

    // Os campos de número chegam como texto, então convertemos antes de enviar
    const dados = {
      ...form,
      estabelecimento_id: Number(estabId),
      capacidade: Number(form.capacidade),
      preco_base: Number(form.preco_base),
    };

    try {
      if (editandoId === null) {
        await criar(dados);
        setAviso("Quadra criada!");
      } else {
        await editar(editandoId, dados);
        setAviso("Quadra atualizada!");
      }
      cancelarEdicao();
      carregar();
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  function iniciarEdicao(quadra) {
    setEditandoId(quadra.id);
    setForm({
      nome: quadra.nome,
      modalidade: quadra.modalidade,
      descricao: quadra.descricao || "",
      capacidade: quadra.capacidade,
      preco_base: quadra.preco_base,
      status: quadra.status,
    });
    window.scrollTo(0, 0);
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setForm(formVazio);
  }

  async function remover(id) {
    if (!window.confirm("Excluir essa quadra e seus horários?")) return;
    setErro("");
    try {
      await excluir(id);
      setAviso("Quadra excluída!");
      carregar();
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  return (
    <div className="page">
      <h1 className="headline-lg">Quadras</h1>
      {estabelecimento && <p className="text-muted">{estabelecimento.nome}</p>}

      <form className="form-card" onSubmit={salvar}>
        <h2 className="headline-sm">{editandoId === null ? "Nova quadra" : "Editar quadra"}</h2>

        <label className="field">
          Nome
          <input className="input" name="nome" value={form.nome} onChange={mudar} required />
        </label>
        <label className="field">
          Modalidade
          <select className="input" name="modalidade" value={form.modalidade} onChange={mudar}>
            {modalidades.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Descrição
          <input className="input" name="descricao" value={form.descricao} onChange={mudar} />
        </label>
        <label className="field">
          Capacidade (jogadores)
          <input className="input" type="number" min="1" name="capacidade" value={form.capacidade} onChange={mudar} required />
        </label>
        <label className="field">
          Preço base por hora (R$)
          <input className="input" type="number" min="0" step="0.01" name="preco_base" value={form.preco_base} onChange={mudar} required />
        </label>
        <label className="field">
          Status
          <select className="input" name="status" value={form.status} onChange={mudar}>
            <option value="ativa">Ativa</option>
            <option value="inativa">Inativa</option>
          </select>
        </label>

        {erro && <p className="msg-erro">{erro}</p>}

        <div className="row gap-8">
          <button className="btn-green" type="submit">
            {editandoId === null ? "Cadastrar" : "Salvar alterações"}
          </button>
          {editandoId !== null && (
            <button className="btn-contorno" type="button" onClick={cancelarEdicao}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {quadras.length === 0 && <p className="vazio">Nenhuma quadra cadastrada ainda.</p>}

      <div className="lista">
        {quadras.map((q) => (
          <div key={q.id} className="item-card">
            <div className="row between">
              <h3 className="headline-sm">{q.nome}</h3>
              <span className={q.status === "ativa" ? "badge badge-ok" : "badge badge-cancelada"}>{q.status}</span>
            </div>
            <p className="body-sm text-muted">
              {q.modalidade} • até {q.capacidade} jogadores • {formatarPreco(q.preco_base)}/h
            </p>

            <div className="acoes">
              <button className="btn-dark" type="button" onClick={() => navigate(`/gerenciar/quadra/${q.id}`)}>
                Horários
              </button>
              <button className="btn-contorno" type="button" onClick={() => iniciarEdicao(q)}>
                Editar
              </button>
              <button className="btn-perigo" type="button" onClick={() => remover(q.id)}>
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      <Toast mensagem={aviso} aoFechar={() => setAviso("")} />
    </div>
  );
}

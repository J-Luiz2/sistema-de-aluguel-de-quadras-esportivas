import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import { pegarErro } from "../services/api";
import { criar, editar, excluir, listarMeus } from "../services/estabelecimentoService";

const formVazio = { nome: "", descricao: "", endereco: "", telefone: "", status: "ativo" };

// CRUD de estabelecimentos (só para donos de quadra)
export default function Gerenciar() {
  const navigate = useNavigate();

  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(formVazio);
  const [editandoId, setEditandoId] = useState(null); // null = criando um novo
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  async function carregar() {
    try {
      setLista(await listarMeus());
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function mudar(evento) {
    setForm({ ...form, [evento.target.name]: evento.target.value });
  }

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");
    try {
      if (editandoId === null) {
        await criar(form);
        setAviso("Estabelecimento criado!");
      } else {
        await editar(editandoId, form);
        setAviso("Estabelecimento atualizado!");
      }
      cancelarEdicao();
      carregar();
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  function iniciarEdicao(estab) {
    setEditandoId(estab.id);
    setForm({
      nome: estab.nome,
      descricao: estab.descricao || "",
      endereco: estab.endereco,
      telefone: estab.telefone || "",
      status: estab.status,
    });
    window.scrollTo(0, 0);
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setForm(formVazio);
  }

  async function remover(id) {
    if (!window.confirm("Excluir esse estabelecimento e suas quadras?")) return;
    setErro("");
    try {
      await excluir(id);
      setAviso("Estabelecimento excluído!");
      carregar();
    } catch (e) {
      setErro(pegarErro(e));
    }
  }

  return (
    <div className="page">
      <h1 className="headline-lg">Meus Estabelecimentos</h1>

      <form className="form-card" onSubmit={salvar}>
        <h2 className="headline-sm">{editandoId === null ? "Novo estabelecimento" : "Editar estabelecimento"}</h2>

        <label className="field">
          Nome
          <input className="input" name="nome" value={form.nome} onChange={mudar} required />
        </label>
        <label className="field">
          Endereço
          <input className="input" name="endereco" value={form.endereco} onChange={mudar} required />
        </label>
        <label className="field">
          Telefone
          <input className="input" name="telefone" value={form.telefone} onChange={mudar} />
        </label>
        <label className="field">
          Descrição
          <input className="input" name="descricao" value={form.descricao} onChange={mudar} />
        </label>
        <label className="field">
          Status
          <select className="input" name="status" value={form.status} onChange={mudar}>
            <option value="ativo">Ativo</option>
            <option value="inativo">Inativo</option>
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

      {lista.length === 0 && <p className="vazio">Você ainda não cadastrou nenhum estabelecimento.</p>}

      <div className="lista">
        {lista.map((e) => (
          <div key={e.id} className="item-card">
            <div className="row between">
              <h3 className="headline-sm">{e.nome}</h3>
              <span className={e.status === "ativo" ? "badge badge-ok" : "badge badge-cancelada"}>{e.status}</span>
            </div>
            <p className="body-sm text-muted">{e.endereco}</p>
            {e.telefone && <p className="body-sm text-outline">{e.telefone}</p>}

            <div className="acoes">
              <button className="btn-dark" type="button" onClick={() => navigate(`/gerenciar/${e.id}`)}>
                Quadras
              </button>
              <button className="btn-contorno" type="button" onClick={() => iniciarEdicao(e)}>
                Editar
              </button>
              <button className="btn-perigo" type="button" onClick={() => remover(e.id)}>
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

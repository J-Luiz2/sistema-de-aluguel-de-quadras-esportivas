import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { pegarErro } from "../services/api";
import { cadastrar, entrar } from "../services/authService";

export default function Login() {
  const navigate = useNavigate();

  const [modo, setModo] = useState("entrar"); // "entrar" ou "cadastrar"
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: "",
    telefone: "",
    tipo_usuario: "cliente",
  });
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  // Atualiza o campo que o usuário digitou
  function mudar(evento) {
    setForm({ ...form, [evento.target.name]: evento.target.value });
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      if (modo === "cadastrar") {
        await cadastrar(form);
      }
      await entrar(form.email, form.senha);
      navigate("/");
    } catch (e) {
      setErro(pegarErro(e));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-page">
      <h1 className="login-logo">QuadraFácil</h1>
      <p className="text-muted">Encontre sua quadra. Organize sua partida.</p>

      <form className="form-card" onSubmit={enviar}>
        <h2 className="headline-md">{modo === "entrar" ? "Entrar" : "Criar conta"}</h2>

        {modo === "cadastrar" && (
          <>
            <label className="field">
              Nome
              <input className="input" name="nome" value={form.nome} onChange={mudar} required />
            </label>
            <label className="field">
              Telefone
              <input className="input" name="telefone" value={form.telefone} onChange={mudar} required />
            </label>
            <label className="field">
              Eu sou
              <select className="input" name="tipo_usuario" value={form.tipo_usuario} onChange={mudar}>
                <option value="cliente">Jogador (quero alugar quadras)</option>
                <option value="dono">Dono de quadra</option>
              </select>
            </label>
          </>
        )}

        <label className="field">
          E-mail
          <input className="input" type="email" name="email" value={form.email} onChange={mudar} required />
        </label>
        <label className="field">
          Senha
          <input className="input" type="password" name="senha" value={form.senha} onChange={mudar} required />
        </label>

        {erro && <p className="msg-erro">{erro}</p>}

        <button className="btn-green btn-full" type="submit" disabled={carregando}>
          {carregando ? "Aguarde..." : modo === "entrar" ? "Entrar" : "Cadastrar"}
        </button>

        <button
          className="link-btn"
          type="button"
          onClick={() => {
            setErro("");
            setModo(modo === "entrar" ? "cadastrar" : "entrar");
          }}
        >
          {modo === "entrar" ? "Não tem conta? Cadastre-se" : "Já tem conta? Entrar"}
        </button>
      </form>
    </div>
  );
}

import api from "./api";

export async function cadastrar(dados) {
  const resposta = await api.post("/usuarios", dados);
  return resposta.data;
}

// O login da API espera formato de formulário (username/password)
export async function entrar(email, senha) {
  const form = new URLSearchParams();
  form.append("username", email);
  form.append("password", senha);

  const resposta = await api.post("/login", form);
  localStorage.setItem("token", resposta.data.access_token);
  localStorage.setItem("tipo_usuario", resposta.data.tipo_usuario);
  localStorage.setItem("nome", resposta.data.nome);
  return resposta.data;
}

export function sair() {
  localStorage.clear();
}

export function estaLogado() {
  return localStorage.getItem("token") !== null;
}

export function ehDono() {
  return localStorage.getItem("tipo_usuario") === "dono";
}

export function nomeDoUsuario() {
  return localStorage.getItem("nome") || "";
}

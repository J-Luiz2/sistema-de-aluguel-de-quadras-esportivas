import api from "./api";

export async function listarMeus() {
  const resposta = await api.get("/estabelecimentos/meus");
  return resposta.data;
}

export async function buscar(id) {
  const resposta = await api.get(`/estabelecimentos/${id}`);
  return resposta.data;
}

export async function criar(dados) {
  const resposta = await api.post("/estabelecimentos", dados);
  return resposta.data;
}

export async function editar(id, dados) {
  const resposta = await api.put(`/estabelecimentos/${id}`, dados);
  return resposta.data;
}

export async function excluir(id) {
  await api.delete(`/estabelecimentos/${id}`);
}

export async function listarQuadras(id) {
  const resposta = await api.get(`/estabelecimentos/${id}/quadras`);
  return resposta.data;
}

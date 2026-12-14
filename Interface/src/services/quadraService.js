import api from "./api";

// ----- Quadras -----
export async function listar(modalidade = "") {
  const resposta = await api.get("/quadras", { params: { modalidade } });
  return resposta.data;
}

export async function buscar(id) {
  const resposta = await api.get(`/quadras/${id}`);
  return resposta.data;
}

export async function criar(dados) {
  const resposta = await api.post("/quadras", dados);
  return resposta.data;
}

export async function editar(id, dados) {
  const resposta = await api.put(`/quadras/${id}`, dados);
  return resposta.data;
}

export async function excluir(id) {
  await api.delete(`/quadras/${id}`);
}

// ----- Horários -----
export async function listarHorarios(quadraId) {
  const resposta = await api.get(`/quadras/${quadraId}/horarios`);
  return resposta.data;
}

export async function buscarHorario(id) {
  const resposta = await api.get(`/horarios/${id}`);
  return resposta.data;
}

export async function bloquearHorario(id) {
  await api.patch(`/horarios/${id}/bloquear`);
}

export async function liberarHorario(id) {
  await api.patch(`/horarios/${id}/liberar`);
}

// ----- Regras de horário (geram os horários dos próximos 30 dias) -----
export async function listarRegras(quadraId) {
  const resposta = await api.get(`/quadras/${quadraId}/regras-horario`);
  return resposta.data;
}

export async function criarRegra(quadraId, dados) {
  const resposta = await api.post(`/quadras/${quadraId}/regras-horario`, dados);
  return resposta.data;
}

import api from "./api";

export async function criar(horarioId) {
  const resposta = await api.post("/reservas", { horario_id: horarioId });
  return resposta.data;
}

export async function listarMinhas() {
  const resposta = await api.get("/reservas/minhas");
  return resposta.data;
}

export async function cancelar(id) {
  await api.patch(`/reservas/${id}/cancelar`);
}

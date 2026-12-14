// Funções pequenas para mostrar preço, data e hora do jeito brasileiro

export const modalidades = ["Society", "Futsal", "Beach Tennis", "Vôlei", "Basquete"];

export const diasDaSemana = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

// 180 -> "R$ 180,00"
export function formatarPreco(valor) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// "2026-12-14" -> "14/12/2026"
export function formatarData(texto) {
  const [ano, mes, dia] = texto.split("-");
  return `${dia}/${mes}/${ano}`;
}

// "2026-12-14" -> "14/12"
export function formatarDiaMes(texto) {
  const [, mes, dia] = texto.split("-");
  return `${dia}/${mes}`;
}

// "2026-12-14" -> "Seg"
export function nomeDoDia(texto) {
  const [ano, mes, dia] = texto.split("-");
  const data = new Date(Number(ano), Number(mes) - 1, Number(dia));
  return ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][data.getDay()];
}

// "19:00:00" -> "19:00"
export function formatarHora(texto) {
  return texto.slice(0, 5);
}

// Diz se o horário já passou (data + hora de início)
export function jaPassou(horario) {
  const inicio = new Date(`${horario.data}T${horario.hora_inicio}`);
  return inicio < new Date();
}

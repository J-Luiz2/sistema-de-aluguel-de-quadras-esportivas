// Configuração do axios: todas as chamadas à API passam por aqui
import axios from "axios";

const api = axios.create({
  // Endereço da API (FastAPI). Vem da variável VITE_API_URL; se não existir, usa o local.
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

// Antes de cada requisição, coloca o token (se o usuário estiver logado)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Se o token vencer (erro 401), limpa o login e volta para a tela de login
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const urlDaChamada = erro.config?.url || "";
    if (erro.response?.status === 401 && !urlDaChamada.includes("/login")) {
      localStorage.clear();
      window.location.href = "/login";
    }
    return Promise.reject(erro);
  }
);

// Pega a mensagem de erro que a API mandou (ou uma mensagem padrão)
export function pegarErro(erro) {
  const detalhe = erro.response?.data?.detail;
  if (typeof detalhe === "string") return detalhe;
  if (detalhe) return "Confira os dados preenchidos.";
  return "Não foi possível falar com o servidor.";
}

export default api;

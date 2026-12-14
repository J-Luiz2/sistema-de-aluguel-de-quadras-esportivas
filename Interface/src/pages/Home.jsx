import { useEffect, useState } from "react";
import CardQuadra from "../components/CardQuadra";
import { pegarErro } from "../services/api";
import { listar } from "../services/quadraService";
import { modalidades } from "../utils/formatar";

export default function Home() {
  const [quadras, setQuadras] = useState([]);
  const [modalidade, setModalidade] = useState(""); // "" = todas
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  // Busca as quadras na API sempre que a modalidade mudar
  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      setErro("");
      try {
        setQuadras(await listar(modalidade));
      } catch (e) {
        setErro(pegarErro(e));
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [modalidade]);

  // A busca por texto é feita aqui mesmo, sem chamar a API
  const texto = busca.toLowerCase();
  const quadrasFiltradas = quadras.filter(
    (q) =>
      q.nome.toLowerCase().includes(texto) ||
      q.estabelecimento_nome.toLowerCase().includes(texto) ||
      q.estabelecimento_endereco.toLowerCase().includes(texto)
  );

  return (
    <div className="page">
      <h1 className="headline-lg">Bora jogar hoje?</h1>

      <div className="search-box">
        <span className="material-symbols-outlined">search</span>
        <input
          className="search-input"
          placeholder="Buscar por quadra, bairro ou estabelecimento..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      <div className="chips no-scrollbar">
        <button
          type="button"
          className={modalidade === "" ? "sport-chip active" : "sport-chip"}
          onClick={() => setModalidade("")}
        >
          <span className="label-md">Todas</span>
        </button>
        {modalidades.map((m) => (
          <button
            key={m}
            type="button"
            className={modalidade === m ? "sport-chip active" : "sport-chip"}
            onClick={() => setModalidade(m)}
          >
            <span className="label-md">{m}</span>
          </button>
        ))}
      </div>

      {erro && <p className="msg-erro">{erro}</p>}
      {carregando && <p className="vazio">Carregando quadras...</p>}
      {!carregando && !erro && quadrasFiltradas.length === 0 && (
        <p className="vazio">Nenhuma quadra encontrada.</p>
      )}

      <div className="lista">
        {quadrasFiltradas.map((q) => (
          <CardQuadra key={q.id} quadra={q} />
        ))}
      </div>
    </div>
  );
}

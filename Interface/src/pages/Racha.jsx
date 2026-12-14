import { useState } from "react";
import Toast from "../components/Toast";
import { modalidades } from "../utils/formatar";

// Atenção: o Racha ainda não tem tabela no banco, então esses jogos são de exemplo.
const jogosDeExemplo = [
  { id: 1, modalidade: "Society", nome: "Pelada de Quinta dos Boleiros", local: "Arena Morumbi • Quadra 2", quando: "Hoje às 20:30", confirmados: 11, total: 14, preco: "R$ 16,50" },
  { id: 2, modalidade: "Futsal", nome: "Futsal Clássico da Madruga", local: "Ginásio Playball Centro", quando: "Amanhã às 19:00", confirmados: 8, total: 10, preco: "R$ 14,00" },
  { id: 3, modalidade: "Beach Tennis", nome: "Beach Tennis Duplas Mistas", local: "Arena Sand Club Jardins", quando: "Sábado às 10:00", confirmados: 3, total: 4, preco: "R$ 25,00" },
];

export default function Racha() {
  const [filtro, setFiltro] = useState("");
  const [aviso, setAviso] = useState("");

  const jogos = jogosDeExemplo.filter((j) => filtro === "" || j.modalidade === filtro);

  return (
    <div className="page">
      <div className="racha-hero">
        <span className="zero-calote label-sm upper">Zero Calote • Quórum Garantido</span>
        <h1 className="headline-lg">Racha Fácil</h1>
        <p className="body-sm">Encontre peladas precisando de reforço e divida o valor da quadra com a galera.</p>
      </div>

      <div className="chips no-scrollbar">
        <button type="button" className={filtro === "" ? "filter-chip active" : "filter-chip"} onClick={() => setFiltro("")}>
          Todas
        </button>
        {modalidades.map((m) => (
          <button key={m} type="button" className={filtro === m ? "filter-chip active" : "filter-chip"} onClick={() => setFiltro(m)}>
            {m}
          </button>
        ))}
      </div>

      <h2 className="headline-sm">Peladas com Vagas Abertas</h2>

      {jogos.length === 0 && <p className="vazio">Nenhuma pelada para essa modalidade.</p>}

      <div className="lista">
        {jogos.map((j) => {
          return (
            <div key={j.id} className="item-card">
              <span className="tag green label-sm">{j.modalidade}</span>
              <h3 className="headline-sm">{j.nome}</h3>
              <p className="body-sm text-muted">{j.local}</p>
              <p className="semibold">{j.quando}</p>

              <progress className="barra" value={j.confirmados} max={j.total}></progress>
              <div className="row between">
                <span className="body-sm">{j.confirmados} de {j.total} confirmados</span>
                <span className="headline-sm">{j.preco}</span>
              </div>

              <button className="btn-green btn-full" type="button" onClick={() => setAviso("Vaga reservada no racha!")}>
                Quero Jogar
              </button>
            </div>
          );
        })}
      </div>

      <Toast mensagem={aviso} aoFechar={() => setAviso("")} />
    </div>
  );
}

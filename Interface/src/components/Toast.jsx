import { useEffect } from "react";

// Aviso rápido que some sozinho depois de 2,5 segundos
export default function Toast({ mensagem, aoFechar }) {
  useEffect(() => {
    if (!mensagem) return;
    const timer = setTimeout(aoFechar, 2500);
    return () => clearTimeout(timer);
  }, [mensagem, aoFechar]);

  return (
    <div className={mensagem ? "toast show" : "toast"}>
      <span className="material-symbols-outlined">check_circle</span>
      <span>{mensagem}</span>
    </div>
  );
}

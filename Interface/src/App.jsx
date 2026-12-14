import { Route, Routes, useLocation } from "react-router-dom";
import BottomNav from "./components/BottomNav";
import Header from "./components/Header";
import RotaPrivada from "./components/RotaPrivada";
import ConfirmBooking from "./pages/ConfirmBooking";
import CourtDetails from "./pages/CourtDetails";
import Gerenciar from "./pages/Gerenciar";
import GerenciarHorarios from "./pages/GerenciarHorarios";
import GerenciarQuadras from "./pages/GerenciarQuadras";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MinhasReservas from "./pages/MinhasReservas";
import Racha from "./pages/Racha";

export default function App() {
  const { pathname } = useLocation();

  // Telas internas têm botão "voltar" e não mostram o menu de baixo
  const telaLogin = pathname === "/login";
  const telaInterna =
    pathname.startsWith("/quadras/") ||
    pathname.startsWith("/confirmar/") ||
    pathname.startsWith("/gerenciar/");

  let titulo = "";
  if (pathname.startsWith("/quadras/")) titulo = "Detalhes da Quadra";
  if (pathname.startsWith("/confirmar/")) titulo = "Confirmar Reserva";
  if (pathname.startsWith("/gerenciar/")) titulo = "Gerenciar";

  return (
    <>
      {!telaLogin && <Header variant={telaInterna ? "stack" : "tab"} title={titulo} />}

      <main className="wrap">
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<RotaPrivada><Home /></RotaPrivada>} />
          <Route path="/quadras/:id" element={<RotaPrivada><CourtDetails /></RotaPrivada>} />
          <Route path="/confirmar/:horarioId" element={<RotaPrivada><ConfirmBooking /></RotaPrivada>} />
          <Route path="/reservas" element={<RotaPrivada><MinhasReservas /></RotaPrivada>} />
          <Route path="/racha" element={<RotaPrivada><Racha /></RotaPrivada>} />

          <Route path="/gerenciar" element={<RotaPrivada somenteDono><Gerenciar /></RotaPrivada>} />
          <Route path="/gerenciar/:estabId" element={<RotaPrivada somenteDono><GerenciarQuadras /></RotaPrivada>} />
          <Route path="/gerenciar/quadra/:quadraId" element={<RotaPrivada somenteDono><GerenciarHorarios /></RotaPrivada>} />
        </Routes>
      </main>

      {!telaLogin && !telaInterna && <BottomNav />}
    </>
  );
}

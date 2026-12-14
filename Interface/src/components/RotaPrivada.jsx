import { Navigate } from "react-router-dom";
import { ehDono, estaLogado } from "../services/authService";

// Protege uma página: sem login volta para /login.
// Com somenteDono, clientes também são mandados para o início.
export default function RotaPrivada({ children, somenteDono = false }) {
  if (!estaLogado()) {
    return <Navigate to="/login" />;
  }
  if (somenteDono && !ehDono()) {
    return <Navigate to="/" />;
  }
  return children;
}

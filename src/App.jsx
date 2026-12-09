import React, { useEffect, useState } from "react";
import Header from "./components/Header";
import BottomNav from "./components/BottomNav";
import Toast from "./components/Toast";
import Home from "./pages/Home";
import CourtDetails from "./pages/CourtDetails";
import ConfirmBooking from "./pages/ConfirmBooking";
import Racha from "./pages/Racha";

const pages = {
  home: Home,
  quadra: CourtDetails,
  confirmar: ConfirmBooking,
  racha: Racha,
};

const titles = {
  quadra: "Detalhes da Quadra",
  confirmar: "Confirmar Reserva",
};

export default function App() {
  const readPage = () => {
    const hash = window.location.hash.replace("#", "");
    return pages[hash] ? hash : "home";
  };
  const [active, setActive] = useState(readPage);

  useEffect(() => {
    const sync = () => setActive(readPage());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const Page = pages[active];
  const isInternal = active === "quadra" || active === "confirmar";

  return (
    <>
      <Header variant={isInternal ? "stack" : "tab"} title={titles[active] || ""} onBack={() => { window.location.hash = "home"; }} />
      <main className="wrap">
        <Page />
      </main>
      {!isInternal && <BottomNav active={active} onNavigate={(page) => { window.location.hash = page; }} />}
      <Toast />
    </>
  );
}

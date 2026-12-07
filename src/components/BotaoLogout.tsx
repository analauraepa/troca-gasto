"use client";

import { useState } from "react";

import { sair } from "@/services/logout.service";

export default function BotaoLogout() {
  
  const [saindo, setSaindo] = useState(false);

  async function aoClicar() {
    setSaindo(true);

    const resultado = await sair();

    if (!resultado.ok) {
      alert(resultado.mensagem);
      setSaindo(false);
      return;
    }

    window.location.assign("/cadastro");
  }

  return (

    <button
      type="button"
      onClick={aoClicar}
      disabled={saindo}
      className="cursor-pointer rounded-full px-3 py-2 text-slate-600 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
    >
      {saindo ? "Saindo..." : "Sair"}
    </button>
  );
}

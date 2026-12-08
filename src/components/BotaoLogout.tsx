
"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import { sair } from "@/services/logout.service";

export default function BotaoLogout() {
  const router = useRouter();
  const [saindo, setSaindo] = useState(false);

  async function aoClicar() {
    setSaindo(true);

    const resultado = await sair();

    if (!resultado.ok) {
      alert(resultado.mensagem);
      setSaindo(false);
      return;
    }
    // substitui a tela protegida para o botão voltar não reabrir o app após sair.
    router.replace("/bem-vindo");
  }

  return (
    <button
      type="button"
      onClick={aoClicar}
      disabled={saindo}
      className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
    >
      <LogOut size={15} aria-hidden="true" />
      {saindo ? "Saindo..." : "Sair"}
    </button>
  );
}

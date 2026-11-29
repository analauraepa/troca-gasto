"use client";

// =============================================================================
// src/components/BotaoLogout.tsx
//
// PARA QUE SERVE ESTE ARQUIVO?
// É o botão "Sair" do menu. Ao clicar, chama o service de logout e, se der certo,
// leva a pessoa para a página /cadastro. Fica em arquivo próprio para o Nav.tsx
// continuar simples e para o botão poder ser reaproveitado em outro lugar.
//
// POR QUE "use client"?
// Botão com clique e estado (useState) só funciona no navegador.
// =============================================================================

import { useState } from "react";

import { sair } from "@/services/logout.service";

export default function BotaoLogout() {
  // `saindo` é true enquanto o logout está em andamento. Serve para travar o
  // botão e evitar cliques repetidos. useState devolve [valor, funçãoParaMudar].
  const [saindo, setSaindo] = useState(false);

  async function aoClicar() {
    setSaindo(true);

    const resultado = await sair();

    if (!resultado.ok) {
      // Falhou: avisa e destrava o botão para tentar de novo.
      // Usamos alert() porque é o que o restante do projeto já faz (extrato-client.tsx).
      alert(resultado.mensagem);
      setSaindo(false);
      return;
    }

    // Deu certo: navegamos com window.location.assign (recarrega a página inteira)
    // em vez de router.push (troca de página sem recarregar). Por quê?
    // O projeto guarda extrato e fatura na memória do navegador (React Query).
    // Sem recarregar, esses dados do usuário que saiu continuariam na memória
    // e poderiam aparecer para quem entrar depois. Recarregar apaga tudo.
    // Não precisamos chamar setSaindo(false): a página inteira será substituída.
    window.location.assign("/cadastro");
  }

  return (
    // type="button" evita que o botão envie algum formulário por acidente.
    // As classes imitam os links inativos do Nav para o visual ficar igual.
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

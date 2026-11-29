// =============================================================================
// src/services/logout.service.ts
//
// PARA QUE SERVE ESTE ARQUIVO?
// Concentra a ÚNICA operação de "sair da conta" (logout), no mesmo padrão dos
// outros services do projeto: a tela (BotaoLogout.tsx) não fala com o Supabase;
// ela chama sair() e recebe um resultado simples { ok, mensagem }.
//
// O QUE É "LOGOUT" DE VERDADE?
// Quando alguém está logado, o Supabase entrega ao navegador uma "sessão":
//   - access token  (JWT): prova de identidade de curta duração (ex.: 1 hora);
//   - refresh token: permite pedir um access token novo sem digitar a senha.
// O @supabase/ssr guarda isso em COOKIES do navegador. Fazer logout é:
//   1) avisar o servidor para invalidar a sessão (apaga os refresh tokens dela);
//   2) apagar os cookies/dados da sessão no navegador.
// O método supabase.auth.signOut() faz as duas coisas.
// =============================================================================

import { createClient } from "@/lib/client";

// Mesmo formato de resultado usado em cadastro.service.ts: `ok` diz se deu
// certo e `mensagem` é um texto pronto para mostrar ao usuário.
export type ResultadoLogout = {
  ok: boolean;
  mensagem: string;
};

export async function sair(): Promise<ResultadoLogout> {
  const supabase = createClient();

  // `scope` define QUAIS sessões encerrar:
  //   "global" (padrão do Supabase) → derruba a sessão em TODOS os aparelhos e navegadores
  //   "local"                      → derruba só a sessão DESTE navegador
  // Usamos "local" de propósito: o projeto usa uma conta de teste compartilhada
  // (ver config/test-user.ts). Com "global", sair aqui desconectaria também as
  // outras pessoas que estivessem usando a mesma conta. "local" é o comportamento
  // que a maioria dos sistemas espera de um botão "Sair".
  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    // Registramos o detalhe técnico no console (F12) e mostramos algo simples na tela.
    console.error("Erro ao sair:", error);
    return { ok: false, mensagem: "Não foi possível sair da conta. Tente novamente." };
  }

  return { ok: true, mensagem: "Você saiu da conta." };
}

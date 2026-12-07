import { createClient } from "@/lib/client";

export type ResultadoLogout = { ok: boolean; mensagem: string };

export async function sair(): Promise<ResultadoLogout> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    console.error("Erro ao sair:", error);
    return { ok: false, mensagem: "Não foi possível sair da conta. Tente novamente." };
  }
  return { ok: true, mensagem: "Você saiu da conta." };
}
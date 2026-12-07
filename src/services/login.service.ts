// Conversa entre o formulário de login e o Supabase Auth.
// O formulário não conhece o Supabase: recebe só { ok, mensagem }.
import { createClient } from "@/lib/client";
import type { LoginFormData } from "@/lib/login.schema";

export type ResultadoLogin = { ok: boolean; mensagem: string };

export async function entrar({ email, senha }: LoginFormData): Promise<ResultadoLogin> {
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });

    if (!error) return { ok: true, mensagem: "Login realizado." };

    switch (error.code) {
        // mensagem única para e-mail inexistente OU senha errada (não revela quais e-mails têm conta)
        case "invalid_credentials":
            return { ok: false, mensagem: "E-mail ou senha incorretos." };

        case "email_not_confirmed":
            return { ok: false, mensagem: "Confirme seu e-mail antes de entrar. Verifique a caixa de entrada e o spam." };

        case "over_request_rate_limit":
            return { ok: false, mensagem: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo." };

        default:
            console.error("Erro no login:", error);
            return { ok: false, mensagem: "Não foi possível entrar. Tente novamente." };
    }
}

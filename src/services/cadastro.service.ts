// =============================================================================
// src/services/cadastro.service.ts
//
// PARA QUE SERVE ESTE ARQUIVO?
// É a ÚNICA camada que conversa com o Supabase Auth no cadastro. O formulário
// não sabe nada de Supabase: chama cadastrarUsuario() e recebe de volta um
// resultado simples { ok, mensagem } para exibir. É o mesmo padrão dos outros
// serviços do projeto (extrato.service.ts, fatura.service.ts).
//
// FLUXO DOS DADOS:
//   CadastroForm (tela) → cadastrarUsuario() (aqui) → supabase.auth.signUp()
//   → Supabase Auth (servidor) → resposta → { ok, mensagem } → tela
//
// SEGURANÇA:
// - Usamos só o cliente do navegador, que tem a chave PUBLICÁVEL (segura de expor).
// - NUNCA há service role aqui.
// - A senha viaja direto para o Supabase Auth, que a guarda com hash. Nós não
//   guardamos senha em tabela nenhuma.
// =============================================================================

import { createClient } from "@/lib/client";
import type { CadastroFormData } from "@/lib/cadastro.schema";

// O que a função devolve. `ok` diz se deu certo; `mensagem` é o texto para a tela.
export type ResultadoCadastro = {
  ok: boolean;
  mensagem: string;
};

// Mensagem "neutra". Por que existe?
// Se o e-mail JÁ está cadastrado, o Supabase de propósito NÃO avisa isso
// (senão qualquer pessoa descobriria quais e-mails têm conta aqui). Para o
// usuário não ver mensagens diferentes nos dois casos, usamos o mesmo texto
// para "e-mail novo" e "e-mail já existente". Quer a mensagem explícita
// ("e-mail já cadastrado")? É só trocar o texto no ponto indicado abaixo.
const MENSAGEM_NEUTRA =
  "Cadastro recebido! Se este e-mail puder ser usado, enviamos um link de confirmação para ele. Verifique sua caixa de entrada e o spam.";

// `Omit<CadastroFormData, "confirmarSenha">` = "o tipo CadastroFormData SEM o campo
// confirmarSenha". A confirmação só serve para a tela conferir; o Supabase não precisa dela.
export async function cadastrarUsuario({
  nome,
  email,
  senha,
}: Omit<CadastroFormData, "confirmarSenha">): Promise<ResultadoCadastro> {
  const supabase = createClient();

  // signUp cria o usuário em auth.users.
  // - email/password: credenciais.
  // - options.data: metadados livres do usuário. Guardamos o nome aqui
  //   (user_metadata), pois NÃO existe tabela de perfil no projeto.
  // A resposta traz { data, error }: o padrão do Supabase é devolver o erro
  // como valor em vez de lançar exceção.
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: { data: { nome } },
  });

  if (error) {
    // `error.code` é um texto estável que identifica o tipo do erro.
    switch (error.code) {
      case "user_already_exists":
        // Acontece quando a confirmação de e-mail está DESLIGADA no painel.
        // >>> Para revelar a duplicidade, troque por:
        // return { ok: false, mensagem: "Este e-mail já está cadastrado." };
        return { ok: true, mensagem: MENSAGEM_NEUTRA };
      case "weak_password":
        // O Supabase tem as próprias regras de senha (configuráveis no painel).
        return { ok: false, mensagem: "Senha fraca demais. Escolha uma senha mais forte." };
      case "email_address_invalid":
        return { ok: false, mensagem: "Este e-mail não foi aceito. Verifique e tente outro." };
      case "over_email_send_rate_limit":
      case "over_request_rate_limit":
        return { ok: false, mensagem: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo." };
      case "signup_disabled":
        return { ok: false, mensagem: "Novos cadastros estão desativados no momento." };
      default:
        // Erro desconhecido: registramos no console (para você investigar) e
        // mostramos algo genérico, sem expor detalhes técnicos ao usuário.
        console.error("Erro no cadastro:", error);
        return { ok: false, mensagem: "Não foi possível concluir o cadastro. Tente novamente." };
    }
  }

  // Com a confirmação de e-mail LIGADA e e-mail JÁ existente, não vem erro: vem um
  // usuário "de mentira" com a lista `identities` vazia (nenhuma conta nova foi criada).
  // `?.` (optional chaining) evita quebrar se `user` ou `identities` forem null/undefined.
  if (data.user?.identities?.length === 0) {
    return { ok: true, mensagem: MENSAGEM_NEUTRA };
  }

  // `data.session` só existe se o Supabase já deixou a pessoa logada, o que acontece
  // quando a confirmação de e-mail está DESLIGADA. Se vier null, falta confirmar o e-mail.
  if (data.session) {
    return { ok: true, mensagem: "Conta criada com sucesso!" };
  }

  return { ok: true, mensagem: MENSAGEM_NEUTRA };
}

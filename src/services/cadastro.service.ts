// esse arquivo serve como conversa entre o supabase e o formulário, o form não sabe nada de supa base, ele recebe uma mensagem simples {ok, messagem } para exibir.

import { createClient } from "@/lib/client";
import type { CadastroFormData } from "@/lib/cadastro.schema";


//ok diz se deu certo ou não, mensagem é o texto para tela
export type ResultadoCadastro = { ok: boolean; mensagem: string}

// esta mensagem neutra é muito importante, se o email já está cadastrado o supa base NÃO avisa isso. Caso avisasse qualquer pessoa descobriria quais e-mails tem conta no sistema.
const MENSAGEM_NEUTRA =
  "Cadastro recebido! Se este e-mail puder ser usado, enviamos um link de confirmação para ele. Verifique sua caixa de entrada e o spam.";



// fun responsável por criar um novo usuário no supabase auth. É uma função assíncrona pq pode demorar um tempo para  comuninicação do supabase ser concluída.
//o omit é usado para excluir uma propriedade de um tipo (CadastroFormData)
// o ": Promise<ResultadoCadastro>" diz que a função sempre devolve { ok, mensagem }. Se algum return esquecer um dos dois, o TypeScript avisa.
export async function cadastrarUsuario({
    nome, email, senha}: Omit<CadastroFormData, "confirmarSenha">): Promise<ResultadoCadastro> {

        const supabase = createClient()
        
        
        // usamos o await para esperar o enivo de informações para o serviço externo (supa)
        // auth = serviço de autenticação, singUp = operação para cadastrar um novo usuário
        // ocorre a desetruturação do objeto que o supabase retorna com a data, que são os resultado sobre o cadastro, e o error, que são as infos de algum erro ocorrido
        const {data, error} = await supabase.auth.signUp({
            email,
            password: senha,

            //aramzenando dados adicionais do cadastro em forma de metadado do usuário no supabase auth
            options:{ data: {nome} }
        })

        if (error){

            // error.code é o código de identificação do erro que aconteceu que é umas das propriedades do obj error.
            // atenção: o texto do case precisa ser IGUAL ao código do Supabase. Se tiver uma letra diferente, cai no default.
            switch (error.code){
                case "user_already_exists": return {ok: true, mensagem: MENSAGEM_NEUTRA};

                // regras de senha do prórpio supa
                case "weak_password": return {ok: false, mensagem: "Senha fraca demais. Escolha uma senha mais forte."};

                case "email_address_invalid": return {ok:false, mensagem: "Este email não foi aceito. Verifique e tente outro"};

                case "over_email_send_rate_limit": case "over_request_rate_limit" : return { ok: false, mensagem: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente denovo."};

                case "signup_disabled": return {ok: false, mensagem: "Novos cadastros estão desativados no momento."};

                default:
                    console.log("erro no cadastro", error)
                    return {ok: false, mensagem : "Não foi possível concluir o cadastro."}


            }
        }


        // essa condição serve para um cadastro com um email que já existe, caso sim ele retorna um user sem identidades
        if (data.user?.identities?.length === 0){
            return {ok: true , mensagem : MENSAGEM_NEUTRA}
        }

        // se o cadastro for sucesso o supa base retorna uma session para o usuário, quq guarda as infos do usuário para manter ele autenticado no sistema
        if (data.session){
            return {ok: true, mensagem: "Cadastro feito com sucesso !"}
        }

        return {ok: true, mensagem : MENSAGEM_NEUTRA}
    }

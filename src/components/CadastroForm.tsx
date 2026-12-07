"use client"
// esse arquivo é responsável pelo formulário de cadastro.
// não contem regras de validação (pois fica em cadastro.schema.ts)
// nem conversa com o supabase (pois fica em cadastro.service.ts).
// ele conecta o schema com o supabase



// o use client é usado pois os components são de servidor, por padrão.
// como no form é necessário usar hooks, eventos e estados (que só existem no navegador)
// o use cliente avis para o Next que este arquivo roda no navegador.

// importa o useForm para acompanhar os dados que o usuário digita no formulário.
import { useForm } from "react-hook-form";

// conecta as regras de validação do zod com o acompanhamento do rhf 
import { zodResolver } from "@hookform/resolvers/zod";

import { cadastroSchema, type CadastroFormData } from "@/lib/cadastro.schema";

import { cadastrarUsuario } from "@/services/cadastro.service";
import { useState } from "react";

// definindo o que o componente de campo irá receber. O campo props irá herdar as propriedades de um input(id, name, placeholder) juntamente com o label e a mensagem de texto opcional
type CampoProps = React.ComponentProps<"input"> & {
    label: string;
    erro? : string;
}

// criação do componente campo
// LABEL - texto que identifica  campo | ERRO - mensagem de erro | ID - identificador do input | ...INPUTPROPS - o resto das propriedades do input como name, type e placeholde
function Campo({label, erro, id, ...inputProps}:CampoProps) {
    return (
        <div>
            {/* o htmlfor recebe o id do input que será ligado ao label*/}
            <label htmlFor={id} className="mb-1 block text-sm font-semibold text-teal-950">
                {label}
            </label>

             {/* o atributo de aria-invalid informa se existe um erro e o aria-describedby associa o campo à uma mensagem de erro */}
            <input id={id} 
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro? `${id}-erro` : undefined} className={`w-full rounded-xl border bg-white px-4 py-2.5 text-slate-800 outline-none transition focus:ring-2 focus:ring-teal-700 ${
                erro ? "border-rose-400" : "border-slate-300"}`}
                
            {...inputProps}
            />

            {/* só exibe a mensagem de erro quando erro existir */}

            {erro && (
                <p id={`${id}-erro`}  className="mt-1 text-sm text-rose-600">
                    {erro}
                </p>
            )}
        </div>
    )


}




// criação de componente
export default function CadastroForm(){

    // acompanhamento do estado do componente, aviso guarda o reusltado do envio, caso não tenho enviado nada o valor é null.
    const [aviso, setAviso] = useState<{ok:boolean, mensagem:string} | null>(null)    


    // FORMSTATE é um obj que retorna as infos sobre o estado atual do formulário.
    // o USEFORM serve para cuidar de valores digitados. O atributo CADASTROFORMDATA carrega o tipo e as regras de validação definadas no esquema.
    const {register, handleSubmit, reset, formState :{errors, isSubmitting} } = useForm<CadastroFormData>({

        //O RESOLVER conecta o acompanhamento dos dados digitados do RHF com as regras de validação do zod.
        // O >mode : "onTouched"< define que o erro só será apresentado quando a pessoa sair do campo, para que o erro não seja acionado no primeiro caractere.
        resolver: zodResolver(cadastroSchema),
        mode: "onTouched",
        defaultValues: {nome: "", email: "", senha: "", confirmarSenha: ""}
    });

    async function aoEnviar(dados : CadastroFormData) {
        setAviso(null)

        try{
            const {confirmarSenha, ...credenciais} = dados;

            // usamos o void para indicar que uma variável extraída não será utilizada. É usado para que o ESLint não avise que há a variável porém que nn foi utilizada.
            void confirmarSenha;


            const resultado = await cadastrarUsuario(credenciais);
            setAviso(resultado);

            // caso o cadastro esteja certo e foi bem-sucedido, os campos do form são limpos:
            if(resultado.ok){ reset()};
            }
        catch(err){
            console.error(err)
            setAviso({ok:false, mensagem:"Ocorreu um erro inesperado ao enviar o cadastro. Tente novamente."})

        }
        
        }

    return (
        <form onSubmit={handleSubmit(aoEnviar)} noValidate>
            {/* o HANDLESUBIMT impede o carregamento da página e roda o zod.*/}
            {/* NOVALIDATE impede a validaçao nativa do navegador.*/}
            {/* o >>{...register("nome")}<< é importante para o RHF conecte o input com o formulário e faça o acompanhamento e validação do dados digitados*/}

            <Campo 
            id="nome" label="Nome" type="text" autoComplete="name" erro={errors.nome?.message} {...register("nome")}/>

            <Campo 
            id="email" label="E-mail" type="email" autoComplete="email" erro={errors.email?.message} {...register("email")}/>


            <Campo 
            id="senha" label="Senha" type="password" autoComplete="new-password" erro={errors.senha?.message} {...register("senha")}/>

            <Campo 
            id="confirmarSenha" label="Confirmar Senha" type="password" autoComplete="new-password" erro={errors.confirmarSenha?.message} {...register("confirmarSenha")}/>

            {/* o aviso e o botão precisam ficar DENTRO do form: um botão type="submit" só dispara o onSubmit do form em que ele está.*/}
            {aviso && (
                <p role="status" className={aviso.ok ? "text-teal-700" : "text-rose-600"}>
                    {aviso.mensagem}
                </p>
            )}

            <button type="submit" disabled={isSubmitting} className="w-full cursor-pointer rounded-xl bg-teal-900 px-4 py-3 font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50">
                {isSubmitting? "Cadastrando..." : "Criar conta"}
            </button>
        </form>
    );
    
}

// esse arquivo é responsável pelo formulário de cadastro.
// não contem regras de validação (pois fica em cadastro.schema.ts)
// nem conversa com o supabase (pois fica em cadastro.service.ts).
// ele conecta o schema com o supabase

"use cliente"

// o use client é usado pois os components são de servidor, por padrão.
// como no form é necessário usar hooks, eventos e estados (que só existem no navegador)
// o use cliente avis para o Next que este arquivo roda no navegador.

import { useState } from "react";

// importa o useForm para acompanhar os dados que o usuário digita no formulário.
import { useForm } from "react-hook-form";

// conecta as regras de validação do zod com o acompanhamento do rhf 
import { zodResolver } from "@hookform/resolvers/zod";
import { cadastroSchema, type CadastroFormData } from "@/lib/cadastro.schema";


// criação de componente
export default function CadastroForm(){
        
    // o useForm serve para cuidar de valores e erros. O cadastro formdata carrega o tipo e as regras de validação definadas no esquema.
    //O resolver conecta o acompanhamento dos dados digitados do RHF com as regras de validação do zod.
    // O mode : "onTouched" define que o erro só será apresentado quando a pessoa sair do campo, para que o erro não seja acionado no primeiro caractere.

    const {register, handleSubmit, reset, formState :{errors} } = useForm<CadastroFormData>({
        resolver: zodResolver(cadastroSchema),
        mode: "onTouched",
        defaultValues: {nome: ""}
    });

    return (
        // o HandleSubmit impede o carregamento da página e roda o zod.
        // NoValidate impede a validaçao nativa do navegador.

        // o {...registe("nome")} é importante para o RHF conecte o input com o formulário e faça o acompanhamento e validação do dados digitados
        <form onSubmit={handleSubmit((dados) => console.log(dados))} noValidate>
            <label htmlFor="nome">Nome</label>
            <input id="nome" type="text" {...register("nome")}  />
            {errors.nome && <p>{errors.nome.message}</p>}
            <button type="submit">Criar conta</button>
        </form>)
    
}
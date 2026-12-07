"use client";

// =============================================================================
// src/components/CadastroForm.tsx
//
// PARA QUE SERVE ESTE ARQUIVO?
// É a TELA do formulário de cadastro: campos, mensagens de erro, botão e avisos
// de sucesso/falha. Não contém regras de validação (ficam em cadastro.schema.ts)
// nem fala com o Supabase (fica em cadastro.service.ts). Ele só CONECTA os dois.
//
// POR QUE "use client" (linha 1)?
// No Next.js App Router, componentes são "de servidor" por padrão. Formulário
// precisa de estado, eventos (digitar, clicar) e hooks, que só existem no
// navegador. "use client" avisa o Next: "este arquivo roda no navegador".
// =============================================================================

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { cadastroSchema, type CadastroFormData } from "@/lib/cadastro.schema";
import { cadastrarUsuario } from "@/services/cadastro.service";

// -----------------------------------------------------------------------------
// COMPONENTE AUXILIAR: Campo
// Os 4 campos do formulário têm o mesmo visual (rótulo + input + erro). Em vez de
// copiar o mesmo JSX 4 vezes, criamos um componente e o reutilizamos.
//
// PROPS são os "parâmetros" de um componente, passados como atributos no JSX:
//   <Campo label="Nome" erro="..." />  →  props = { label: "Nome", erro: "..." }
//
// `React.ComponentProps<"input">` = "todas as props que um <input> aceita"
// (type, autoComplete, onChange, ref...). `& { label; erro }` ACRESCENTA as nossas.
//
// `...inputProps` (rest) reúne tudo que sobrou e repassamos ao <input>. É assim que
// o que o React Hook Form gera (onChange, onBlur, name, ref) chega até o input.
// No React 19, `ref` é uma prop comum, então não precisamos de forwardRef.
// -----------------------------------------------------------------------------
type CampoProps = React.ComponentProps<"input"> & {
  label: string;
  erro?: string; // `?` = opcional: só existe quando há erro
};

function Campo({ label, erro, id, ...inputProps }: CampoProps) {
  return (
    <div>
      {/* htmlFor liga o rótulo ao input: clicar no texto foca o campo (acessibilidade) */}
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-teal-950">
        {label}
      </label>
      <input
        id={id}
        // aria-invalid e aria-describedby avisam leitores de tela que há erro e onde lê-lo
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        className={`w-full rounded-xl border bg-white px-4 py-2.5 text-slate-800 outline-none transition focus:ring-2 focus:ring-teal-700 ${
          erro ? "border-rose-400" : "border-slate-300"
        }`}
        {...inputProps}
      />
      {/* `erro && (...)`: só desenha o parágrafo se `erro` tiver texto */}
      {erro && (
        <p id={`${id}-erro`} className="mt-1 text-sm text-rose-600">
          {erro}
        </p>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// COMPONENTE PRINCIPAL
// -----------------------------------------------------------------------------
export default function CadastroForm() {
  // ESTADO (useState): memória do componente. Quando muda, a tela redesenha.
  // `aviso` guarda o resultado do envio (ou null = ainda não enviou nada).
  // useState devolve [valorAtual, funçãoParaMudar].
  const [aviso, setAviso] = useState<{ ok: boolean; mensagem: string } | null>(null);

  // useForm (React Hook Form) cuida de valores, erros e envio.
  //  - <CadastroFormData>: o TypeScript sabe quais campos existem.
  //  - resolver: zodResolver(schema): "use as regras do Zod para validar".
  //  - mode: "onTouched": só mostra erro depois que a pessoa sai do campo
  //    (e revalida a cada tecla depois disso). Evita gritar erro no 1º caractere.
  //  - defaultValues: valores iniciais. Inputs começam como "" (texto vazio).
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CadastroFormData>({
    resolver: zodResolver(cadastroSchema),
    mode: "onTouched",
    defaultValues: { nome: "", email: "", senha: "", confirmarSenha: "" },
  });
  // `errors`: erros por campo (errors.email?.message). `isSubmitting`: true enquanto
  // a função de envio (async) está rodando. Usamos para travar o botão: não precisamos
  // criar um useState "carregando" à mão.

  // Roda SÓ se a validação passar (garantido por handleSubmit abaixo).
  // `dados` já chega validado e limpo (trim, minúsculas) conforme o schema.
  async function aoEnviar(dados: CadastroFormData) {
    setAviso(null); // limpa aviso de tentativa anterior

    try {
      // Tiramos a confirmação: o Supabase não precisa dela.
      const { confirmarSenha, ...credenciais } = dados;
      void confirmarSenha; // evita aviso do ESLint de "variável não usada"

      const resultado = await cadastrarUsuario(credenciais);
      setAviso(resultado);

      // Sucesso: limpa o formulário (principalmente a senha) para não ficar na tela.
      if (resultado.ok) reset();
    } catch (err) {
      // O service já converte os erros do Supabase em mensagens. Aqui cai só o
      // INESPERADO (ex.: variáveis do .env.local ausentes). O detalhe vai para o
      // console (F12) e a tela mostra um texto genérico, sem afirmar a causa.
      console.error(err);
      setAviso({ ok: false, mensagem: "Ocorreu um erro inesperado ao enviar o cadastro. Tente novamente." });
    }
  }

  return (
    // handleSubmit(aoEnviar): impede o recarregamento da página, roda o Zod e
    // só chama aoEnviar se tudo estiver válido. Senão, preenche `errors`.
    // `noValidate` desliga a validação nativa do navegador para valer só a nossa.
    <form onSubmit={handleSubmit(aoEnviar)} noValidate className="space-y-4">
      {/* {...register("nome")} conecta o input ao formulário: gera name, onChange,
          onBlur e ref. O nome ("nome") precisa existir no schema. */}
      <Campo
        id="nome"
        label="Nome"
        type="text"
        autoComplete="name"
        erro={errors.nome?.message}
        {...register("nome")}
      />
      <Campo
        id="email"
        label="E-mail"
        type="email"
        autoComplete="email"
        erro={errors.email?.message}
        {...register("email")}
      />
      <Campo
        id="senha"
        label="Senha"
        type="password"
        autoComplete="new-password"
        erro={errors.senha?.message}
        {...register("senha")}
      />
      <Campo
        id="confirmarSenha"
        label="Confirmar senha"
        type="password"
        autoComplete="new-password"
        erro={errors.confirmarSenha?.message}
        {...register("confirmarSenha")}
      />

      {/* Aviso geral (sucesso ou falha do envio). role="alert" faz leitores de tela
          anunciarem a mensagem sozinhos. Ternário: condição ? se_verdadeiro : se_falso. */}
      {aviso && (
        <p
          role="alert"
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            aviso.ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"
          }`}
        >
          {aviso.mensagem}
        </p>
      )}

      {/* disabled={isSubmitting}: impede duplo clique, que criaria cadastros repetidos */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full cursor-pointer rounded-xl bg-teal-900 px-4 py-3 font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Cadastrando..." : "Criar conta"}
      </button>
    </form>
  );
}

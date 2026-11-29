// =============================================================================
// src/app/cadastro/page.tsx
//
// PARA QUE SERVE ESTE ARQUIVO?
// No App Router do Next.js, a PASTA define a URL e o arquivo `page.tsx` é a página:
//   src/app/cadastro/page.tsx  →  http://localhost:3000/cadastro
//
// Esta página é componente de SERVIDOR (não tem "use client"). Ela só define o
// título da aba (`metadata`) e a moldura visual, e coloca o formulário
// (componente de cliente) dentro. É o mesmo padrão de extrato/page.tsx.
// O cabeçalho do site vem de layout.tsx automaticamente.
// =============================================================================

import CadastroForm from "@/components/CadastroForm";

// O Next lê este objeto e monta o <title>. Com o template do layout.tsx
// ("%s · Troca-Gasto"), a aba exibirá "Cadastro · Troca-Gasto".
export const metadata = {
  title: "Cadastro",
};

export default function CadastroPage() {
  return (
    <section className="mx-auto w-full max-w-md rounded-3xl bg-white p-6 ring-1 ring-slate-200 sm:p-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-teal-950">Criar conta</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">
        Cadastre-se para acompanhar suas finanças no Troca-Gasto.
      </p>
      <CadastroForm />
    </section>
  );
}

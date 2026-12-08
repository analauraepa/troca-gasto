// a pasta app define a url, e esse arquivo irá é o localhost?3000/cadastro
// essa página define apenas o título da aba e a moldura visual, e coloca o formulário
// dentro. O cabeçalho do site vem de layout.tsx. 

import Link from "next/link";
import CadastroForm from "@/components/CadastroForm"

export default function CadastroPage(){
    return (
        <section className="surface-card mx-auto w-full max-w-md p-6 sm:p-8">
      {/* o mesmo painel usado no login mantém as telas de acesso consistentes. */}
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Criar conta</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">
        Cadastre-se para acompanhar suas finanças no Troca-Gasto.
      </p>

      <CadastroForm />
      {/* este link facilita a troca para login quando a pessoa já possui uma conta. */}
      <p className="mt-6 text-center text-sm text-slate-600">
        Já tem uma conta?{" "}
        <Link href="/login" className="font-semibold text-emerald-800 hover:underline">Faça login</Link>
      </p>
    </section>
    )
}

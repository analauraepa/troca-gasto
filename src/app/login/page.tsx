// Página pública /login. O cabeçalho some aqui porque "/login" está em ROTAS_PUBLICAS (Cabecalho.tsx).
import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
    return (
        <section className="surface-card mx-auto w-full max-w-md p-6 sm:p-8">
            {/* a apresentação fica neste contêiner; o formulário continua cuidando do fluxo de login. */}
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Entrar</h1>
            <p className="mb-6 mt-1 text-sm text-slate-600">Acesse sua conta para ver suas finanças no Troca-Gasto.</p>

            {/* o LoginForm lê parâmetros da URL (useSearchParams), por isso precisa do Suspense */}
            <Suspense>
                <LoginForm />
            </Suspense>

            <p className="mt-6 text-center text-sm text-slate-600">
                Não tem conta?{" "}
                <Link href="/cadastro" className="font-semibold text-emerald-800 hover:underline">Cadastre-se</Link>
            </p>
        </section>
    );
}
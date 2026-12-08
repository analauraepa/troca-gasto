// Página pública /login. O cabeçalho some aqui porque "/login" está em ROTAS_PUBLICAS (Cabecalho.tsx).
import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
    return (
        <section className="mx-auto w-full max-w-md rounded-3xl bg-white p-6 ring-1 ring-slate-200 sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-teal-950">Entrar</h1>
            <p className="mb-6 mt-1 text-sm text-slate-600">Acesse sua conta para ver suas finanças no Troca-Gasto.</p>

            {/* o LoginForm lê parâmetros da URL (useSearchParams), por isso precisa do Suspense */}
            <Suspense>
                <LoginForm />
            </Suspense>

            <p className="mt-6 text-center text-sm text-slate-600">
                Não tem conta?{" "}
                <Link href="/cadastro" className="font-semibold text-teal-800 hover:underline">Cadastre-se</Link>
            </p>
        </section>
    );
}
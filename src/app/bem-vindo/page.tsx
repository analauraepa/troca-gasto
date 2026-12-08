import Link from "next/link";

export const metadata = { title: "Bem-vindo" };

export default function BemVindoPage() {
    // esta rota apresenta o app a visitantes e oferece os dois caminhos de autenticação.
    return (
        <section className="mx-auto w-full max-w-3xl rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200 sm:p-12">
            <p className="text-sm font-bold uppercase tracking-widest text-teal-700">Troca-Gasto</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-teal-950 sm:text-4xl">
                Suas finanças, mais fáceis de acompanhar.
            </h1>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
                Organize suas movimentações, acompanhe suas faturas e tenha uma visão mais clara do seu dinheiro.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
                {/* cadastro é a ação principal para quem ainda não tem conta. */}
                <Link
                    href="/cadastro"
                    className="rounded-xl bg-teal-900 px-5 py-3 font-bold text-white transition hover:bg-teal-800"
                >
                    Criar minha conta
                </Link>
                {/* o segundo caminho leva quem já tem conta diretamente ao login. */}
                <Link
                    href="/login"
                    className="rounded-xl border border-teal-900 px-5 py-3 font-bold text-teal-900 transition hover:bg-teal-50"
                >
                    Já tenho conta · Entrar
                </Link>
            </div>
        </section>
    );
}

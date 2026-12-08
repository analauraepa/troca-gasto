import Link from "next/link";

export const metadata = { title: "Bem-vindo" };

export default function BemVindoPage() {
    // esta rota apresenta o app a visitantes e oferece os dois caminhos de autenticação.
    return (
        <section className="surface-card mx-auto w-full max-w-3xl p-6 sm:p-10 lg:p-12">
            {/* a cor de destaque aproxima a página inicial da identidade verde e azul do app. */}
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">Troca-Gasto</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Suas finanças, mais fáceis de acompanhar.
            </h1>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
                Organize suas movimentações, acompanhe suas faturas e tenha uma visão mais clara do seu dinheiro.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
                {/* cadastro é a ação principal para quem ainda não tem conta. */}
                <Link
                    href="/cadastro"
                    className="button-primary"
                >
                    Criar minha conta
                </Link>
                {/* o segundo caminho leva quem já tem conta diretamente ao login. */}
                <Link
                    href="/login"
                    className="button-secondary"
                >
                    Já tenho conta · Entrar
                </Link>
            </div>
        </section>
    );
}

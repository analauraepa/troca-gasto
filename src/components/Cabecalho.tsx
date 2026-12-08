"use client";


// este componente reúne o logo e o menu que aparecem nas páginas internas do app.
// em bem-vindo, login e cadastro, o menu fica oculto porque são páginas de entrada.
// o usepathname identifica a rota atual para aplicar essa regra no navegador.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletCards } from "lucide-react";

import Nav from "@/components/Nav";

// as páginas de entrada não exibem o menu interno, que é destinado a quem já entrou na conta.
const ROTAS_PUBLICAS = ["/bem-vindo", "/cadastro", "/login"];

export default function Cabecalho() {
    // usepathname devolve somente o caminho atual, sem o domínio ou os parâmetros da url.
    const pathname = usePathname();

    // também reconhece subpáginas da rota, sem esconder o cabeçalho em caminhos apenas parecidos.
    const ehPublica = ROTAS_PUBLICAS.some(
        (rota) => pathname === rota || pathname.startsWith(`${rota}/`)
    );

    // devolver null faz o react não desenhar o cabeçalho nesta rota.
    if (ehPublica) return null;

    // nas demais rotas, o cabeçalho e a navegação do app continuam visíveis.
    return (
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
                <Link href="/" className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-emerald-700 text-white shadow-sm">
                        <WalletCards size={20} aria-hidden="true" />
                    </span>
                    <span>
                        <span className="block text-lg font-extrabold tracking-tight text-slate-900">Troca-Gasto</span>
                        <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:block">Finanças organizadas</span>
                    </span>
                </Link>
                <Nav />
            </div>
        </header>
    );
}

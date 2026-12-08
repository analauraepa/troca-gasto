"use client";


// este componente reúne o logo e o menu que aparecem nas páginas internas do app.
// em bem-vindo, login e cadastro, o menu fica oculto porque são páginas de entrada.
// o usepathname identifica a rota atual para aplicar essa regra no navegador.

import Link from "next/link";
import { usePathname } from "next/navigation";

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
        <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4">
                <Link href="/" className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-900 text-lg font-extrabold text-lime-300">TG</span>
                    <span className="text-lg font-extrabold tracking-tight text-teal-950">Troca-Gasto</span>
                </Link>
                <Nav />
            </div>
        </header>
    );
}

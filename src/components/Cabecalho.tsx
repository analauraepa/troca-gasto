"use client";

// =============================================================================
// src/components/Cabecalho.tsx
//
// PARA QUE SERVE ESTE ARQUIVO?
// É o cabeçalho do site (logo "TG Troca-Gasto" + menu), que antes ficava escrito
// direto no layout.tsx. Foi movido para cá para ganhar UMA regra nova:
// em páginas PÚBLICAS (hoje só /cadastro), o cabeçalho não aparece.
//
// POR QUE PÁGINAS PÚBLICAS NÃO TÊM MENU?
// O menu (Resumo, Extrato, Fatura, Contas) é do app, para quem está logado.
// Quem está se cadastrando ainda não tem conta e não deveria navegar por ele.
//
// POR QUE "use client"?
// Para saber em qual página estamos, usamos o hook usePathname, que só existe
// no navegador. (O Nav.tsx, que já é "use client", usa o mesmo hook.)
// =============================================================================

import Link from "next/link";
import { usePathname } from "next/navigation";

import Nav from "@/components/Nav";

// Lista das páginas SEM cabeçalho. Quando a tela de login existir, é só
// acrescentar aqui: const ROTAS_PUBLICAS = ["/cadastro", "/login"];
const ROTAS_PUBLICAS = ["/cadastro"];

export default function Cabecalho() {
    // usePathname() devolve o endereço atual, sem o domínio. Exemplos:
    // em http://localhost:3000/cadastro → "/cadastro"; em /extrato → "/extrato".
    const pathname = usePathname();

    // .some() percorre a lista e devolve true se ALGUM item satisfaz a condição.
    // pathname.startsWith(rota) é true se o endereço COMEÇA com a rota.
    const ehPublica = ROTAS_PUBLICAS.some((rota) => pathname.startsWith(rota));

    // Um componente pode devolver null: significa "não desenhe nada".
    if (ehPublica) return null;

    // O JSX abaixo é EXATAMENTE o cabeçalho que estava no layout.tsx.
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

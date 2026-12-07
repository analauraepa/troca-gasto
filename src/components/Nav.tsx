"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
// [LOGOUT] Import novo: o botão "Sair" (src/components/BotaoLogout.tsx).
// "@/" é o atalho para a pasta src/ (definido em tsconfig.json, em "paths").
import BotaoLogout from "@/components/BotaoLogout";

// [CADASTRO] De propósito NÃO há link "Cadastro" aqui. Este menu é das páginas do
// app (para quem está logado). Cadastro é página pública: quem precisa dela ainda
// não tem conta. Ela continua acessível em /cadastro e, quando existir a tela de
// login, deve ser alcançada por um link "Não tem conta? Cadastre-se" dentro dela.
const links = [
    { href: "/", label: "Resumo" },
    { href: "/extrato", label: "Extrato" },
    { href: "/fatura", label: "Fatura" },
    { href: "/contas", label: "Contas" },
];

export default function Nav() {
    const pathname = usePathname();

    return (
        <nav className="flex w-full justify-between gap-1 text-sm font-semibold sm:w-auto sm:justify-start">
            {links.map(({ href, label }) => {
                const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                    <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`rounded-full px-3 py-2 sm:px-4 ${active ? "bg-teal-900 text-white" : "text-slate-600 hover:bg-teal-50 hover:text-teal-900"}`}>{label}</Link>
                );
            })}
            {/* [LOGOUT] Componente novo, depois dos links. Não é um <Link> porque
                sair não é "ir para outra página": é uma AÇÃO (encerrar a sessão). */}
            <BotaoLogout />
        </nav>
    );
}

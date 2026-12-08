"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CircleHelp, CreditCard, LayoutDashboard, ReceiptText } from "lucide-react";
// [LOGOUT] Import novo: o botão "Sair" (src/components/BotaoLogout.tsx).
// "@/" é o atalho para a pasta src/ (definido em tsconfig.json, em "paths").
import BotaoLogout from "@/components/BotaoLogout";
import Tutorial from "@/components/Tutorial";

// Login e cadastro são páginas públicas e não fazem parte deste menu do app.
const links = [
    { href: "/", label: "Resumo", Icon: LayoutDashboard },
    { href: "/extrato", label: "Extrato", Icon: ReceiptText },
    { href: "/fatura", label: "Fatura", Icon: CreditCard },
    { href: "/contas", label: "Contas", Icon: CalendarDays },
];

export default function Nav() {
    const pathname = usePathname();

    return (
        <nav aria-label="Navegação principal" className="flex w-full flex-wrap items-center justify-between gap-2 text-sm font-semibold sm:w-auto sm:justify-start">
            {/* ícones discretos e realce da rota atual facilitam a leitura do menu sem adicionar ruído. */}
            <div className="flex flex-wrap items-center gap-1">
                {links.map(({ href, label, Icon }) => {
                    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                    return (
                        <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 transition sm:rounded-full sm:px-4 ${active ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-100" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                            <Icon size={15} aria-hidden="true" />
                            {label}
                        </Link>
                    );
                })}
            </div>

            <div className="flex items-center gap-1">
                <Tutorial
                    triggerClassName="ml-1 size-9 rounded-full text-emerald-800 hover:bg-emerald-50 hover:text-emerald-950"
                    trigger={(
                        <>
                            <CircleHelp aria-hidden="true" />
                            <span className="sr-only">Abrir ajuda</span>
                        </>
                    )}
                />
                <BotaoLogout />
            </div>
        </nav>
    );
}

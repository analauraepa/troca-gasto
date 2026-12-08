"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp } from "lucide-react";

import Tutorial from "@/components/Tutorial";

const links = [
    { href: "/", label: "Resumo" },
    { href: "/extrato", label: "Extrato" },
    { href: "/fatura", label: "Fatura" },
    { href: "/contas", label: "Contas" },
];

export default function Nav() {
    const pathname = usePathname();

    return (
        <nav className="flex w-full items-center justify-between gap-1 text-sm font-semibold sm:w-auto sm:justify-start">
            <div className="flex items-center gap-1">
                {links.map(({ href, label }) => {
                    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                    return (
                        <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`rounded-full px-3 py-2 sm:px-4 ${active ? "bg-teal-900 text-white" : "text-slate-600 hover:bg-teal-50 hover:text-teal-900"}`}>{label}</Link>
                    );
                })}
            </div>

            <Tutorial
                triggerClassName="ml-1 size-9 rounded-full text-teal-800 hover:bg-teal-50 hover:text-teal-950"
                trigger={(
                    <>
                        <CircleHelp aria-hidden="true" />
                        <span className="sr-only">Abrir ajuda</span>
                    </>
                )}
            />
        </nav>
    );
}
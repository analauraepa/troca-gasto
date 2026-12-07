"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Nav from "./Nav";
const ROTAS_PUBLICAS = ["/cadastro"];

export default function Cabecalho() {
    const pathname = usePathname();
    const ehPublica = ROTAS_PUBLICAS.some((rota) => pathname.startsWith(rota));
    if (ehPublica) return null;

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
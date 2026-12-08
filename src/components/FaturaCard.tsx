import type { Fatura } from "../types/fatura.type";

export default function FaturaCard ({data,descricao,valor}:Fatura){
    return (
        <li className="surface-card grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3 transition hover:shadow-md sm:grid-cols-[6rem_8rem_1fr_auto] sm:px-5 sm:py-4">
            <span className="hidden text-sm text-slate-500 sm:block">{data}</span>
            <span className="hidden font-semibold text-emerald-800 sm:block">Nubank</span>
            <span className="font-semibold text-slate-900">{descricao}<span className="block text-xs font-normal text-slate-500 sm:hidden">Nubank · {data}</span></span>
            <span className="text-right font-bold text-slate-800">{valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
        </li>
    );
}
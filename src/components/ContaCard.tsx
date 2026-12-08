
import type { Conta } from "@/types/contaFixa.type";

type Props = {
    conta: Conta;
    onEditar: (conta: Conta) => void;
    onExcluir: (conta: Conta) => void;
    onAlternarPagamento: (conta: Conta) => void;
    desabilitado?: boolean;
};

export default function ContaCard({
    conta,
    onEditar,
    onExcluir,
    onAlternarPagamento,
    desabilitado = false
}: Props) {
    const { nome, valor, paga } = conta;

    return (
        <li className="surface-card flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 transition hover:shadow-md sm:flex-nowrap sm:px-5 sm:py-4">
            <span className={paga ? "h-2.5 w-2.5 rounded-full bg-emerald-400" : "h-2.5 w-2.5 rounded-full bg-rose-400"}></span>

            <span className="min-w-0 flex-1 font-semibold text-slate-900">
                {nome}
            </span>

            <span className="text-right font-bold text-slate-800 sm:w-28">
                {valor.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}
            </span>

            <div className="flex w-full items-center justify-between border-t border-slate-100 pt-3 sm:w-auto sm:gap-4 sm:border-0 sm:pt-0">
                <span className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => onEditar(conta)}
                        aria-label={`Editar ${nome}`}
                        disabled={desabilitado}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4"/>
                        </svg>
                    </button>

                    <button
                        type="button"
                        onClick={() => onExcluir(conta)}
                        aria-label={`Excluir ${nome}`}
                        disabled={desabilitado}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/>
                        </svg>
                    </button>
                </span>

                <button
                    type="button"
                    onClick={() => onAlternarPagamento(conta)}
                    aria-label={paga ? `Marcar ${nome} como não paga` : `Marcar ${nome} como paga`}
                    aria-pressed={paga}
                    disabled={desabilitado}
                    className={paga
                    ? "inline-flex w-28 items-center justify-center gap-1 rounded-full bg-emerald-50 py-2 text-sm font-bold text-emerald-800 ring-1 ring-emerald-200 transition hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    : "inline-flex w-28 items-center justify-center rounded-full bg-[#176b68] py-2 text-sm font-bold text-white transition hover:bg-[#125956] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"}
                >
                    {paga ? "Pago" : "Pagar"}

                    {paga && (
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <path d="M5 13l4 4L19 7"/>
                        </svg>
                    )}
                </button>
            </div>
        </li>
    );
}

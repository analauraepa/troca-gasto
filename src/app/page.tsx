'use client'

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { useExtrato } from '@/hooks/useExtrato';
import { useFatura } from '@/hooks/useFatura';
import Grafico from '@/components/Grafico';
import { listaContasFixas } from "@/services/contasFixas.service";

export default function ResumoPage() {
    const { data: extratos = [], isLoading: loadingExtrato } = useExtrato();
    const { data: faturas = [], isLoading: loadingFatura } = useFatura();
    // a lista vem do supabase, como na página de contas; staleTime zero pede uma atualização ao voltar ao resumo.
    const {
        data: contasFixas = [],
        isLoading: loadingContas,
        error: erroContas,
    } = useQuery({
        queryKey: ["contas-fixas"],
        queryFn: listaContasFixas,
        staleTime: 0,
    });

    if (loadingExtrato || loadingFatura || loadingContas) {
        return <p role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">Carregando seu resumo...</p>
    }

    const balanco = extratos.reduce((acc, extrato) => acc + extrato.valor, 0);

    const entradas = extratos.filter((extrato) => extrato.valor > 0).reduce((acc,extrato) => acc + extrato.valor, 0)

    const saidas = extratos.filter((extrato) => extrato.valor < 0).reduce((acc,extrato) => acc + extrato.valor, 0)

    const faturasMes = faturas.reduce((acc,fatura) => acc + fatura.valor, 0);
    // o cartão se chama "contas a pagar", então soma apenas contas que ainda não foram marcadas como pagas.
    const contasAPagar = contasFixas
        .filter((conta) => !conta.paga)
        .reduce((acc, conta) => acc + conta.valor, 0);

    return (
        <>
            {/* o painel escuro destaca o saldo e mantém os mesmos dados do resumo atual. */}
            <section className="flex flex-wrap items-end justify-between gap-6 rounded-2xl bg-[#123f4c] p-6 text-white shadow-sm sm:p-8">
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Olá, Usuário!</h1>
                <div className="sm:text-right">
                    <p className="text-sm font-medium text-emerald-100">Balanço do mês</p>
                    <p className="text-3xl font-extrabold text-emerald-300 sm:text-5xl">{balanco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
                </div>
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <section className="surface-card min-w-0 p-4 sm:p-6 lg:col-span-2">
                    <h2 className="mb-5 font-bold text-slate-900">Entradas, saídas e fatura</h2>
                    <Grafico extratos={extratos} faturas={faturas} />
                </section>

                <aside className="grid grid-cols-2 gap-3 lg:flex lg:flex-col lg:gap-4">
                    <Link href="/extrato" className="surface-card col-span-2 p-5 transition hover:border-emerald-200 hover:shadow-md sm:p-6 lg:col-span-1">
                        <h2 className="font-bold text-slate-900">Balanço do mês</h2>
                        <p className="mt-4 flex justify-between text-sm text-slate-600">
                            <span>Entradas</span>
                            <span className="font-bold text-emerald-600">{entradas.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
                        </p>
                        <p className="mt-2 flex justify-between text-sm text-slate-600">
                            <span>Saídas</span>
                            <span className="font-bold text-rose-600">{saidas.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
                        </p>
                    </Link>

                    <Link href="/fatura" className="surface-card p-5 transition hover:border-emerald-200 hover:shadow-md sm:p-6">
                        <h2 className="font-bold text-slate-900">Fatura do mês</h2>
                        <p className="mt-3 text-2xl font-extrabold text-[#176b68] sm:text-3xl">{faturasMes.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
                    </Link>

                    <Link href="/contas" className="surface-card p-5 transition hover:border-emerald-200 hover:shadow-md sm:p-6">
                        <h2 className="font-bold text-slate-900">Contas a pagar</h2>
                        <p className="mt-3 text-2xl font-extrabold text-[#176b68] sm:text-3xl">
                            {erroContas ? "—" : contasAPagar.toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL"
                            })}
                        </p>
                    </Link>
                </aside>
            </div>
            {erroContas && (
                <p role="alert" className="mt-4 text-sm text-rose-700">
                    Não foi possível atualizar o total das contas fixas.
                </p>
            )}
        </>
    );
}
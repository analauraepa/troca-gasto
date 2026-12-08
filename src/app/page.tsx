'use client'

import Link from "next/link";

import { useExtrato } from '@/hooks/useExtrato';
import { useFatura } from '@/hooks/useFatura';
import Grafico from '@/components/Grafico';

import contasJson from "@/data/contas.data.json";
import type { Conta } from "@/types/conta.type";

const contas: Conta[] = contasJson;

export default function ResumoPage() {
    const { data: extratos = [], isLoading: loadingExtrato } = useExtrato();
    const { data: faturas = [], isLoading: loadingFatura } = useFatura();

    if (loadingExtrato || loadingFatura) {
        return <p>Carregando...</p>
    }

    const balanco = extratos.reduce((acc, extrato) => acc + extrato.valor, 0);

    const entradas = extratos.filter((extrato) => extrato.valor > 0).reduce((acc,extrato) => acc + extrato.valor, 0)

    const saidas = extratos.filter((extrato) => extrato.valor < 0).reduce((acc,extrato) => acc + extrato.valor, 0)

    const faturasMes = faturas.reduce((acc,fatura) => acc + fatura.valor, 0);

    return (
        <>
            <section className="flex flex-wrap items-end justify-between gap-6 rounded-3xl bg-teal-950 p-6 text-white sm:p-8">
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Olá, Usuário!</h1>
                <div className="sm:text-right">
                    <p className="text-sm font-medium text-teal-200">Balanço do mês</p>
                    <p className="text-3xl font-extrabold text-lime-300 sm:text-5xl">{balanco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
                </div>
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <section className="hidden rounded-3xl bg-white p-6 ring-1 ring-slate-200 md:block lg:col-span-2">
                    <h2 className="mb-5 font-bold text-teal-950">Entradas, saídas e fatura</h2>
                    <Grafico extratos={extratos} faturas={faturas} />
                </section>

                <aside className="grid grid-cols-2 gap-3 lg:flex lg:flex-col lg:gap-4">
                    <Link href="/extrato" className="col-span-2 rounded-3xl bg-white p-5 ring-1 ring-slate-200 transition hover:ring-teal-700 sm:p-6 lg:col-span-1">
                        <h2 className="font-bold text-teal-950">Balanço do mês</h2>
                        <p className="mt-4 flex justify-between text-sm text-slate-600">
                            <span>Entradas</span>
                            <span className="font-bold text-emerald-600">{entradas.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
                        </p>
                        <p className="mt-2 flex justify-between text-sm text-slate-600">
                            <span>Saídas</span>
                            <span className="font-bold text-rose-600">{saidas.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
                        </p>
                    </Link>

                    <Link href="/fatura" className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 transition hover:ring-teal-700 sm:p-6">
                        <h2 className="font-bold text-teal-950">Fatura do mês</h2>
                        <p className="mt-3 text-2xl font-extrabold text-teal-900 sm:text-3xl">{faturasMes.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
                    </Link>

                    <Link href="/contas" className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 transition hover:ring-teal-700 sm:p-6">
                        <h2 className="font-bold text-teal-950">Contas a pagar</h2>
                        <p className="mt-3 text-2xl font-extrabold text-teal-900 sm:text-3xl">{contas.filter((conta) => conta.pago === false).reduce((acc,conta) => acc + conta.valor,0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
                    </Link>
                </aside>
            </div>
        </>
    );
}
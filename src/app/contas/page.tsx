
"use client";

import { useEffect, useState } from "react";
import type { Conta } from "@/types/contaFixa.type";
import ContaCard from "@/components/ContaCard";
import { listaContasFixas } from "@/services/contasFixas.service";
import FormContaFixa from "@/components/FormContaFixa";

export default function ContasPage() {
    const [contas, setContas] = useState<Conta[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    useEffect(() => {
        async function carregarContas() {
            try {
                setErro("");
                const dados = await listaContasFixas();
                setContas(dados);
            } catch (error) {
                console.error(error);
                setErro("Não foi possível carregar suas contas.");
            } finally {
                setCarregando(false);
            }
        }

        carregarContas();
    }, []);

    const contasAPagar = contas
        .filter((conta) => !conta.paga)
        .reduce((acc, conta) => acc + conta.valor, 0);

    return (
        <>
            <section className="flex flex-wrap items-end justify-between gap-6 rounded-3xl bg-gradient-to-br from-teal-900 to-teal-700 p-5 text-white shadow-sm">
                <h1 className="text-3xl font-extrabold">Minhas contas</h1>

                <div className="sm:text-right">
                    <p className="mt-6 text-sm text-white/75">Contas a pagar</p>
                    <p className="text-3xl font-extrabold">
                        {contasAPagar.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL"
                        })}
                    </p>
                </div>
            </section>

            <div className="mb-3 mt-10 flex items-center gap-2">
                <h2 className="text-lg font-bold text-teal-950">Contas</h2>

                <button
                    type="button"
                    aria-label="Adicionar Conta"
                    onClick={() => setMostrarFormulario(true)}
                    className="cursor-pointer rounded-lg p-1 text-teal-800 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <path d="M12 5v14M5 12h14"/>
                    </svg>
                </button>
            </div>

            {mostrarFormulario && (<FormContaFixa onSucesso = {(novaConta) => {setContas((contasAtuais) => [...contasAtuais, novaConta]);
                setMostrarFormulario(false);
            }}
            onCancelar={() => setMostrarFormulario(false)}
            />
            )}

            {carregando && <p>Carregando contas...</p>}

            {erro && <p className="text-red-600">{erro}</p>}

            {!carregando && !erro && contas.length === 0 && (
                <p>Nenhuma conta cadastrada.</p>
            )}

            {!carregando && !erro && (
                <ul className="mt-6 space-y-3">
                    {contas.map((conta) => (
                        <ContaCard key={conta.id} {...conta} />
                    ))}
                </ul>
            )}
        </>
    );
}

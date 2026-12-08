
"use client";

import { useEffect, useState } from "react";
import type { Conta } from "@/types/contaFixa.type";
import ContaCard from "@/components/ContaCard";
import { createClient } from "@/lib/client";
import {
    alterarPagamentoContaFixa,
    excluirContaFixa,
    listaContasFixas
} from "@/services/contasFixas.service";
import FormContaFixa from "@/components/FormContaFixa";
import { useRouter } from "next/navigation";

export default function ContasPage() {
    const router = useRouter();
    const [contas, setContas] = useState<Conta[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [erroAcao, setErroAcao] = useState("");
    const [acaoEmAndamento, setAcaoEmAndamento] = useState(false);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [contaSelecionada, setContaSelecionada] = useState<Conta | null>(null);

    useEffect(() => {
        // impede que uma resposta atrasada altere o estado se a pessoa sair da página antes do fim da consulta.
        let cancelled = false;

        async function carregarContas() {
            let redirecionando = false;

            try {
                setErro("");

                // primeiro confirma se existe uma sessão; a lista de contas só pode ser buscada para alguém conectado.
                const { data: { session }, error: erroSessao } = await createClient().auth.getSession();

                if (erroSessao) throw erroSessao;

                if (!session) {
                    // guarda /contas em "next" para que, depois do login, a pessoa possa voltar para cá.
                    redirecionando = true;
                    router.replace(`/login?next=${encodeURIComponent("/contas")}`);
                    return;
                }

                // com a sessão confirmada, o serviço busca no supabase apenas as contas deste usuário.
                const dados = await listaContasFixas();
                if (!cancelled) setContas(dados);
            } catch (error) {
                // o erro do supabase pode aparecer como "{}" no console; transformar nome e mensagem em texto
                // deixa visível a causa real, por exemplo, tabela ausente ou falha de permissão.
                const detalhe = error instanceof Error
                    ? `${error.name}: ${error.message}`
                    : JSON.stringify(error);
                console.error(`Erro ao carregar contas fixas: ${detalhe}`);
                // a tela mostra uma mensagem simples, enquanto o console mantém o detalhe para diagnóstico.
                if (!cancelled) setErro("Não foi possível carregar suas contas.");
            } finally {
                // durante o redirecionamento, não encerramos o estado de carregamento da página antiga.
                if (!cancelled && !redirecionando) setCarregando(false);
            }
        }

        void carregarContas();

        return () => {
            cancelled = true;
        };
    }, [router]);

    async function handleExcluir(conta: Conta) {
        if (!window.confirm(`Deseja excluir a conta "${conta.nome}"?`)) return;

        setErroAcao("");
        setAcaoEmAndamento(true);

        try {
            await excluirContaFixa(conta.id);
            setContas((contasAtuais) =>
                contasAtuais.filter((contaAtual) => contaAtual.id !== conta.id)
            );
        } catch (error) {
            console.error(error);
            setErroAcao("Não foi possível excluir a conta. Tente novamente.");
        } finally {
            setAcaoEmAndamento(false);
        }
    }

    async function handleAlternarPagamento(conta: Conta) {
        setErroAcao("");
        setAcaoEmAndamento(true);

        try {
            const contaAtualizada = await alterarPagamentoContaFixa(conta.id, !conta.paga);
            setContas((contasAtuais) =>
                contasAtuais.map((contaAtual) =>
                    contaAtual.id === contaAtualizada.id ? contaAtualizada : contaAtual
                )
            );
        } catch (error) {
            console.error(error);
            setErroAcao("Não foi possível atualizar o pagamento. Tente novamente.");
        } finally {
            setAcaoEmAndamento(false);
        }
    }

    const contasAPagar = contas
        .filter((conta) => !conta.paga)
        .reduce((acc, conta) => acc + conta.valor, 0);

    return (
        <>
            {/* o total ganha destaque sem depender de um gradiente forte. */}
            <section className="flex flex-wrap items-end justify-between gap-6 rounded-2xl bg-[#123f4c] p-5 text-white shadow-sm sm:p-6">
                <h1 className="text-3xl font-extrabold">Minhas contas</h1>

                <div className="sm:text-right">
                    <p className="mt-2 text-sm text-emerald-100 sm:mt-6">Contas a pagar</p>
                    <p className="text-3xl font-extrabold text-emerald-300">
                        {contasAPagar.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL"
                        })}
                    </p>
                </div>
            </section>

            <div className="mb-3 mt-8 flex items-center justify-between gap-3 sm:mt-10">
                <h2 className="text-lg font-bold text-slate-900">Contas</h2>

                <button
                    type="button"
                    aria-label="Adicionar conta"
                    onClick={() => {setContaSelecionada(null); setMostrarFormulario(true);}}
                    disabled={carregando || Boolean(erro) || acaoEmAndamento || mostrarFormulario}
                    className="grid size-10 cursor-pointer place-items-center rounded-xl border border-emerald-100 bg-white text-emerald-800 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <path d="M12 5v14M5 12h14"/>
                    </svg>
                </button>
            </div>

            {mostrarFormulario && (
                <FormContaFixa
                    conta={contaSelecionada}
                    onSucesso={(contaSalva) => {
                        if (contaSelecionada) {
                            setContas((contasAtuais) =>
                                contasAtuais.map((conta) =>
                                    conta.id === contaSalva.id ? contaSalva : conta
                                )
                            );
                        } else {
                            setContas((contasAtuais) => [...contasAtuais, contaSalva]);
                        }

                        setMostrarFormulario(false);
                        setContaSelecionada(null);
                    }}
                    onCancelar={() => {
                        setMostrarFormulario(false);
                        setContaSelecionada(null);
                    }}
                />
            )}

            {erroAcao && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{erroAcao}</p>}
            {acaoEmAndamento && <p role="status" className="text-sm text-slate-600">Atualizando conta...</p>}

            {carregando && <p role="status" className="text-sm text-slate-600">Carregando contas...</p>}

            {erro && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{erro}</p>}

            {!carregando && !erro && contas.length === 0 && (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">Nenhuma conta cadastrada.</p>
            )}

            {!carregando && !erro && (
                <ul className="mt-6 space-y-3">
                    {contas.map((conta) => (
                    <ContaCard key={conta.id} conta={conta} onEditar={(conta) => {setContaSelecionada(conta); setMostrarFormulario(true);
                        }}
                        onExcluir={handleExcluir}
                        onAlternarPagamento={handleAlternarPagamento}
                        desabilitado={acaoEmAndamento || mostrarFormulario}
                    />
                    ))}
                </ul>
            )}
        </>
    );
}

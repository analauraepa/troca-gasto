
"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contaFixaSchema, type ContaFixaFormData } from "@/lib/contaFixa.schema";
import { adicionarContaFixa, editarContaFixa } from "@/services/contasFixas.service";
import type { Conta } from "@/types/contaFixa.type";

//Neste arquivo é definido o formulário de cadastro e edição de contas fixas.
//Também é definido o calendário para seleção da data de vencimento da conta fixa e formato do valor monetário.
//Foi utilizado o react-hook-form para gerenciar o estado do formulário e a validação dos campos

type Props = { conta?: Conta | null; onSucesso?: (conta: Conta) => void; onCancelar?: () => void;
};

const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function formatarValorBR(valor: number) {
    return new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(valor);
}

function formatarDataISO(data: Date) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

function converterDataISO(valor: string) {
    const correspondencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
    if (!correspondencia) return null;

    const ano = Number(correspondencia[1]);
    const mes = Number(correspondencia[2]);
    const dia = Number(correspondencia[3]);
    const data = new Date(ano, mes - 1, dia);

    if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) {
        return null;
    }

    return data;
}

function formatarDataBR(valor: string) {
    const data = converterDataISO(valor);
    return data
        ? new Intl.DateTimeFormat("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }).format(data)
        : "";
}

export default function FormularioContaFixa({conta, onSucesso, onCancelar}: Props) {
    const [aviso, setAviso] = useState<{ok: Boolean; mensagem: string;} | null>(null);
    const [calendarioAberto, setCalendarioAberto] = useState(false);
    const [mesExibido, setMesExibido] = useState(() => {
        const hoje = new Date();
        return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    });
    const calendarioRef = useRef<HTMLDivElement>(null);
    const vencimentoButtonRef = useRef<HTMLButtonElement>(null);
    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors, isSubmitting }
    } = useForm<{ nome: string; valor: string; vencimento: string }, any, ContaFixaFormData>({
        resolver: zodResolver(contaFixaSchema),
        mode: "onTouched",
        defaultValues: { nome: "", valor: "", vencimento: "" }
    });
    const valorInput = register("valor");
    const vencimentoInput = register("vencimento");
    const vencimento = watch("vencimento");
    const dataSelecionada = converterDataISO(vencimento);
    const anoExibido = mesExibido.getFullYear();
    const mesExibidoIndex = mesExibido.getMonth();
    const primeiroDiaDoMes = new Date(anoExibido, mesExibidoIndex, 1).getDay();
    const quantidadeDiasNoMes = new Date(anoExibido, mesExibidoIndex + 1, 0).getDate();
    const diasDoCalendario: (number | null)[] = [
        ...Array.from({ length: primeiroDiaDoMes }, () => null),
        ...Array.from({ length: quantidadeDiasNoMes }, (_, index) => index + 1)
    ];
    const hojeISO = formatarDataISO(new Date());
    const tituloMes = new Intl.DateTimeFormat("pt-BR", {
        month: "long",
        year: "numeric"
    }).format(mesExibido);
    const tituloMesFormatado = tituloMes.charAt(0).toLocaleUpperCase("pt-BR") + tituloMes.slice(1);

    useEffect(() => {
        if (!calendarioAberto) return;

        function fecharAoClicarFora(event: PointerEvent) {
            if (event.target instanceof Node && !calendarioRef.current?.contains(event.target)) {
                setCalendarioAberto(false);
            }
        }

        function fecharComEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setCalendarioAberto(false);
                vencimentoButtonRef.current?.focus();
            }
        }

        document.addEventListener("pointerdown", fecharAoClicarFora);
        document.addEventListener("keydown", fecharComEscape);

        return () => {
            document.removeEventListener("pointerdown", fecharAoClicarFora);
            document.removeEventListener("keydown", fecharComEscape);
        };
    }, [calendarioAberto]);
    

useEffect(() => {
    if (conta) {
        reset({nome: conta.nome, valor: formatarValorBR(conta.valor), vencimento: conta.vencimento});
    } else {
        reset({nome: "", valor: "", vencimento: ""});
        }
    }, [conta, reset]);

        function alternarCalendario() {
            if (!calendarioAberto) {
                const dataBase = dataSelecionada ?? new Date();
                setMesExibido(new Date(dataBase.getFullYear(), dataBase.getMonth(), 1));
            }
            setCalendarioAberto((aberto) => !aberto);
        }

    function selecionarData(data: Date) {
            setValue(
                "vencimento",
                formatarDataISO(data),
                { shouldDirty: true, shouldTouch: true, shouldValidate: true }
            );
            setCalendarioAberto(false);
        }

async function aoEnviar(dados: ContaFixaFormData) {
    setAviso(null);
    try {
        let resultado: Conta;
        if (conta) {
            resultado = await editarContaFixa(conta.id, dados);
        } else {
            resultado = await adicionarContaFixa(dados);
        }
        setAviso({ok: true, mensagem: conta ? "Conta atualizada com sucesso!" : "Conta cadastrada com sucesso!"    
        });
        onSucesso?.(resultado);
        if (!conta) {
            reset({nome: "", valor: "", vencimento:""});  
        }
    } catch (err) {
        console.error(err);
        setAviso({
            ok: false,
            mensagem: "Não foi possível salvar a conta. Tente novamente."
        });
    }
}
return (
        <form onSubmit={handleSubmit(aoEnviar)} noValidate className="space-y-4">

            <div>
                <label htmlFor="nome" className="mb-1 block text-sm font-semibold text-teal-950">
                    Nome da conta
                </label>

                <input
                    id="nome"
                    type="text"
                    placeholder="Ex.: Cagepa"
                    {...register("nome")}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-800 outline-none focus:ring-2 focus:ring-teal-700"
                />

                {errors.nome && (
                    <p className="mt-1 text-sm text-rose-600">
                        {errors.nome.message}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor="valor" className="mb-1 block text-sm font-semibold text-teal-950">
                    Valor
                </label>

                <div className="relative">
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-semibold text-slate-500">
                        R$
                    </span>
                    <input
                        id="valor"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="0,00"
                        {...valorInput}
                        onBlur={(event) => {
                            valorInput.onBlur(event);
                            const resultado = contaFixaSchema.shape.valor.safeParse(event.currentTarget.value);

                            if (resultado.success) {
                                setValue("valor", formatarValorBR(resultado.data), { shouldValidate: true });
                            }
                        }}
                        className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-12 pr-4 text-slate-800 outline-none transition hover:border-teal-500 focus:border-teal-700 focus:ring-2 focus:ring-teal-700"
                    />
                </div>

                {errors.valor && (
                    <p className="mt-1 text-sm text-rose-600">
                        {errors.valor.message}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor="vencimento" className="mb-1 block text-sm font-semibold text-teal-950">
                    Data de vencimento
                </label>

                <div ref={calendarioRef} className="relative">
                    <input type="hidden" {...vencimentoInput} />
                    <button
                        id="vencimento"
                        ref={vencimentoButtonRef}
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={calendarioAberto}
                        aria-controls="calendario-vencimento"
                        aria-invalid={errors.vencimento ? true : undefined}
                        aria-describedby={errors.vencimento ? "vencimento-erro" : undefined}
                        onClick={alternarCalendario}
                        className={`flex w-full items-center justify-between rounded-xl border bg-white px-4 py-2.5 text-left outline-none transition hover:border-teal-500 focus:border-teal-700 focus:ring-2 focus:ring-teal-700 ${
                            errors.vencimento ? "border-rose-400" : "border-slate-300"
                        }`}
                    >
                        <span className={vencimento ? "text-slate-800" : "text-slate-400"}>
                            {formatarDataBR(vencimento) || "Selecionar data"}
                        </span>
                        <svg className="h-5 w-5 text-teal-800" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <rect x="3" y="5" width="18" height="16" rx="2"/>
                            <path d="M16 3v4M8 3v4M3 11h18"/>
                        </svg>
                    </button>

                    {calendarioAberto && (
                        <div
                            id="calendario-vencimento"
                            role="dialog"
                            aria-label="Selecionar data de vencimento"
                            className="absolute left-0 top-full z-30 mt-2 w-[280px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-900/10"
                        >
                            <div className="mb-2 flex items-center justify-between">
                                <button
                                    type="button"
                                    aria-label="Mês anterior"
                                    onClick={() => setMesExibido(new Date(anoExibido, mesExibidoIndex - 1, 1))}
                                    className="grid h-8 w-8 place-items-center rounded-full text-teal-800 transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-700"
                                >
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="m15 18-6-6 6-6"/>
                                    </svg>
                                </button>

                                <p aria-live="polite" className="text-sm font-bold text-teal-950">
                                    {tituloMesFormatado}
                                </p>

                                <button
                                    type="button"
                                    aria-label="Próximo mês"
                                    onClick={() => setMesExibido(new Date(anoExibido, mesExibidoIndex + 1, 1))}
                                    className="grid h-8 w-8 place-items-center rounded-full text-teal-800 transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-700"
                                >
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="m9 18 6-6-6-6"/>
                                    </svg>
                                </button>
                            </div>

                            <div className="grid grid-cols-7 gap-y-1 text-center">
                                {DIAS_DA_SEMANA.map((dia, index) => (
                                    <span key={`${dia}-${index}`} className="py-1 text-[11px] font-semibold text-slate-500">
                                        {dia}
                                    </span>
                                ))}

                                {diasDoCalendario.map((dia, index) => {
                                    if (dia === null) {
                                        return <span key={`vazio-${index}`} aria-hidden="true"/>;
                                    }

                                    const data = new Date(anoExibido, mesExibidoIndex, dia);
                                    const dataISO = formatarDataISO(data);
                                    const selecionada = dataISO === vencimento;
                                    const hoje = dataISO === hojeISO;

                                    return (
                                        <button
                                            key={dataISO}
                                            type="button"
                                            aria-label={new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(data)}
                                            aria-pressed={selecionada}
                                            onClick={() => selecionarData(data)}
                                            className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-xs transition focus:outline-none focus:ring-2 focus:ring-teal-700 ${
                                                selecionada
                                                    ? "bg-teal-900 font-bold text-white hover:bg-teal-800"
                                                    : hoje
                                                        ? "font-bold text-teal-900 ring-1 ring-teal-700 hover:bg-teal-50"
                                                        : "text-slate-700 hover:bg-teal-50 hover:text-teal-900"
                                            }`}
                                        >
                                            {dia}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-2 border-t border-slate-100 pt-2 text-right">
                                <button
                                    type="button"
                                    onClick={() => selecionarData(new Date())}
                                    className="rounded-lg px-2 py-1 text-xs font-bold text-teal-800 transition hover:bg-teal-50"
                                >
                                    Hoje
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {errors.vencimento && (
                    <p id="vencimento-erro" className="mt-1 text-sm text-rose-600">
                        {errors.vencimento.message}
                    </p>
                )}
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-teal-900 px-5 py-3 font-bold text-white transition hover:bg-teal-800 disabled:opacity-50"
                >
                    {isSubmitting
                        ? "Salvando..."
                        : conta
                            ? "Salvar alterações"
                            : "Cadastrar conta"}
                </button>

                {onCancelar && (
                    <button
                        type="button"
                        onClick={onCancelar}
                        className="rounded-xl border border-slate-300 px-5 py-3 font-bold text-slate-700 hover:bg-slate-100"
                    >
                        Cancelar
                    </button>
                )}
            </div>

            {aviso && (
                <p
                    role="status"
                    className={aviso.ok ? "text-teal-700" : "text-rose-600"}
                >
                    {aviso.mensagem}
                </p>
            )}

        </form>
    );
}
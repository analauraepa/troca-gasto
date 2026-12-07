
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contaFixaSchema, type ContaFixaFormData } from "@/lib/contaFixa.schema";
import { adicionarContaFixa, editarContaFixa } from "@/services/contasFixas.service";
import type { Conta } from "@/types/contaFixa.type";

type Props = { conta?: Conta | null; onSucesso?: (conta: Conta) => void; onCancelar?: () => void;
};

export default function FormularioContaFixa({conta, onSucesso, onCancelar}: Props) {
    const [aviso, setAviso] = useState<{ok: Boolean; mensagem: string;} | null>(null);
    const {register, handleSubmit, reset, formState: { errors, isSubmitting }} = useForm<{ nome: string; valor: unknown; vencimento: string }, any, ContaFixaFormData>({
    resolver: zodResolver(contaFixaSchema), mode: "onTouched", defaultValues: {nome: "", valor: 0, vencimento: ""}
});
    

useEffect(() => {
    if (conta) {
        reset({nome: conta.nome, valor: conta.valor, vencimento: conta.vencimento});
    } else {
        reset({nome: "", valor: 0, vencimento: ""});
        }
    }, [conta, reset]);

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
            reset({nome: "", valor: 0, vencimento:""});  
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

                <input
                    id="valor"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0,00"
                    {...register("valor", { valueAsNumber: true })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-800 outline-none focus:ring-2 focus:ring-teal-700"
                />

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

                <input
                    id="vencimento"
                    type="date"
                    {...register("vencimento")}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-800 outline-none focus:ring-2 focus:ring-teal-700"
                />

                {errors.vencimento && (
                    <p className="mt-1 text-sm text-rose-600">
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
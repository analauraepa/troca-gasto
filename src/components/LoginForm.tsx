"use client";
// Formulário de login. Mesma ideia do CadastroForm: validação no schema (Zod),
// chamada ao Supabase no service, e aqui só a tela.
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginSchema, type LoginFormData } from "@/lib/login.schema";
import { caminhoSeguro } from "@/lib/redirect";
import { entrar } from "@/services/login.service";

type CampoProps = React.ComponentProps<"input"> & { label: string; erro?: string };

function Campo({ label, erro, id, ...inputProps }: CampoProps) {
    return (
        <div className="mb-4">
            <label htmlFor={id} className="mb-1 block text-sm font-semibold text-teal-950">{label}</label>
            <input
                id={id}
                aria-invalid={erro ? true : undefined}
                aria-describedby={erro ? `${id}-erro` : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-2.5 text-slate-800 outline-none transition focus:ring-2 focus:ring-teal-700 ${erro ? "border-rose-400" : "border-slate-300"}`}
                {...inputProps}
            />
            {erro && <p id={`${id}-erro`} className="mt-1 text-sm text-rose-600">{erro}</p>}
        </div>
    );
}

export default function LoginForm() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const searchParams = useSearchParams();

    // para onde ir depois de entrar (o proxy.ts coloca em ?next= a página que a pessoa tentou abrir)
    const destino = caminhoSeguro(searchParams.get("next"));

    // ?erro=link vem do /auth/callback quando o link do e-mail não conseguiu abrir a sessão
    const avisoInicial = searchParams.get("erro") === "link"
        ? { ok: false, mensagem: "Não foi possível abrir a sessão pelo link. Se você já confirmou o e-mail, entre com sua senha." }
        : null;

    const [aviso, setAviso] = useState<{ ok: boolean; mensagem: string } | null>(avisoInicial);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        mode: "onTouched",
    });

    async function aoEnviar(dados: LoginFormData) {
        setAviso(null);
        try {
            const resultado = await entrar(dados);
            if (!resultado.ok) {
                setAviso(resultado);
                return;
            }
            // limpa o cache: nada da sessão anterior pode aparecer para esta pessoa
            queryClient.clear();
            router.replace(destino);
            router.refresh();
        } catch (err) {
            console.error(err);
            setAviso({ ok: false, mensagem: "Ocorreu um erro inesperado. Tente novamente." });
        }
    }

    return (
        <>
            <form onSubmit={handleSubmit(aoEnviar)} noValidate>
                <Campo id="email" label="E-mail" type="email" autoComplete="email" erro={errors.email?.message} {...register("email")} />
                <Campo id="senha" label="Senha" type="password" autoComplete="current-password" erro={errors.senha?.message} {...register("senha")} />

                <button type="submit" disabled={isSubmitting}
                    className="w-full cursor-pointer rounded-xl bg-teal-900 px-4 py-3 font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50">
                    {isSubmitting ? "Entrando..." : "Entrar"}
                </button>
            </form>

            {aviso && (
                <p role="status" className={`mt-4 text-sm ${aviso.ok ? "text-teal-700" : "text-rose-600"}`}>{aviso.mensagem}</p>
            )}
        </>
    );
}

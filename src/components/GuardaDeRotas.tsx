"use client";

// No GitHub Pages o site é ESTÁTICO (output: "export"): não existe servidor, então o proxy.ts
// não roda lá. Este componente faz a mesma proteção, mas NO NAVEGADOR: antes de mostrar uma
// página privada, confere se existe uma sessão do Supabase; se não existir, redireciona.
//
// Importante: isto protege as TELAS (experiência do usuário). A proteção real dos DADOS
// continua sendo o RLS do banco: sem sessão válida, o Supabase não devolve nada.

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { createClient } from "@/lib/client";

// mesmas rotas públicas do proxy.ts. Qualquer outra rota é tratada como PRIVADA.
// (assim, uma página nova criada no futuro já nasce protegida)
const ROTAS_PUBLICAS = ["/bem-vindo", "/login", "/cadastro"];

// com trailingSlash: true o pathname pode vir como "/extrato/"; tiramos a barra final.
function normalizar(pathname: string) {
    return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function ehPublica(pathname: string) {
    return ROTAS_PUBLICAS.some((rota) => pathname === rota || pathname.startsWith(`${rota}/`));
}

export default function GuardaDeRotas({ children }: { children: React.ReactNode }) {
    const pathname = normalizar(usePathname());
    const router = useRouter();
    const publica = ehPublica(pathname);

    // null = ainda não sabemos; true = tem sessão; false = não tem sessão.
    const [logado, setLogado] = useState<boolean | null>(null);

    useEffect(() => {
        const supabase = createClient();
        let cancelado = false;

        async function verificar() {
            // getSession() lê a sessão guardada no navegador (rápido, sem ir à internet)
            // e renova o token sozinho se ele estiver vencido.
            const { data: { session } } = await supabase.auth.getSession();
            if (cancelado) return;

            const temSessao = session !== null;
            setLogado(temSessao);

            if (!temSessao && !publica) {
                // visitante na página inicial vai conhecer o app; nas outras, vai ao login
                // e o "next" guarda a página pedida para voltar a ela depois de entrar.
                if (pathname === "/") {
                    router.replace("/bem-vindo");
                } else {
                    const destino = `${pathname}${window.location.search}`;
                    router.replace(`/login?next=${encodeURIComponent(destino)}`);
                }
            } else if (temSessao && publica) {
                // quem já entrou não precisa ver bem-vindo, login ou cadastro
                router.replace("/");
            }
        }

        verificar();

        // reage a login/logout em tempo real (inclusive em outra aba do navegador).
        // atenção: aqui dentro só atualizamos estado; chamar funções do supabase neste callback pode travar.
        const { data: { subscription } } = supabase.auth.onAuthStateChange((evento, session) => {
            setLogado(session !== null);
            if (evento === "SIGNED_OUT" && !publica) router.replace("/bem-vindo");
        });

        return () => {
            cancelado = true;
            subscription.unsubscribe();
        };
    }, [pathname, publica, router]);

    // páginas públicas aparecem na hora.
    if (publica) return <>{children}</>;

    // páginas privadas só aparecem com sessão confirmada. Enquanto isso (ou durante o
    // redirecionamento) mostramos um aviso, para o conteúdo privado nunca "piscar" na tela
    // e para as buscas de dados (useExtrato, useFatura...) nem chegarem a disparar.
    if (logado !== true) {
        return (
            <p role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
                Verificando seu acesso...
            </p>
        );
    }

    return <>{children}</>;
}
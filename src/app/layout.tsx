import type { Metadata } from "next";
// [CABECALHO] Imports de Link e Nav removidos: agora moram em Cabecalho.tsx.
// Importamos o componente novo, que desenha o cabeçalho (ou nada, em páginas públicas).
import Cabecalho from "@/components/Cabecalho";
import { Manrope, Geist } from "next/font/google";
import "./globals.css";
import QueryProvider from '@/providers/QueryProvider';
import { cn } from "@/lib/utils";
import GuardaDeRotas from "@/components/GuardaDeRotas";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const manrope = Manrope({
    variable: "--font-manrope",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: {default: "Troca-Gasto",template: "%s · Troca-Gasto"},
    description: "Controle suas contas, bancos e cartões em um só lugar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="pt-BR" className={cn("h-full", "antialiased", manrope.variable, "font-sans", geist.variable)}>
            <body className="flex min-h-full flex-col bg-slate-100 font-[family-name:var(--font-manrope)] text-slate-800">
                {/* [CABECALHO] Antes: o <header> inteiro estava escrito aqui.
                    Agora: uma linha. A regra "esconder em /cadastro" está em Cabecalho.tsx. */}
                <Cabecalho />

                <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                    <QueryProvider>
                        <GuardaDeRotas>{children}</GuardaDeRotas>
                    </QueryProvider>
                </main>
            </body>
        </html>
    );
}

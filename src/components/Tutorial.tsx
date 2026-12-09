'use client'

import Image from 'next/image'
import { useEffect, useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'

type TutorialProps = {
    open?: boolean
    onOpenChange?: (open: boolean) => void
    trigger?: ReactNode
    triggerClassName?: string
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const etapas = [
    {
        src: `${basePath}/passo1.png`,
        alt: 'Tutorial: primeira etapa',
        legenda: 'Comece adicionando um extrato na aba "Extrato". Certifique-se de que é um extrato Nubank no formato .csv',
    },
    {
        src: `${basePath}/passo2.png`,
        alt: 'Tutorial: segunda etapa',
        legenda: 'Você também pode fazer o upload de uma fatura na aba "Fatura". Certifique-se de que é uma fatura Nubank no formato .csv',
    },
    {
        src: `${basePath}/passo3.png`,
        alt: 'Tutorial: terceira etapa',
        legenda: 'Na aba "Contas", é possível adicionar contas fixas como água, luz e internet.',
    },
    {
        src: `${basePath}/passo4.png`,
        alt: 'Tutorial: quarta etapa',
        legenda: 'Agora você pode conferir uma visão geral das suas finanças na página inicial!',
    },
]

export default function Tutorial({ open, onOpenChange, trigger, triggerClassName }: TutorialProps) {
    const [etapaAtual, setEtapaAtual] = useState(0)
    const [abertoInterno, setAbertoInterno] = useState(false)

    const aberto = open ?? abertoInterno

    useEffect(() => {
        if (open === false) setEtapaAtual(0)
    }, [open])

    function handleOpenChange(nextOpen: boolean) {
        setAbertoInterno(nextOpen)
        onOpenChange?.(nextOpen)
        if (!nextOpen) setEtapaAtual(0)
    }

    function avancar() {
        if (etapaAtual === etapas.length - 1) {
            handleOpenChange(false)
            return
        }

        setEtapaAtual((etapa) => etapa + 1)
    }

    const etapa = etapas[etapaAtual]
    const ultimaEtapa = etapaAtual === etapas.length - 1

    return (
        <Dialog open={aberto} onOpenChange={handleOpenChange}>
            {open === undefined && (
                <DialogTrigger render={<Button variant="ghost" size="icon-sm" className={triggerClassName} />}>
                    {trigger ?? 'Abrir tutorial'}
                </DialogTrigger>
            )}

            <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0 sm:max-w-2xl">
                <DialogHeader className="px-6 pt-6">
                    <DialogTitle>Guia rápido</DialogTitle>
                </DialogHeader>

                <div className="px-6 py-5">
                    <div className="mb-4 flex items-center gap-2" aria-label={`Etapa ${etapaAtual + 1} de ${etapas.length}`}>
                        {etapas.map((_, index) => (
                            <span
                                key={index}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                    index <= etapaAtual ? 'bg-emerald-700' : 'bg-slate-200'
                                }`}
                                aria-hidden="true"
                            />
                        ))}
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <Image
                            src={etapa.src}
                            alt={etapa.alt}
                            width={960}
                            height={540}
                            className="h-auto w-full object-contain"
                            priority={etapaAtual === 0}
                        />
                    </div>

                    <div className="min-h-12 py-3" aria-live="polite">
                        <p className="text-sm leading-relaxed text-slate-600">
                            {etapa.legenda}
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        size="default"
                        className="mb-2 h-9 border-slate-300 bg-white px-4 text-slate-800 hover:border-emerald-200 hover:bg-emerald-50 hover:text-slate-900 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                        onClick={() => setEtapaAtual((etapa) => Math.max(0, etapa - 1))}
                        disabled={etapaAtual === 0}
                    >
                        Voltar
                    </Button>
                    <Button
                        type="button"
                        size="default"
                        className="mb-2 h-9 bg-emerald-700 px-4 text-white hover:bg-emerald-800"
                        onClick={avancar}
                    >
                        {ultimaEtapa ? 'Concluir' : 'Próxima'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

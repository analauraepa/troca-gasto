'use client';

import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    XAxis,
    YAxis,
} from 'recharts';

import type { Extrato } from '@/types/extrato.type';
import type { Fatura } from '@/types/fatura.type';

type GraficoProps = {
    extratos: Extrato[];
    faturas: Fatura[];
};

type DadoGrafico = {
    data: string;
    balanco: number;
    fatura: number;
};

function formatarData(data: string) {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}`;
}

export default function Grafico({ extratos, faturas }: GraficoProps) {
    const totaisPorData = new Map<string, DadoGrafico>();

    extratos.forEach((extrato) => {
        if (!extrato.data) return;

        const atual = totaisPorData.get(extrato.data) ?? {
            data: extrato.data,
            balanco: 0,
            fatura: 0,
        };
        atual.balanco += extrato.valor;
        totaisPorData.set(extrato.data, atual);
    });

    faturas.forEach((fatura) => {
        if (!fatura.data) return;

        const atual = totaisPorData.get(fatura.data) ?? {
            data: fatura.data,
            balanco: 0,
            fatura: 0,
        };
        atual.fatura += fatura.valor;
        totaisPorData.set(fatura.data, atual);
    });

    const dados: DadoGrafico[] = Array.from(totaisPorData.values()).sort((a, b) =>
        a.data.localeCompare(b.data),
    );

    if (dados.length === 0) {
        return (
            <p className="flex h-72 items-center justify-center text-sm text-slate-500">
                Ops! Não há nada para exibir. Faça o upload de uma fatura ou extrato.
            </p>
        );
    }

    return (
        <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dados} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                    <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                        dataKey="data"
                        tickFormatter={formatarData}
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={{ stroke: '#cbd5e1' }}
                        tickLine={false}
                        label={{ value: 'Data', position: 'insideBottom', offset: -4, fill: '#64748b', fontSize: 12 }}
                    />
                    <YAxis
                        tickFormatter={(valor: number) => valor.toLocaleString('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                            maximumFractionDigits: 0,
                        })}
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={72}
                        label={{ value: 'Valor', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }}
                    />
                    <Legend position="top" height={36} />
                    <Line
                        type="monotone"
                        dataKey="balanco"
                        name="Balanço"
                        stroke="#056669ff"
                        strokeWidth={3}
                        dot={false}
                        activeDot={false}
                    />
                    <Line
                        type="monotone"
                        dataKey="fatura"
                        name="Fatura"
                        stroke="#05bd8cff"
                        strokeWidth={3}
                        dot={false}
                        activeDot={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

'use client';

import { useQuery } from '@tanstack/react-query';

import { getExtrato } from '@/services/extrato.service';

export const extratoKey = ['movimentacoes'];

export function useExtrato() {
    return useQuery({
        queryKey: extratoKey,

        queryFn: async () => {
            const extrato = await getExtrato();
            return extrato?.records ?? [];
        },
    });
}
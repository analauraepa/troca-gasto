'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { uploadExtrato, getExtrato, deleteExtrato } from '@/services/extrato.service';

export const extratoKey = ['movimentacoes'];

// estes hooks usam a sessão real do usuário; o login de teste era removido para não encerrar a sessão antes de cada operação.
export function useExtrato() {
    return useQuery({
        queryKey: extratoKey,

        queryFn: async () => {
            const extrato = await getExtrato();
            return extrato?.records ?? [];
        },
    });
}

export function useUploadExtrato() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (file: File) => {
            return uploadExtrato(file);
        },
        onSuccess: (extratos) => {
            queryClient.setQueryData(extratoKey, extratos);
        },
    });
}

export function useDeleteExtrato() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            await deleteExtrato();
        },
        onSuccess: () => {
            queryClient.setQueryData(extratoKey, []);
        },
    });
}
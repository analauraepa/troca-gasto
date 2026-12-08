'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { uploadFatura, getFatura, deleteFatura } from "@/services/fatura.service";

export const faturaKey = ['faturas'];

// estes hooks usam a sessão real do usuário; o login de teste era removido para não encerrar a sessão antes de cada operação.
export function useFatura() {
    return useQuery({
        queryKey: faturaKey,

        queryFn: async () => {
            const fatura = await getFatura();
            return fatura?.records ?? [];
        }
    });
}

export function useUploadFatura() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (file: File) => {
            return uploadFatura(file);
        },
        onSuccess: (faturas) => {
            queryClient.setQueryData(faturaKey, faturas);
        },
    });
}

export function useDeleteFatura() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            await deleteFatura();
        },
        onSuccess: () => {
            queryClient.setQueryData(faturaKey, []);
        },
    });
}
'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { uploadExtrato, getExtrato, deleteExtrato } from '@/services/extrato.service';
import { loginTestUser } from '@/config/test-user';

export const extratoKey = ['movimentacoes'];

export function useExtrato() {
    return useQuery({
        queryKey: extratoKey,

        queryFn: async () => {
            await loginTestUser();
            const extrato = await getExtrato();
            return extrato?.records ?? [];
        },
    });
}

export function useUploadExtrato() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (file: File) => {
            await loginTestUser();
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
            await loginTestUser();
            await deleteExtrato();
        },
        onSuccess: () => {
            queryClient.setQueryData(extratoKey, []);
        },
    });
}
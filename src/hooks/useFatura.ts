'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { uploadFatura, getFatura, deleteFatura } from "@/services/fatura.service";
import { loginTestUser } from "@/config/test-user";
import { uploadExtrato } from '@/services/extrato.service';

export const faturaKey = ['faturas'];

export function useFatura() {
    return useQuery({
        queryKey: faturaKey,

        queryFn: async () => {
            await loginTestUser();
            const fatura = await getFatura();
            return fatura?.records ?? [];
        }
    });
}

export function useUploadFatura() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (file: File) => {
            await loginTestUser();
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
            await loginTestUser();
            await deleteFatura();
        },
        onSuccess: () => {
            queryClient.setQueryData(faturaKey, []);
        },
    });
}
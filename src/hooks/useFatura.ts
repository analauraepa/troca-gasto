'use client';

import { useQuery } from "@tanstack/react-query";

import { getFatura } from "@/services/fatura.service";

export const faturaKey = ['faturas'];

export function useFatura() {
    return useQuery({
        queryKey: faturaKey,

        queryFn: async () => {
            const fatura = await getFatura();
            return fatura?.records ?? [];
        }
    });
}
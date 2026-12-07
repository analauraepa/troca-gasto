import { z } from "zod";

export const contaFixaSchema = z.object({
    nome: z.string().min(1, "Campo obrigatório"),
    valor: z.coerce.number().positive("O valor deve ser maior que zero"),
    vencimento: z.string().min(1, "Campo obrigatório")
    });


export type ContaFixaFormData = z.infer<typeof contaFixaSchema>;
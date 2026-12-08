import { z } from "zod";
//Neste arquivo são definidas as regras de validação para os dados de conta fixa.
//Todos os campos são obrigatórios e o valor deve ser um número positivo e maior que zero

const VALOR_BR_REGEX = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/;

export const contaFixaSchema = z.object({
    nome: z.string().min(1, "Campo obrigatório"),
    valor: z.string()
        .trim()
        .min(1, "Campo obrigatório")
        .regex(VALOR_BR_REGEX, "Informe um valor válido. Ex.: 1.234,56")
        .transform((valor) => Number(valor.replace(/\./g, "").replace(",", ".")))
        .pipe(z.number().positive("O valor deve ser maior que zero")),
    vencimento: z.string().min(1, "Campo obrigatório")
});


export type ContaFixaFormData = z.infer<typeof contaFixaSchema>;
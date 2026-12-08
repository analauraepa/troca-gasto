// Regras de validação do formulário de login (Zod).
// Diferente do cadastro, aqui NÃO validamos força da senha: quem vale é o Supabase,
// e exigir regras no login só atrapalharia quem tem uma senha antiga.
import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase()
        .min(1, "Informe seu e-mail.")
        .email("Informe um e-mail válido."),

    senha: z.string().min(1, "Informe sua senha."),
});

export type LoginFormData = z.infer<typeof loginSchema>;

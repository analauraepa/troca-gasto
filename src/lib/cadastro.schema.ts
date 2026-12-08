// arquivo que recebe os dados do CadastroForm e 
// valida se os dados estão de acordo com a regras de validação por meio do Zod

import {z} from "zod"

// esse regex serve para aceitação de caracteres, números e caracteres especiais não são permitidos
const REGEX_NOME = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'.-]+$/

//os regex abaixo são para senhas
const REGEX_TEM_LETRA = /[A-Za-z]/
const REGEX_TEM_NUMERO = /\d/

// z.object = regras de validação de um objetos, 
// nesse caso, os dados do formulário.
export const cadastroSchema = z.object ({
    // regras para nome
    nome: z.string().trim()
    .min(2, 'Informe no mínimo 2 caracteres.')
    .max(80, "O nome pode ter no máximo 80 caracteres.")
    .regex(REGEX_NOME, "Use apenas letras e espaços no nome."),

    // regras para email, .email verifica se o texto possui um formato de email válido.
    email: z.string().trim()
    .toLowerCase()
    .min(1, "Informe seu email.")
    .email("Informe um email válido."),

    senha: z.string()
    .min(8, "A senha deve ter no mínimo 8 caracteres.")
    .regex(REGEX_TEM_LETRA, "A senha deve ter ao menos uma letra.")
    .regex(REGEX_TEM_NUMERO, "A senha deve ter ao menos um número."),

    confirmarSenha : z.string().min(1, "Confirme sua senha.")
})

    // .REFINE compara campos entre si.
    // PATH significa 
    .refine((dados) => dados.senha === dados.confirmarSenha , {
        message : "As senhas não são iguais.",
        path: ["confirmarSenha"]
    })


// exporta-se o tipo dos dados do formulário. o z.infer<> faz a criação do tipo automaticamente e verifica se os dados de entrada estão de acordo com as regras.
export type CadastroFormData = z.infer<typeof cadastroSchema>

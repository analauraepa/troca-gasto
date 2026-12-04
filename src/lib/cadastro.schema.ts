// arquivo que recebe os dados do CadastroForm e 
// valida se os dados estão de acordo com a regras de validação por meio do Zod

import {z} from "zod"

// esse regex serve para aceitação de caracteres, números e caracteres especiais não são permitidos
const REGEX_NOME = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'.-]+$/

// z.object = regras de validação de um objetos, 
// nesse caso, os dados do formulário.
export const cadastroSchema = z.object ({
    nome: z.string().trim()
    .min(2, 'Informe no mínimo 2 caracteres.')
    .max(80, "O nome pode ter no máximo 80 caracteres.")
    .regex(REGEX_NOME, "Use apenas letras e espaços no nome.")
})


// exporta-se o tipo dos dados do formulário. o z.infer<> faz a criação do tipo automaticamente e verifica se os dados de entrada estão de acordo com as regras.
export type CadastroFormData = z.infer<typeof cadastroSchema>
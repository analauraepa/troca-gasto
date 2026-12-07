// =============================================================================
// src/lib/cadastro.schema.ts
//
// PARA QUE SERVE ESTE ARQUIVO?
// Aqui ficam as REGRAS do formulário de cadastro, escritas uma única vez com Zod.
// O formulário (CadastroForm.tsx) entrega os dados digitados a este "schema"
// (esquema) e ele responde: "está válido" ou "estes campos têm estes erros".
//
// POR QUE EM ARQUIVO SEPARADO?
// Separar regras (aqui) da tela (CadastroForm) deixa cada arquivo com uma só
// responsabilidade. Se a regra da senha mudar, você mexe só aqui.
//
// IMPORTANTE: validação no navegador melhora a experiência, mas NÃO é segurança.
// Quem pode burlar o navegador pula essas regras. A validação que vale de verdade
// (ex.: tamanho mínimo da senha) é a do Supabase Auth, no servidor.
// =============================================================================

import { z } from "zod";

// ---------------------------------------------------------------------------
// EXPRESSÕES REGULARES (RegExp)
// Uma RegExp descreve um padrão de texto. O método .test(texto) devolve true/false.
// Exemplo: /\d/.test("abc1") → true (tem um dígito); /\d/.test("abc") → false.
// ---------------------------------------------------------------------------

// Nome: só letras (com acentos), espaços, apóstrofo, ponto e hífen.
//   ^ e $       → o texto INTEIRO precisa obedecer ao padrão (do início ao fim)
//   [ ... ]     → "um destes caracteres"
//   A-Za-z      → letras sem acento; À-ÖØ-öø-ÿ → letras acentuadas (á, ç, ã, ü...)
//   \s          → espaço
//   +           → uma ou mais vezes
const REGEX_NOME = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'.-]+$/;

// Senha: precisa de pelo menos uma letra e pelo menos um número.
const REGEX_TEM_LETRA = /[A-Za-z]/;
const REGEX_TEM_NUMERO = /\d/; // \d = qualquer dígito de 0 a 9

// ---------------------------------------------------------------------------
// O SCHEMA
// z.object({...}) descreve um objeto com vários campos. Cada campo encadeia
// regras: z.string() ("é texto") + .min(...) + .regex(...) ... A mensagem passada
// em cada regra é exatamente o que aparecerá na tela quando ela falhar.
// As regras rodam na ordem; o formulário mostra a primeira que falhar.
// ---------------------------------------------------------------------------
export const cadastroSchema = z
  .object({
    nome: z
      .string()
      .trim() // remove espaços das pontas: "  Ana " vira "Ana"
      .min(2, "Informe seu nome (mínimo de 2 letras).")
      .max(80, "O nome pode ter no máximo 80 caracteres.")
      .regex(REGEX_NOME, "Use apenas letras e espaços no nome."),

    email: z
      .string()
      .trim()
      .toLowerCase() // "Ana@Email.com" e "ana@email.com" são o mesmo e-mail
      .min(1, "Informe seu e-mail.") // sem isso, campo vazio diria "e-mail inválido"
      .email("Informe um e-mail válido."),

    senha: z
      .string()
      .min(8, "A senha deve ter pelo menos 8 caracteres.")
      .regex(REGEX_TEM_LETRA, "A senha deve ter pelo menos uma letra.")
      .regex(REGEX_TEM_NUMERO, "A senha deve ter pelo menos um número."),
    // Não usamos .trim() na senha de propósito: espaço pode fazer parte dela.

    confirmarSenha: z.string().min(1, "Confirme sua senha."),
  })
  // .refine compara CAMPOS ENTRE SI, o que regras de um campo só não conseguem.
  // `path` diz em qual campo o erro deve aparecer.
  .refine((dados) => dados.senha === dados.confirmarSenha, {
    message: "As senhas não conferem.",
    path: ["confirmarSenha"],
  });

// ---------------------------------------------------------------------------
// TIPO TYPESCRIPT GERADO A PARTIR DO SCHEMA
// z.infer<typeof ...> "lê" o schema e cria o tipo automaticamente:
//   { nome: string; email: string; senha: string; confirmarSenha: string }
// Vantagem: regra e tipo nunca ficam fora de sincronia, pois vêm da mesma fonte.
// (`export type` só existe para o TypeScript; some quando o código é compilado.)
// ---------------------------------------------------------------------------
export type CadastroFormData = z.infer<typeof cadastroSchema>;

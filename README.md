# TrocaGasto

É uma aplicação para acompanhamento de finanças pessoais com suporte a CSVs gerados pelo app Nubank.

O sistema exibe um panorama geral das finanças do usuário, incluindo movimentações no saldo da conta, compras no cartão e contas a pagar.

![dahshboard](public/dashboard.png)

## Pré-requisitos

- Node.js 20 ou superior
- npm, yarn, pnpm ou bun
- Uma conta no [Supabase](https://supabase.com)

## Instalação

1. Clone o repositório e entre na pasta do projeto:

```bash
git clone https://github.com/analauraepa/troca-gasto.git
cd troca-gasto
```

2. Instale as dependências:

```bash
npm install
```

3. Configure o banco de dados no Supabase:

- Acesse o projeto no Supabase.
- Abra **SQL Editor**.
- Execute o seguinte script para criar as tabelas usadas pela aplicação:

```sql
create table if not exists public.extrato (
  user_id uuid primary key references auth.users(id) on delete cascade,
  records jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.fatura (
  user_id uuid primary key references auth.users(id) on delete cascade,
  records jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.extrato enable row level security;
alter table public.fatura enable row level security;

create policy "Usuários gerenciam seu próprio extrato"
on public.extrato
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Usuários gerenciam sua própria fatura"
on public.fatura
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
```

4. Crie os usuários de teste no Supabase:

- Acesse **Authentication > Users**.
- Clique em **Add user**.
- Crie pelo menos o usuário configurado como `userA` e, opcionalmente, o usuário `userB`.

A aplicação usa o login de teste definido em `src/config/test-user.ts`. Para o fluxo padrão, configure o usuário `userA` no arquivo de ambiente.

5. Crie o arquivo `.env.local` na raiz do projeto:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL

NEXT_PUBLIC_TEST_USER_A_EMAIL=email-do-usuario-a@example.com
NEXT_PUBLIC_TEST_USER_A_PASSWORD=senha-do-usuario-a

NEXT_PUBLIC_TEST_USER_B_EMAIL=email-do-usuario-b@example.com
NEXT_PUBLIC_TEST_USER_B_PASSWORD=senha-do-usuario-b
```

Você encontra a URL e a chave publicável do Supabase em:

- **Project Settings > API**
- Use a URL do projeto em `NEXT_PUBLIC_SUPABASE_URL`.
- Use a chave publicável em `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Não coloque no repositório nenhuma chave secreta do Supabase ou senha real. O arquivo `.env.local` já está configurado para ser ignorado pelo Git.

## Executando o projeto

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Cadastro de usuários e logout

Módulo adicionado depois do restante do projeto. Cobre **apenas** o cadastro de novos usuários e o botão de sair; o login ainda não existe.

### O que faz

- **Página `/cadastro`:** formulário com nome, e-mail, senha e confirmação de senha. A página não mostra o cabeçalho/menu do app (é uma página pública).
- **Validação na tela** (Zod + React Hook Form): nome só com letras e espaços; e-mail válido; senha com no mínimo 8 caracteres, pelo menos uma letra e um número; as duas senhas iguais. Essa validação é conforto para o usuário; a que vale de verdade é a do Supabase Auth.
- **Criação do usuário** com `supabase.auth.signUp`. A senha vai direto para o Supabase Auth (guardada com hash); nenhuma tabela nossa guarda senha. O **nome** fica em `user_metadata` do usuário, porque o projeto **não tem tabela de perfil**.
- **E-mail já cadastrado:** a tela mostra a mesma mensagem neutra do cadastro novo. É proposital (evita descobrir quais e-mails têm conta). Para mostrar "e-mail já cadastrado", troque o texto em `cadastro.service.ts`.
- **Confirmação de e-mail:** o código funciona com **Confirm email** ligado ou desligado no Supabase.
- **Botão "Sair"** no menu: encerra só a sessão deste navegador (`signOut({ scope: "local" })`) e recarrega a página em `/cadastro`.

### Arquivos

Novos:

| Arquivo | Função |
|---|---|
| `src/app/cadastro/page.tsx` | Página `/cadastro` |
| `src/components/CadastroForm.tsx` | Formulário, erros, carregando, sucesso e falha |
| `src/lib/cadastro.schema.ts` | Regras de validação (Zod + RegExp) |
| `src/services/cadastro.service.ts` | Chamada ao Supabase e tratamento de erros |
| `src/services/logout.service.ts` | Função `sair()` |
| `src/components/BotaoLogout.tsx` | Botão "Sair" |
| `src/components/Cabecalho.tsx` | Cabeçalho que não aparece em páginas públicas (lista `ROTAS_PUBLICAS`) |

Alterados:

| Arquivo | Mudança |
|---|---|
| `src/app/layout.tsx` | O `<header>` virou `<Cabecalho />` |
| `src/components/Nav.tsx` | Acrescentado o `<BotaoLogout />` |
| `package.json` | Novas dependências: `react-hook-form`, `zod`, `@hookform/resolvers` |

Depois de atualizar o código, rode `npm install` para instalar as dependências novas.

### Configuração no Supabase

O projeto Supabase é **compartilhado**: mudar uma configuração afeta todo mundo. Avise o grupo antes de alterar:

- **Authentication > Sign In / Providers > Email:** se **Confirm email** está ligado.
- **Authentication > URL Configuration:** a **Site URL** (para onde o link do e-mail de confirmação leva).
- O envio de e-mail padrão do Supabase tem limite baixo e só entrega para e-mails da equipe do projeto. Para outros e-mails, é preciso configurar um SMTP próprio.

### Como testar

1. `npm run dev` e abra `http://localhost:3000/cadastro`.
2. Envie o formulário vazio: devem aparecer erros em todos os campos, sem enviar nada.
3. Cadastre um e-mail novo: aparece a mensagem de sucesso e o usuário surge em **Authentication > Users**.
4. Repita o mesmo e-mail: a mensagem é a mesma e **não** aparece usuário duplicado.
5. Clique em **Sair** (com o cabeçalho visível, por exemplo em `/extrato`).

### Limitações conhecidas (importante para o grupo)

- **`loginTestUser()` sobrescreve qualquer sessão.** `useExtrato` e `useFatura` entram com a conta de teste a cada busca. Quem se cadastra ou sai é trocado pela conta de teste ao abrir Resumo, Extrato ou Fatura. Por isso cadastro e logout ainda não têm efeito visível no app. Só se resolve quando o login real substituir essa função.
- **`signOut()` do `loginTestUser()` não define `scope`.** O padrão do Supabase é `global`, que derruba as sessões do usuário em todos os aparelhos. Se o grupo compartilha a conta de teste, isso pode derrubar a sessão de outra pessoa. Não foi testado na prática.
- **Nenhuma rota é protegida.** Qualquer pessoa abre `/extrato`; quem protege os dados é só o RLS do banco.
- **Não existe tela de login.** Depois do cadastro, a única forma de entrar é o link do e-mail de confirmação.
- **Credenciais de teste em `NEXT_PUBLIC_*`** ficam expostas no JavaScript do navegador. Não publique o site assim.
- **Não há tratamento no app para a volta do link de confirmação** (rota de callback).
- Para esconder o cabeçalho em outras páginas públicas (como `/login`), acrescente a rota em `ROTAS_PUBLICAS`, em `src/components/Cabecalho.tsx`.

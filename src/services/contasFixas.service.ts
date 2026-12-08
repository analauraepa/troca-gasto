import { createClient } from "@/lib/client";
import { getCurrentUser } from "@/lib/current-user";
import type { Conta } from "@/types/contaFixa.type";

type DadosContaFixa = Pick<Conta, "nome" | "valor" | "vencimento">;

//Neste arquivo são definidas as funções que interagem com a tabela "contas_fixas" do supabase.
//Aqui basicamente são definidas as funções de CRUD (Create, Read, Update, Delete),
// além de uma função para alterar o estado de pagamento da conta fixa.

//lista as contas do usuário logado
export async function listaContasFixas(): Promise<Conta[]> {
    const supabase = createClient();
    const user = await getCurrentUser();
    const resposta = await supabase.from("contas_fixas").select("*").eq("user_id", user.id);

    if (resposta.error) throw resposta.error;
    return resposta.data as Conta[];
}

//adiciona conta fixa
export async function adicionarContaFixa(dados: DadosContaFixa): Promise<Conta> {
    const supabase = createClient();
    const user = await getCurrentUser();
    const resposta = await supabase.from("contas_fixas").insert({...dados, user_id: user.id, paga: false}).select("*").single();

    if (resposta.error) throw resposta.error;
    return resposta.data as Conta;
}

//edita dados da conta
export async function editarContaFixa(id: number, dados: DadosContaFixa): Promise<Conta> {
    const supabase = createClient();
    const user = await getCurrentUser();
    const resposta = await supabase.from("contas_fixas").update(dados).eq("id", id).eq("user_id", user.id).select("*").single();

    if (resposta.error) throw resposta.error;
    return resposta.data as Conta;
}

//exclui conta fixa
export async function excluirContaFixa(id: number): Promise<void> {
    const supabase = createClient();
    const user = await getCurrentUser();
    const resposta = await supabase.from("contas_fixas").delete().eq("id", id).eq("user_id", user.id);

    if (resposta.error) throw resposta.error;
}

//altera estado de pagamento
export async function alterarPagamentoContaFixa(id: number, paga: boolean): Promise<Conta> {
    const supabase = createClient();
    const user = await getCurrentUser();
    const resposta = await supabase.from("contas_fixas").update({ paga }).eq("id", id).eq("user_id", user.id).select("*").single();

    if (resposta.error) throw resposta.error;
    return resposta.data as Conta;
}
//Definição da interface de Conta
export interface Conta {
  id: number;
  nome: string;
  valor: number;
  vencimento: string;
  paga: boolean;
}
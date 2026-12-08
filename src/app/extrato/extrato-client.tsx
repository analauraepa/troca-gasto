'use client';

import ExtratoCard from "@/components/ExtratoCard";
import {
    useDeleteExtrato,
    useExtrato,
    useUploadExtrato,
} from '@/hooks/useExtrato';

export default function BancosClient() {
    const {
        data: extratos = [],
        isLoading,
        error
    } = useExtrato();
    const uploadExtratoMutation = useUploadExtrato();
    const deleteExtratoMutation = useDeleteExtrato();

    async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        try {
            await uploadExtratoMutation.mutateAsync(file);
        } catch (err) {
            console.error(err);
            alert('Não foi possível enviar o extrato. Verifique o formato do arquivo e o banco de origem.');
        } finally {
            event.target.value = '';
        }
    }

    async function handleDelete() {
        if (!window.confirm('Deseja remover este banco?')) return;

        try {
            await deleteExtratoMutation.mutateAsync();
        } catch (err) {
            console.error(err);
            alert('Não foi possível excluir o banco.');
        }
    }

    const balanco = extratos.reduce((acc, extrato) => acc + extrato.valor,0);

    // a tela permanece disponível enquanto os dados carregam ou falham, para que o erro não esconda o botão de importar.
    return (
        <>
            {/* o cabeçalho usa o mesmo contraste das outras telas financeiras. */}
            <section className="flex flex-wrap items-end justify-between gap-6 rounded-2xl bg-[#123f4c] p-5 text-white shadow-sm sm:p-6">
                <h1 className="text-3xl font-extrabold">Meu extrato</h1>
                <div className="sm:text-right">
                    <p className="mt-2 text-sm text-emerald-100 sm:mt-6">Balanço do mês</p>
                    {/* o traço evita apresentar zero como se fosse o total real enquanto os dados não estão disponíveis. */}
                    <p className="text-3xl font-extrabold">{error || isLoading ? "—" : balanco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
                </div>
            </section>

            {/* os estados de carregamento e erro informam o que ocorre sem bloquear a importação do csv. */}
            {isLoading && <p role="status" className="mt-4 text-sm text-slate-600">Carregando extrato...</p>}
            {error && (
                <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
                    Não foi possível carregar o extrato. Você ainda pode tentar importar um arquivo CSV.
                </p>
            )}

            <div className="mb-3 mt-10 flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Movimentações</h2>
                {/* o texto visível deixa claro onde importar; o label abre o seletor do input oculto. */}
                <label htmlFor="uploadExtrato" className="button-secondary cursor-pointer text-sm">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/></svg>
                    Importar CSV
                </label>
                <input type="file" id="uploadExtrato" accept=".csv" className="hidden" onChange={handleUpload} disabled={uploadExtratoMutation.isPending}/>
                {extratos.length !== 0 && (
                    <button type="button" aria-label="Remover" onClick={handleDelete} disabled={deleteExtratoMutation.isPending} className="grid size-10 cursor-pointer place-items-center rounded-xl text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/></svg>
                    </button>
                )}
            </div>
            
            {/* só mostramos a lista vazia após uma consulta bem-sucedida; falha de leitura não significa extrato vazio. */}
            {!isLoading && !error && extratos.length === 0 ? (<p className="surface-card mt-4 p-5 text-sm text-slate-500">Ops! Não há nenhuma movimentação para exibir. Faça o upload de um extrato Nubank no formato .csv</p>) : null}
            {!error && extratos.length > 0 && (<>
                <ul className="space-y-2">
                    {extratos.map((extrato) => (
                        <ExtratoCard key={extrato.identificador} {...extrato}/>
                    ))}
                </ul>
            </>)}
        </>
    );
}
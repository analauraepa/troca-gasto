// a pasta app define a url, e esse arquivo irá é o localhost?3000/cadastro
// essa página define apenas o título da aba e a moldura visual, e coloca o formulário
// dentro. O cabeçalho do site vem de layout.tsx. 

import CadastroForm from "@/components/CadastroForm"

export default function CadastroPage(){
    return (
        <section>
            <h1>Criar Conta</h1>
            <CadastroForm />
        </section>
    )
}
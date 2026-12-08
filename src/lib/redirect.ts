// Garante que o parâmetro ?next= só aponte para uma rota DENTRO do nosso site.
// Sem isso, alguém poderia mandar um link como /login?next=https://site-falso.com
// e, depois do login, a pessoa seria levada para outro site (open redirect).
export function caminhoSeguro(next: string | null | undefined): string {
    if (!next) return "/";
    // precisa começar com uma barra e NÃO com "//" ou "/\" (que o navegador trata como outro site)
    if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
    return next;
}

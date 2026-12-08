import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// visitantes podem abrir estas rotas sem uma sessão ativa.
const ROTAS_PUBLICAS = ["/bem-vindo", "/login", "/cadastro", "/auth/callback"];

// estas páginas mostram dados do usuário e, por isso, exigem login.
const ROTAS_PRIVADAS = ["/", "/extrato", "/fatura", "/contas"];

// retorna true para a rota exata ou suas páginas internas, sem confundir "/login-extra" com "/login".
// a exceção da rota "/" é importante: ela só deve corresponder à página inicial.
function correspondeARota(pathname: string, rota: string) {
    return pathname === rota || (rota !== "/" && pathname.startsWith(`${rota}/`));
}

// o supabase pode renovar a sessão durante a verificação; copiamos os cookies renovados
// para o redirecionamento, para que o navegador não perca a sessão atualizada.
function redirecionarComCookies(url: URL, response: NextResponse) {
    const redirectResponse = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
}

export async function proxy(request: NextRequest) {
    // prepara uma resposta que permite a requisição caso nenhuma regra peça redirecionamento.
    let response = NextResponse.next({ request });

    // o cliente do supabase precisa destas configurações para validar a sessão.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    // falhar com uma mensagem clara é melhor do que deixar a proteção funcionar sem configuração.
    if (!supabaseUrl || !supabaseKey) {
        throw new Error("Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
    }

    // lê os cookies enviados pelo navegador para encontrar a sessão do usuário.
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
            getAll() {
                return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
                // atualiza os cookies da requisição para que o restante desta execução veja a sessão renovada.
                cookiesToSet.forEach(({ name, value }) => {
                    request.cookies.set(name, value);
                });
                response = NextResponse.next({ request });
                // envia os novos cookies de volta ao navegador para manter a sessão nas próximas requisições.
                cookiesToSet.forEach(({ name, value, options }) => {
                    response.cookies.set(name, value, options);
                });
            },
        },
    });

    // consulta o supabase para validar quem está conectado, em vez de confiar apenas no conteúdo do cookie.
    const { data: { user }, error } = await supabase.auth.getUser();
    // sessão ausente é normal para visitantes; outros erros são lançados para não ocultar falhas de autenticação.
    if (error && error.name !== "AuthSessionMissingError") {
        throw error;
    }

    // o caminho identifica a página; a busca contém parâmetros, como o destino original após o login.
    const { pathname, search } = request.nextUrl;
    const publica = ROTAS_PUBLICAS.some((rota) => correspondeARota(pathname, rota));
    const privada = ROTAS_PRIVADAS.some((rota) => correspondeARota(pathname, rota));

    // visitante na página inicial vai conhecer o app; nas outras páginas privadas, vai ao login.
    // o parâmetro "next" guarda a página pedida para poder voltar a ela depois de entrar.
    if (!user && privada) {
        const urlDestino = request.nextUrl.clone();
        if (pathname === "/") {
            urlDestino.pathname = "/bem-vindo";
            urlDestino.search = "";
        } else {
            urlDestino.pathname = "/login";
            urlDestino.search = `?${new URLSearchParams({ next: `${pathname}${search}` })}`;
        }
        return redirecionarComCookies(urlDestino, response);
    }

    // quem já está conectado segue para o app em vez de voltar às telas de entrada.
    // a rota de callback é exceção, pois precisa concluir o retorno da autenticação por e-mail.
    if (user && publica && pathname !== "/auth/callback") {
        const urlDestino = request.nextUrl.clone();
        urlDestino.pathname = "/";
        urlDestino.search = "";
        return redirecionarComCookies(urlDestino, response);
    }

    // se nenhuma regra de acesso se aplicar, a página solicitada pode continuar normalmente.
    return response;
}

// não executa a verificação em arquivos estáticos, imagens e recursos internos do next.
export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|icon.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};

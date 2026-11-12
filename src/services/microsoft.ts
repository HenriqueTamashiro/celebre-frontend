import { PublicClientApplication } from "@azure/msal-browser";

const clientId = import.meta.env.VITE_AZURE_AD_CLIENT_ID as string | undefined;
/**
 * Onde a Microsoft faz o login:
 * - o ID de um tenant ("65d77e7e-…"): só contas daquela empresa;
 * - "organizations": conta corporativa de qualquer empresa (exige o registro do app como
 *   multilocatário no Azure; com o registro de locatário único, a Microsoft recusa).
 * Quem decide se a empresa pode entrar é o backend, pela tabela organization.
 */
const tenantId = import.meta.env.VITE_AZURE_AD_TENANT_ID as string | undefined;

/** Sem as variáveis, o botão Microsoft some e o painel usa só e-mail e senha. */
export const microsoftLoginEnabled = Boolean(clientId && tenantId);

/** Permissão da API do Celebre. O token recebido é validado pelo backend. */
const API_SCOPES = [`api://${clientId}/access_as_user`];
/** Pede consentimento já no login, para o backend poder consultar o Graph em nome da pessoa. */
const GRAPH_SCOPE = "https://graph.microsoft.com/User.ReadBasic.All";

let client: Promise<PublicClientApplication> | undefined;

function getClient(): Promise<PublicClientApplication> {
  client ??= (async () => {
    const instance = new PublicClientApplication({
      auth: {
        clientId: clientId ?? "",
        authority: `https://login.microsoftonline.com/${tenantId}`,
        redirectUri: `${window.location.origin}/login`,
      },
      cache: { cacheLocation: "sessionStorage" },
    });
    await instance.initialize();
    return instance;
  })();
  return client;
}

/** Sai do painel, faz o login na Microsoft e volta para /login. */
export async function startMicrosoftLogin(): Promise<void> {
  const instance = await getClient();
  await instance.loginRedirect({
    scopes: API_SCOPES,
    extraScopesToConsent: [GRAPH_SCOPE],
    prompt: "select_account",
  });
}

let redirectHandled: Promise<void> | undefined;
let pendingToken: string | null = null;

/**
 * Ao voltar da Microsoft, devolve o token uma única vez (depois, null).
 * Assim, voltar a /login depois de sair não entra de novo com o token antigo.
 */
export async function completeMicrosoftLogin(): Promise<string | null> {
  redirectHandled ??= getClient().then(async (instance) => {
    const result = await instance.handleRedirectPromise();
    if (result) {
      instance.setActiveAccount(result.account);
      pendingToken = result.accessToken;
    }
  });
  await redirectHandled;

  const token = pendingToken;
  pendingToken = null;
  return token;
}

/** Token atual, para o backend buscar pessoas. null: quem entrou por senha não tem um. */
export async function getMicrosoftToken(): Promise<string | null> {
  if (!microsoftLoginEnabled) return null;

  const instance = await getClient();
  await completeMicrosoftLogin();
  const account = instance.getActiveAccount() ?? instance.getAllAccounts()[0];
  if (!account) return null;

  const { accessToken } = await instance.acquireTokenSilent({ scopes: API_SCOPES, account });
  return accessToken;
}

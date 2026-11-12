import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../../components/brand-logo";
import { login, loginWithMicrosoft } from "../../services/auth";
import {
  completeMicrosoftLogin,
  microsoftLoginEnabled,
  startMicrosoftLogin,
} from "../../services/microsoft";
import { Button, ErrorText, Eyebrow, Field, Muted } from "../../styles/ui";
import { loginErrorMessage, microsoftLoginErrorMessage } from "./handler";
import * as Style from "./styled";

/**
 * Fluxo principal: Microsoft → volta para /login → POST /auth/microsoft → token salvo na sessão.
 * E-mail + senha (POST /auth/login) ficam como acesso de emergência.
 * Só administradores têm conta (o primeiro é criado pelo backend via BOOTSTRAP_ADMIN_*).
 */
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const sessionExpired = (location.state as { expired?: boolean } | null)?.expired;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  // Ao voltar da Microsoft, troca o token recebido pelo token do Celebre.
  useEffect(() => {
    if (!microsoftLoginEnabled) return;
    completeMicrosoftLogin()
      .then(async (microsoftToken) => {
        if (!microsoftToken) return;
        setPending(true);
        await loginWithMicrosoft(microsoftToken);
        navigate("/", { replace: true });
      })
      .catch((caught: unknown) => {
        setError(microsoftLoginErrorMessage(caught));
        setPending(false);
      });
  }, [navigate]);

  async function handleMicrosoftLogin() {
    setPending(true);
    setError("");
    try {
      await startMicrosoftLogin(); // a página sai para a Microsoft
    } catch (caught) {
      setError(microsoftLoginErrorMessage(caught));
      setPending(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // impede o navegador de recarregar a página
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (caught) {
      setError(loginErrorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <Style.Container>
      {/* Lado esquerdo: apresentação (decorativo, escondido no celular) */}
      <Style.Showcase>
        <BrandLogo size={64} />
        <Style.Pitch>
          <h1>Cada conquista merece ser lembrada.</h1>
          <p>
            Publique automaticamente os parabéns de aniversários, tempo de casa e datas especiais
            no canal do seu time no Teams.
          </p>
        </Style.Pitch>
        <Style.Quote>
          <p>“Hoje é aniversário de Marina! 🎉 Deixe seus parabéns aqui na conversa.”</p>
          <small>Exemplo de anúncio publicado pelo Celebre no Teams</small>
        </Style.Quote>
        <Style.Footer>Microsoft Teams • Aniversários • Tempo de casa</Style.Footer>
      </Style.Showcase>

      {/* Lado direito: o formulário */}
      <Style.FormSide>
        <Style.Form onSubmit={handleSubmit}>
          <div>
            <Eyebrow>Bem-vindo</Eyebrow>
            <h2>Entre na sua conta</h2>
            <p>Organize as celebrações da sua equipe em um só lugar.</p>
          </div>

          {sessionExpired && <Style.Notice role="status">Sua sessão expirou. Entre novamente.</Style.Notice>}

          {microsoftLoginEnabled && (
            <>
              <Button
                type="button"
                $block
                disabled={pending}
                onClick={() => void handleMicrosoftLogin()}
              >
                Entrar com Microsoft
              </Button>
              <Muted>Ou use o acesso de emergência, com e-mail e senha:</Muted>
            </>
          )}

          <Field>
            E-mail corporativo
            <input
              type="email"
              required
              autoComplete="username"
              placeholder="nome@empresa.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field>
            Senha
            <input
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          {error && <ErrorText role="alert">{error}</ErrorText>}

          <Button type="submit" $block $variant={microsoftLoginEnabled ? "ghost" : "primary"} disabled={pending}>
            {pending ? "Entrando…" : "Entrar na plataforma"}
          </Button>

          <Style.Legal>Ao entrar, você concorda com os termos e a política de privacidade.</Style.Legal>
        </Style.Form>
      </Style.FormSide>
    </Style.Container>
  );
}

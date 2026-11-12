# Celebre · painel (React) 🎉

Painel web dos administradores do Celebre: cadastrar e editar datas, ver o que será anunciado
e gerenciar os canais. Usa a mesma stack do TOK: React 19, Vite, styled-components e react-router.
A API vem do `../celebre-backend`.

## Como rodar

```bash
npm install
```

```bash
npm run dev
```

- Abra `http://localhost:5173` e entre com o administrador criado pelo backend (`BOOTSTRAP_ADMIN_*`).
- Em desenvolvimento, o Vite repassa `/api/*` para `API_PROXY_TARGET` (padrão `http://localhost:3000`), então não há problema de CORS.

## Telas

| Rota | O que faz |
|---|---|
| `/login` | login dividido: apresentação roxa à esquerda e formulário à direita (só administradores) |
| `/` | **Visão geral**: celebrando hoje, próximas celebrações, cadastro rápido e prévia do próximo anúncio no Teams |
| `/datas` | todas as celebrações, com filtro por tipo, busca, editar e remover |
| `/datas/nova`, `/datas/:id` | formulário (o `:id` é um segmento variável, lido com `useParams()`) |
| `/canais` | canais que recebem os parabéns |

## Visual

O visual segue o mockup "CelebraRH":
- **Cores e fonte:** roxo profundo na navegação, amarelo nas ações principais, fundo claro e fonte Inter.
- **Onde ficam:** as cores estão todas em `src/styles/themes/celebre.tsx`; as peças comuns (Button, Card, Field, Tag, Eyebrow) em `src/styles/ui.tsx`.

Partes do mockup que dependem de recursos que o backend ainda não tem, e por isso ficaram de fora:
- importação de pessoas por CSV;
- mensagens geradas com IA;
- envio por e-mail;
- login com Microsoft 365;
- "Esqueceu a senha?".

O card "Prévia" mostra o texto real que o bot vai publicar. Ele espelha `celebration-announcement.card.ts` do backend, em `utils/celebration-format.ts`.

## Organização

```text
src/
├── routes/        rotas aninhadas: RequireAuth → AppLayout → página
├── pages/<tela>/  index.tsx (tela) · styled.tsx (estilo) · handler.ts (regras da tela)
├── components/    AppLayout, RequireAuth, LoadState, CelebrationItem
├── hooks/         useApiResource: carregando / erro / sucesso + sessão expirada
├── services/      api.ts (fetch com token) e um arquivo por recurso da API
├── utils/         formatação ("15/03", "em 5 dias", "6 anos de casa")
└── styles/        tema, estilos globais e peças de UI (Button, Card, Field)
```

## Exemplo de fluxo: salvar uma data

```text
<CelebrationForm> onSubmit
  → toInput(values)          strings do formulário → números; envia só os campos do tipo escolhido
  → createCelebration(input) services/celebrations.ts
  → apiFetch("/celebrations", { method: "POST", body })
       → POST /api/celebrations  com  Authorization: Bearer <token da sessão>
       → proxy do Vite → backend POST /celebrations
  → sucesso: navigate("/datas")
  → erro 400: mostra a mensagem do backend (ex.: "Data inválida: 31/04/2023.")
  → erro 401: limpa a sessão e volta ao login ("Sua sessão expirou")
```

O `RequireAuth` só organiza a navegação. A proteção de verdade é o backend recusar um token
ausente ou inválido.

## Verificação feita

- `npm run build` e `npm run lint` limpos.
- Testado no navegador contra o backend real:
  - login;
  - painel com as celebrações de hoje;
  - cadastro de tempo de empresa (aparece como "3 anos de casa");
  - edição;
  - erro de validação do servidor exibido na tela;
  - lista de canais;
  - token inválido redirecionando ao login.

import styled, { css } from "styled-components";

/** Abaixo desta largura, o calendário vira lista por dia. */
const NARROW = "760px";

export const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: end;
  gap: 12px;
  margin-bottom: 20px;

  h1 {
    margin: 0 0 2px;
    font-size: 1.6rem;
    font-weight: 800;
  }
`;

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
`;

/** − Normal + : o tamanho do calendário. Some no celular, onde a agenda vira lista. */
export const ZoomControl = styled.div`
  display: inline-flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface};
  overflow: hidden;

  button {
    width: 36px;
    height: 36px;
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.colors.primary};
    font-size: 1.2rem;
    font-weight: 700;
    cursor: pointer;
  }

  button:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.primarySoft};
  }

  button:disabled {
    color: ${({ theme }) => theme.colors.borderStrong};
    cursor: not-allowed;
  }

  span {
    min-width: 76px;
    padding: 0 6px;
    text-align: center;
    font-size: 0.85rem;
    font-weight: 600;
    border-inline: 1px solid ${({ theme }) => theme.colors.border};
    line-height: 36px;
  }

  @media (max-width: ${NARROW}) {
    display: none;
  }
`;

export const Navigation = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;

  p {
    margin-right: 8px;
  }

  button {
    padding: 7px 12px;
  }
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.border};
  gap: 1px;
  box-shadow: ${({ theme }) => theme.shadow};

  @media (max-width: ${NARROW}) {
    display: none;
  }
`;

export const Weekday = styled.div`
  padding: 10px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.textOnDark};
  background: ${({ theme }) => theme.colors.sidebar};
`;

export const Day = styled.div<{ $past: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 4px;
  /* --day-height vem do tamanho escolhido nos botões − e +. */
  min-height: var(--day-height, 120px);
  min-width: 0;
  padding: 8px 6px;
  background: ${({ theme, $past }) => ($past ? theme.colors.surfaceRaised : theme.colors.surface)};
`;

export const DayNumber = styled.span<{ $today: boolean }>`
  align-self: start;
  display: inline-grid;
  place-items: center;
  min-width: 26px;
  height: 26px;
  padding: 0 6px;
  margin-bottom: 2px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;

  small {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.textMuted};
  }

  ${({ $today, theme }) =>
    $today &&
    css`
      background: ${theme.colors.primary};
      color: #fff;

      small {
        color: inherit;
      }
    `}
`;

export const Chip = styled.button<{ $kind: "celebration" | "notice"; $selected: boolean; $posted: boolean }>`
  display: flex;
  align-items: center;
  gap: 5px;
  width: 100%;
  min-width: 0;
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.accentBorder};
  background: ${({ theme }) => theme.colors.accentSoft};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  /* --chip-font vem do tamanho escolhido nos botões − e +. */
  font-size: var(--chip-font, 0.8rem);
  text-align: left;
  cursor: pointer;

  span:nth-child(2) {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  ${({ $kind, theme }) =>
    $kind === "notice" &&
    css`
      border-style: dashed;
      border-color: ${theme.colors.primary}66;
      background: ${theme.colors.custom};
    `}

  ${({ $posted }) =>
    $posted &&
    css`
      opacity: 0.65;
    `}

  ${({ $selected, theme }) =>
    $selected &&
    css`
      opacity: 1;
      border-color: ${theme.colors.primary};
      background: ${theme.colors.primary};
      color: #fff;
    `}

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }
`;

export const More = styled.button`
  align-self: start;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 4px;
`;

export const DayList = styled.ul`
  display: none;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    padding: 10px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }

  li > div {
    display: grid;
    gap: 6px;
  }

  @media (max-width: ${NARROW}) {
    display: grid;
  }
`;

export const DayListDate = styled.span<{ $today: boolean }>`
  display: block;
  margin-bottom: 6px;
  font-size: 0.8rem;
  font-weight: 800;
  color: ${({ theme, $today }) => ($today ? theme.colors.primary : theme.colors.textMuted)};
`;

/** Horário sozinho no item, só nos tamanhos grandes. */
export const ChipTime = styled.span`
  flex: none;
  font-size: 0.85em;
  opacity: 0.75;
`;

export const Hint = styled.p`
  margin: 12px 0 0;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};

  @media (max-width: ${NARROW}) {
    display: none;
  }
`;

/** Conteúdo da janela flutuante de detalhes. */
export const Detail = styled.div`
  display: grid;
  gap: 12px;

  > p {
    margin: 0;
  }

  details summary {
    cursor: pointer;
  }

  pre {
    margin-top: 8px;
  }
`;

export const DetailHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;

  p {
    font-size: 0.88rem;
  }
`;

export const ChannelLabel = styled.span`
  font-size: 0.85rem;
  font-weight: 700;
`;

/** Imita uma mensagem do bot no Teams. */
export const Bubble = styled.div`
  padding: 14px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceRaised};

  p {
    margin: 10px 0 0;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
`;

export const BubbleHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  span:last-child {
    font-size: 0.85rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const BotAvatar = styled.span`
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.sidebar};
`;

export const Note = styled.small`
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const PanelActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const PromptTitle = styled.h3`
  margin: 8px 0 0;
  font-size: 0.9rem;
`;

export const Prompt = styled.pre`
  margin: 0;
  padding: 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surfaceRaised};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.78rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export const PanelLinks = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  font-size: 0.88rem;
  font-weight: 600;
`;

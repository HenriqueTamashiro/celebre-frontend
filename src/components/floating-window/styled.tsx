import styled from "styled-components";

const PHONE = "@media (max-width: 640px)";

export const Window = styled.div`
  position: fixed;
  z-index: 50;
  display: flex;
  flex-direction: column;
  min-width: 320px;
  min-height: 160px;
  max-width: calc(100vw - 24px);
  max-height: calc(100vh - 24px);
  /* Puxe o canto de baixo à direita para aumentar ou diminuir a janela. */
  resize: both;
  border-radius: ${({ theme }) => theme.radius};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow:
    0 12px 32px rgba(31, 26, 36, 0.18),
    0 2px 6px rgba(31, 26, 36, 0.08);
  overflow: hidden;

  /* Celular: painel fixo embaixo, na largura da tela (arrastar não faz sentido aqui). */
  ${PHONE} {
    left: 8px !important;
    right: 8px;
    top: auto !important;
    bottom: 8px;
    width: auto !important;
    height: auto !important;
    min-width: 0;
    max-height: 70vh;
    resize: none;
  }
`;

export const TitleBar = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 10px 10px 12px;
  background: ${({ theme }) => theme.colors.sidebar};
  color: ${({ theme }) => theme.colors.textOnDark};
  cursor: grab;
  user-select: none;
  touch-action: none; /* o toque arrasta a janela, não rola a página */

  &:active {
    cursor: grabbing;
  }

  ${PHONE} {
    cursor: default;
    touch-action: auto;
  }
`;

export const Grip = styled.span`
  color: ${({ theme }) => theme.colors.textOnDarkMuted};
  font-size: 0.9rem;

  ${PHONE} {
    display: none;
  }
`;

export const Title = styled.h2`
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Close = styled.button`
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: rgba(255, 255, 255, 0.15);
    outline: none;
  }
`;

export const Body = styled.div`
  /* Ocupa a altura que sobrar e rola por dentro quando a janela fica baixa. */
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
`;

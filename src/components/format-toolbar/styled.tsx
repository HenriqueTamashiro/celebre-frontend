import styled, { css } from "styled-components";
import type { Format } from "../../utils/formatting";

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
`;

export const FormatButton = styled.button<{ $format: Format }>`
  min-width: 30px;
  padding: 3px 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.8rem;
  cursor: pointer;

  ${({ $format }) =>
    $format === "bold" &&
    css`
      font-weight: 800;
    `}

  ${({ $format }) =>
    $format === "italic" &&
    css`
      font-style: italic;
      font-family: Georgia, serif;
    `}

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.primarySoft};
  }
`;

export const Hint = styled.small`
  margin-left: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.72rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

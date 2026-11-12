import styled from "styled-components";
import type { CelebrationType } from "../../services/celebrations";

/** Cor de fundo do avatar por tipo (chaves do tema). */
const AVATAR_COLOR = {
  BIRTHDAY: "birthday",
  WORK_ANNIVERSARY: "workAnniversary",
  CUSTOM: "custom",
} as const;

export const Item = styled.li`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 4px;
  list-style: none;

  /* Linha separadora entre itens, como no mockup */
  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }

  @media (max-width: 640px) {
    flex-wrap: wrap;
  }
`;

export const Avatar = styled.span<{ $type: CelebrationType }>`
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.primary};
  background: ${({ theme, $type }) => theme.colors[AVATAR_COLOR[$type]]};
`;

export const Body = styled.div`
  display: grid;
  flex: 1;
  min-width: 0;

  strong {
    font-size: 0.9rem;
    font-weight: 600;
  }

  span,
  em {
    color: ${({ theme }) => theme.colors.textMuted};
    font-size: 0.8rem;
  }

  em {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const DateLabel = styled.span`
  font-size: 0.85rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  min-width: 56px;
  text-align: right;
`;

export const Aside = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: flex-end;
  min-width: 72px;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

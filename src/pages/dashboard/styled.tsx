import styled from "styled-components";

export const Greeting = styled.header`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: start;
  gap: 16px;
  margin-bottom: 24px;

  h1 {
    margin: 0 0 4px;
    font-size: 1.75rem;
    font-weight: 800;
  }
`;

/** Duas colunas no desktop, uma no celular. */
export const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Column = styled.div`
  display: grid;
  gap: 20px;
`;

/** Caixa amarela clara (no mockup, a área de "arraste o arquivo"). */
export const TodayBox = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.accentSoft};
  border: 1px solid ${({ theme }) => theme.colors.accentBorder};

  > span {
    font-size: 1.5rem;
  }

  div {
    display: grid;
  }

  strong {
    font-size: 0.9rem;
  }

  small {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const List = styled.ul`
  margin: 0;
  padding: 0;
`;

export const QuickForm = styled.form`
  display: grid;
  gap: 14px;
`;

export const TwoColumns = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
`;

export const ChannelLabel = styled.span`
  display: block;
  font-size: 0.85rem;
  font-weight: 500;
  margin-bottom: 6px;
`;

export const Chips = styled.div`
  display: flex;
  gap: 8px;
`;

export const Chip = styled.span<{ $selected?: boolean }>`
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1px solid
    ${({ theme, $selected }) => ($selected ? theme.colors.primary + "44" : theme.colors.border)};
  background: ${({ theme, $selected }) => ($selected ? theme.colors.primarySoft : theme.colors.surface)};
  color: ${({ theme }) => theme.colors.primary};
`;

export const Success = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.success};
`;

export const SmallLink = styled.a`
  justify-self: center;
  font-size: 0.8rem;
  text-decoration: none;
`;

export const Item = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 2px;
  list-style: none;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }

  > div {
    display: grid;
    flex: 1;
    min-width: 0;
  }

  > div span {
    font-size: 0.85rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const Emoji = styled.span`
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accentSoft};
`;

export const When = styled.span`
  display: grid;
  justify-items: end;
  font-size: 0.85rem;

  span {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const PreviewCard = styled.section`
  display: grid;
  gap: 10px;
  padding: 20px;
  border-radius: ${({ theme }) => theme.radius};
  background: ${({ theme }) => theme.colors.sidebar};
  color: #fff;

  p {
    margin: 0;
    font-size: 1rem;
    font-weight: 500;
    line-height: 1.5;
  }

  small {
    color: ${({ theme }) => theme.colors.textOnDarkMuted};
  }
`;

export const PreviewLabel = styled.h2`
  margin: 0;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textOnDarkMuted};
`;

export const PreviewFooter = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textOnDarkMuted};

  a {
    color: ${({ theme }) => theme.colors.accent};
    font-weight: 600;
    text-decoration: none;
  }
`;

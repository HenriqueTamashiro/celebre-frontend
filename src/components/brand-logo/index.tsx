import styled from "styled-components";

/** Logo do Celebre: quadrado amarelo arredondado com "✦ Celebre". */
const Logo = styled.div<{ $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: ${({ $size }) => Math.round($size * 0.2)}px;
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.onAccent};
  display: grid;
  place-content: center;
  text-align: center;
  font-weight: 800;
  font-size: ${({ $size }) => Math.round($size * 0.24)}px;
  line-height: 1.1;
  user-select: none;

  span {
    display: block;
    font-size: ${({ $size }) => Math.round($size * 0.18)}px;
  }
`;

export default function BrandLogo({ size = 56 }: { size?: number }) {
  return (
    <Logo $size={size} role="img" aria-label="Celebre">
      <span aria-hidden>✦</span>
      Celebre
    </Logo>
  );
}

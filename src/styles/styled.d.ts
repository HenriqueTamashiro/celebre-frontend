import "styled-components";
import { celebreTheme } from "./themes";

type AppTheme = typeof celebreTheme;

/**
 * Ensina ao TypeScript o formato do tema: assim `theme.colors.primary` tem autocomplete
 * e um erro de digitação (ex.: `theme.colors.primay`) vira erro de compilação.
 */
declare module "styled-components" {
  export interface DefaultTheme {
    name: AppTheme["name"];
    colors: AppTheme["colors"];
    radius: AppTheme["radius"];
    shadow: AppTheme["shadow"];
  }
}

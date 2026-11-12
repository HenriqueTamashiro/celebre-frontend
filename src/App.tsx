import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import AppRoutes from "./routes";
import { GlobalStyle } from "./styles/global";
import { celebreTheme } from "./styles/themes";

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider theme={celebreTheme}>
        <GlobalStyle />
        <AppRoutes />
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { PasswordRecovery } from "./components/PasswordRecovery";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PasswordRecovery>
      <App />
    </PasswordRecovery>
  </React.StrictMode>,
);

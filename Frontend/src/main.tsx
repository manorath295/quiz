import React from "react";
import ReactDOM from "react-dom/client";

// remove QueryClientProvider if you’re dropping TanStack Query
// import { QueryClientProvider } from "@tanstack/react-query";

import App from "./App";
import "./index.css";
import { AuthProvider } from "./context/AuthContext";
import { Provider } from "react-redux";
import { store } from "./store/store";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Provider store={store}>
      <AuthProvider>
       
          <App />
       
      </AuthProvider>
    </Provider>
  </React.StrictMode>
);

import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./app/store.js";
import ClerkWithAppTheme from "./components/ClerkWithAppTheme.jsx";
import { loadTheme } from "./features/themeSlice.js";

// Apply the saved theme before the first render (landing and auth pages too)
store.dispatch(loadTheme());

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider store={store}>
      <ClerkWithAppTheme>
        <App />
      </ClerkWithAppTheme>
    </Provider>
  </BrowserRouter>,
);

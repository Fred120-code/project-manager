import { MoonIcon, SunIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toogleTheme } from "../features/themeSlice";

const ThemeToggle = ({ className = "" }) => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.theme);

  return (
    <button
      type="button"
      onClick={() => dispatch(toogleTheme())}
      aria-label={theme === "light" ? "Passer en mode sombre" : "Passer en mode clair"}
      className={`size-9 flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition ${className}`}
    >
      {theme === "light" ? (
        <MoonIcon className="size-4 text-zinc-700" />
      ) : (
        <SunIcon className="size-4 text-yellow-400" />
      )}
    </button>
  );
};

export default ThemeToggle;

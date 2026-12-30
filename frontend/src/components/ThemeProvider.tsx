import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";
type ThemeValue = { theme: Theme; toggleTheme: () => void };
const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (
      typeof document !== "undefined" &&
      document.documentElement.dataset.theme === "dark"
    )
      return "dark";
    try {
      return localStorage.getItem("neatcity-theme") === "dark"
        ? "dark"
        : localStorage.getItem("neatcity-theme") === "light"
          ? "light"
          : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.querySelectorAll('meta[name="theme-color"]').forEach((node) => {
      node.setAttribute("content", theme === "dark" ? "#0b1520" : "#f6f8f7");
    });
    try {
      localStorage.setItem("neatcity-theme", theme);
    } catch {
      /* Theme still works for this session. */
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () =>
        setTheme((current) => (current === "dark" ? "light" : "dark")),
    }),
    [theme],
  );
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}

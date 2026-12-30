import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      aria-pressed={isDark}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border p-1 shadow-inner transition-colors duration-300 focus-visible:ring-offset-2 ${
        isDark
          ? 'border-cyan-300/20 bg-slate-950'
          : 'border-emerald-200 bg-emerald-50'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-all duration-300 ease-out ${
          isDark
            ? 'translate-x-6 bg-cyan-300 text-slate-950'
            : 'translate-x-0 bg-white text-amber-500'
        }`}
      >
        {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      </span>
      <span
        aria-hidden="true"
        className={`ml-auto mr-1 h-1.5 w-1.5 rounded-full transition-opacity duration-300 ${
          isDark ? 'opacity-60 bg-cyan-200' : 'opacity-0'
        }`}
      />
    </button>
  );
}

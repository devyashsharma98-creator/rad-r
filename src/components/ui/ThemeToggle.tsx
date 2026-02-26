import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/ThemeContext";

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      type="button"
      size="sm"
      onClick={toggleTheme}
      className={`fixed bottom-12 right-8 z-[70] w-10 h-10 p-0 rounded-full shadow-lg border transition-all duration-300 ${
        theme === "dark"
          ? "bg-black/80 border-red-900/70 hover:bg-black hover:border-red-500/70 text-red-100 hover:text-white"
          : "bg-white/95 border-red-200 hover:bg-white hover:border-red-400 text-red-600 hover:text-red-700"
      }`}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </Button>
  );
};

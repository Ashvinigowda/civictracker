import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

export interface ThemeToggleProps {
  showLabel?: boolean;
  className?: string;
  variant?: ButtonProps["variant"];
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Accessible light/dark mode toggle backed by next-themes.
 * Always renders a non-empty aria-label (even prior to client mount) so
 * icon-only instances remain distinguishable in assistive tech and tests.
 */
export function ThemeToggle({
  showLabel = false,
  className,
  variant = "ghost",
}: ThemeToggleProps): JSX.Element {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const { resolvedTheme, setTheme } = useTheme();

  const isDark = mounted && resolvedTheme === "dark";
  const ariaLabel = !mounted
    ? "Toggle theme"
    : isDark
      ? "Switch to light mode"
      : "Switch to dark mode";

  return (
    <Button
      type="button"
      variant={variant}
      size={showLabel ? "sm" : "icon"}
      className={className}
      aria-label={ariaLabel}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {showLabel && <span>{isDark ? "Light Mode" : "Dark Mode"}</span>}
    </Button>
  );
}

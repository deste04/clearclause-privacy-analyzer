import { useEffect } from "react";

/** F focuses the field with this id. Skipped while typing or with modifiers. */
export function useFocusKey(id: string) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key.toLowerCase() !== "f") return;
      e.preventDefault();
      document.getElementById(id)?.focus();
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [id]);
}

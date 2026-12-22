import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";

/**
 * Opens the page of an analysis. The page comes from the server, and until it does the old one stays still:
 * it is fetched as soon as its address is known, before the click, and `isOpening` shows the wait that is left.
 */
export function useAnalysisLink(href: string | undefined) {
  const router = useRouter();
  const [isOpening, startOpening] = useTransition();

  useEffect(() => {
    if (!href) return;
    // Not at every key of an address typed by hand.
    const timer = setTimeout(() => router.prefetch(href, { kind: "full" }), 200);
    return () => clearTimeout(timer);
  }, [href, router]);

  return { isOpening, open: (to: string) => startOpening(() => router.push(to)) };
}

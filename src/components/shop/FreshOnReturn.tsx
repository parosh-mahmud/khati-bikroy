"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Browsers keep visited store pages for a few minutes. Coming back to the tab
 * (for example after saving a product in the admin tab) loads the latest version.
 */
export function FreshOnReturn() {
  const router = useRouter();
  useEffect(() => {
    let leftAt = 0;
    const onChange = () => {
      if (document.visibilityState === "hidden") leftAt = Date.now();
      else if (leftAt && Date.now() - leftAt > 3000) router.refresh();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [router]);
  return null;
}

"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";

const labels: Record<Locale, string> = {
  zh: "回到顶部",
  en: "Back to top",
};

export function BackToTop({ locale }: { locale: Locale }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      setIsVisible(window.scrollY > window.innerHeight);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <button
      type="button"
      aria-label={labels[locale]}
      title={labels[locale]}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed right-5 bottom-5 z-50 inline-flex size-12 items-center justify-center rounded-full bg-brand-blue text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal sm:right-8 sm:bottom-8"
    >
      <ArrowUp aria-hidden="true" size={22} strokeWidth={2.5} />
    </button>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 640px)");
    let frame = 0;
    const refresh = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const top = Math.max(window.scrollY || 0, document.scrollingElement?.scrollTop || 0);
        setVisible(phone.matches && top > 240);
      });
    };

    refresh();
    phone.addEventListener("change", refresh);
    window.addEventListener("scroll", refresh, { passive: true });
    window.visualViewport?.addEventListener("resize", refresh);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      phone.removeEventListener("change", refresh);
      window.removeEventListener("scroll", refresh);
      window.visualViewport?.removeEventListener("resize", refresh);
    };
  }, []);

  if (!visible) return null;
  return <button type="button" className="back-to-top" aria-label="Back to top" title="Back to top"
    onClick={() => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("channel-title")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
    }}>
    <ArrowUp size={24} strokeWidth={2.4} aria-hidden="true" />
  </button>;
}

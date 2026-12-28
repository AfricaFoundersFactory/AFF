"use client";

import { useEffect, useRef } from "react";

/**
 * Menu of the phone and tablet header. A plain <details>, so it opens without
 * JavaScript; this only closes it after a choice, a click elsewhere or Escape.
 */
export function MobileMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (event: Event) => {
      const node = menu.current;
      if (!node?.open) return;
      const target = event.target as Element;
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        node.querySelector("summary")?.focus();
      } else if (node.contains(target) && !target.closest("a")) return;
      node.open = false;
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details className="menu" ref={menu}>
      <summary>
        <i aria-hidden="true" />
        {label}
      </summary>
      <div className="panneau">{children}</div>
    </details>
  );
}

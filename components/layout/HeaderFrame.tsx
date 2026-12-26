"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > 12);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;

    const applyHeight = () => {
      document.documentElement.style.setProperty(
        "--aff-header-h",
        `${node.offsetHeight}px`,
      );
    };
    applyHeight();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", applyHeight);
      return () => window.removeEventListener("resize", applyHeight);
    }

    const observer = new ResizeObserver(applyHeight);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b px-5 transition-colors duration-300 ease-out sm:px-10 xl:px-8 2xl:px-[120px]",
          scrolled
            ? "border-aff-line bg-aff-bg/90 shadow-[var(--shadow-aff-card)] backdrop-blur-md"
            : "border-transparent bg-transparent shadow-none backdrop-blur-none",
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 xl:h-20 2xl:gap-6">
          {children}
        </div>
      </header>
      <div aria-hidden="true" style={{ height: "var(--aff-header-h)" }} />
    </>
  );
}

"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function NavLink({
  href,
  standalone,
  children,
}: {
  href: string;
  /** Page served outside the app router (public/sprint): full page load. */
  standalone?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = pathname === href;
  const className = cn(
    "whitespace-nowrap text-[14px] font-medium no-underline transition-colors",
    isActive ? "text-aff-text font-semibold" : "text-aff-muted hover:text-aff-text",
  );

  if (standalone) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}

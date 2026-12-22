"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** A header link that knows when it is the current page. prefetch={false}: see site-chrome.tsx. */
export function NavLink({ href, children }: { href: string; children: string }) {
  const current = usePathname() === href;
  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={current ? "page" : undefined}
      className="inline-flex min-h-touch min-w-touch items-center font-semibold decoration-primary decoration-2 underline-offset-4 hover:underline aria-[current=page]:underline"
    >
      {children}
    </Link>
  );
}

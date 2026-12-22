import Link from "next/link";
import { config } from "@/lib/config";
import { getT } from "@/lib/i18n-server";
import { Logo } from "@/components/kit/logo";
import { getMode } from "@/lib/launch-server";
import { pages } from "@/lib/pages";
import { LangToggle } from "@/components/kit/lang-toggle";
import { NavLink } from "@/components/kit/nav-link";

// prefetch={false} on every <Link>: a prefetch still in flight when the visitor navigates is reported by WebKit as a
// page error ("... due to access control checks"). On a demo this small the prefetch buys nothing.
const linkClass = "inline-flex min-h-touch min-w-touch items-center font-semibold underline-offset-4 hover:underline";

/**
 * The event strip: what this build is, what is simulated, and the three things a judge looks for (slides, video, source).
 * Links appear only when set in kit.config.json. They leave the site, so they do not compete with the one primary action.
 * Not sticky, no glass.
 */
export async function NoticeBar() {
  const { t } = await getT();
  const links = [
    { href: config.slides, label: t("notice.slides") },
    { href: config.video, label: t("notice.video") },
    { href: config.repo, label: t("notice.source") },
  ].filter((link) => link.href);
  return (
    <div className="bg-foreground text-background">
      <p className="mx-auto max-w-content px-5 py-2.5 text-sm sm:px-8" data-testid="notice">
        {t("notice.text")}
        {links.map((link) => (
          <a key={link.label} href={link.href} className="ml-3 font-semibold whitespace-nowrap underline underline-offset-4">
            {link.label}
          </a>
        ))}
      </p>
    </div>
  );
}

/** The page links get their own row on a phone, so they and the language switch both fit at 320 px. */
export async function SiteHeader() {
  const [{ t }, mode] = await Promise.all([getT(), getMode()]);
  return (
    <header className="mx-auto flex max-w-content flex-wrap items-center gap-x-6 px-5 py-2 sm:px-8 sm:py-3">
      <Link href="/" prefetch={false} aria-label={t("nav.home")} className="mr-auto inline-flex min-h-touch items-center">
        <Logo />
      </Link>
      {mode !== "holding" && (
        <nav aria-label={t("nav.pages")} className="order-last flex w-full gap-x-6 sm:order-none sm:w-auto">
          {pages.map((page) => (
            <NavLink key={page.path} href={page.path}>
              {t(page.label)}
            </NavLink>
          ))}
        </nav>
      )}
      <LangToggle />
    </header>
  );
}

export async function SiteFooter() {
  const { t } = await getT();
  return (
    <footer className="mt-section border-t">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-6 text-sm sm:px-8">
        <p className="text-muted-foreground">
          {t("footer.built")} {t("footer.limits")}
        </p>
        <nav className="flex flex-wrap items-center gap-x-6">
          {config.repo && (
            <a href={config.repo} className={linkClass}>
              {t("footer.source")}
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
}

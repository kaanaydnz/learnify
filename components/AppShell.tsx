"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Menu, X } from "lucide-react";
import Logo from "./Logo";
import { HOME, STUDENT_HOME, TEACHER_TOOLS, spaceOf, type NavItem } from "./tools";
import LanguageSwitch from "./LanguageSwitch";
import SpaceSwitcher from "./SpaceSwitcher";
import { useLocale } from "./LocaleProvider";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const space = spaceOf(pathname);
  const student = space === "student";
  const logoHref = student ? STUDENT_HOME : "/";

  const item = ({ href, label, icon: Icon }: NavItem) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined}
        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100"}`}>
        <Icon className="h-[18px] w-[18px]" aria-hidden /> {t(label)}
      </Link>
    );
  };

  // Teacher Space shows the dashboard and the teacher tools. Student Space deliberately shows no tool list.
  const teacherLinks = (
    <nav className="flex flex-col gap-1" aria-label={t("nav.main")}>
      {item(HOME)}
      <p className="mb-1 mt-4 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t("space.teacher")}</p>
      {TEACHER_TOOLS.map(item)}
    </nav>
  );
  const backLink = (
    <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100">
      <ArrowLeft className="h-4 w-4" aria-hidden /> {t("space.backTeacher")}
    </Link>
  );
  const links = student ? backLink : teacherLinks;

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/70 bg-white p-5 print:hidden lg:block">
        <Link href={logoHref} className="mb-6 block"><Logo /></Link>
        <SpaceSwitcher space={space} className="mb-5" />
        {links}
        <div className="mt-8 px-3"><LanguageSwitch /></div>
        <p className="mt-4 px-3 text-xs leading-relaxed text-slate-400">{student ? t("space.studentNote") : t("brand.tagline")}</p>
      </aside>

      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 px-4 py-2.5 backdrop-blur print:hidden lg:hidden">
        <div className="flex items-center justify-between">
          <Link href={logoHref}><Logo /></Link>
          <div className="flex items-center gap-2">
            <LanguageSwitch />
            {!student && (
              <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" onClick={() => setOpen((o) => !o)} aria-label={open ? t("menu.close") : t("menu.open")} aria-expanded={open}>
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>
        <SpaceSwitcher space={space} className="mt-2.5" />
      </header>
      {open && !student && <div className="border-b border-slate-200 bg-white p-3 shadow-card print:hidden lg:hidden">{links}</div>}

      <main className={`min-w-0 flex-1 ${student ? "px-3 py-3 sm:px-8 lg:px-10 lg:py-6" : "px-4 py-8 sm:px-8 lg:px-12 lg:py-10"}`}>
        <div className={`mx-auto ${student ? "max-w-3xl" : "max-w-5xl"}`}>{children}</div>
      </main>
    </div>
  );
}

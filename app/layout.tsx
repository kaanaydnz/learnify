import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import { LocaleProvider } from "@/components/LocaleProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Learnify – AI-powered tools for smarter teaching", template: "%s · Learnify" },
  description: "Lesson planning, assessment creation and learning gap analysis in one AI-powered workspace for teachers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><LocaleProvider><AppShell>{children}</AppShell></LocaleProvider></body>
    </html>
  );
}

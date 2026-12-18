import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import { LocaleProvider } from "@/components/LocaleProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Learnify – AI-powered tools for smarter teaching", template: "%s · Learnify" },
  description: "Lesson planning and essay feedback for teachers, plus a guided AI study chatbot for students, in one workspace.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><LocaleProvider><AppShell>{children}</AppShell></LocaleProvider></body>
    </html>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NAV } from "@/components/tools";

export default function Dashboard() {
  const tools = NAV.slice(1);
  return (
    <div>
      <div className="mb-10">
        <p className="mb-2 text-sm font-medium text-brand-600">Welcome to Learnify</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">AI-powered tools for smarter teaching.</h1>
        <p className="mt-3 max-w-2xl text-slate-500">
          Plan lessons, build assessments and understand where students struggle, all in one workspace.
          Generated content defaults to Turkish and can be switched to English in each tool.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {tools.map(({ href, label, icon: Icon, description }, i) => (
          <Link key={href} href={href} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand-200">
            <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden /></span>
            <span className="mb-1 text-xs font-medium text-slate-400">Tool {i + 1}</span>
            <h2 className="text-lg font-semibold text-slate-900">{label}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{description}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600">
              Open tool <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        ))}
      </div>

      <div className="card mt-8 p-6">
        <h2 className="font-semibold text-slate-900">A connected teaching workflow</h2>
        <ol className="mt-4 grid gap-4 text-sm text-slate-600 sm:grid-cols-3">
          <li><span className="font-medium text-slate-800">1. Plan.</span> Turn curriculum outcomes into a lesson plan.</li>
          <li><span className="font-medium text-slate-800">2. Assess.</span> Generate questions that match the same objectives.</li>
          <li><span className="font-medium text-slate-800">3. Analyze.</span> Paste results to find gaps and plan what to reteach.</li>
        </ol>
      </div>
    </div>
  );
}

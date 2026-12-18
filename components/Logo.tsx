import { GraduationCap } from "lucide-react";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
        <GraduationCap className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <span className="text-lg font-semibold tracking-tight text-slate-900">
        Learn<span className="text-brand-600">ify</span>
      </span>
    </span>
  );
}

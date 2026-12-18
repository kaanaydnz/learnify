import type { Assessment, Doc, GapAnalysis, LessonPlan } from "./types";

export function docToText(doc: Doc): string {
  const out: string[] = [doc.title, "=".repeat(Math.min(doc.title.length, 60))];
  if (doc.subtitle) out.push(doc.subtitle);
  for (const s of doc.sections) {
    out.push("", s.heading.toUpperCase());
    for (const b of s.blocks) {
      if ("p" in b) out.push(b.p);
      else if ("h" in b) out.push(`${b.h}`);
      else if ("ul" in b) b.ul.forEach((x) => out.push(`- ${x}`));
      else b.ol.forEach((x, i) => out.push(`${i + 1}. ${x}`));
    }
  }
  return out.join("\n");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function docToHtml(doc: Doc): string {
  const body = doc.sections.map((s) =>
    `<h2>${esc(s.heading)}</h2>` + s.blocks.map((b) => {
      if ("p" in b) return `<p>${esc(b.p).replace(/\n/g, "<br>")}</p>`;
      if ("h" in b) return `<h3>${esc(b.h)}</h3>`;
      if ("ul" in b) return `<ul>${b.ul.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
      return `<ol>${b.ol.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    }).join("")).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(doc.title)}</title>
<style>
body{font-family:Georgia,'Times New Roman',serif;max-width:780px;margin:40px auto;padding:0 24px;color:#1f1d3a;line-height:1.55}
h1{font-size:26px;margin-bottom:4px}h2{font-size:16px;text-transform:uppercase;letter-spacing:.06em;color:#5a31cc;border-bottom:1px solid #e0dcf5;padding-bottom:4px;margin-top:28px}
h3{font-size:15px;margin:14px 0 4px}.sub{color:#6b6892;margin:0}li{margin:3px 0}
@media print{body{margin:0;max-width:none}h2{break-after:avoid}li,p{break-inside:avoid}}
</style></head><body><h1>${esc(doc.title)}</h1>${doc.subtitle ? `<p class="sub">${esc(doc.subtitle)}</p>` : ""}${body}
<p class="sub" style="margin-top:32px;font-size:12px">Generated with Learnify</p></body></html>`;
}

export function downloadDoc(doc: Doc) {
  const blob = new Blob([docToHtml(doc)], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug = doc.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 50) || "learnify";
  a.href = url; a.download = `${slug}.html`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function lessonToDoc(p: LessonPlan, meta: string): Doc {
  const act = (a: { title: string; durationMinutes?: number; description: string }) =>
    `${a.title}${a.durationMinutes ? ` (${a.durationMinutes} min)` : ""}: ${a.description}`;
  return {
    title: p.title, subtitle: meta,
    sections: [
      { heading: "Learning objectives", blocks: [{ ul: p.objectives }] },
      { heading: "Required materials", blocks: [{ ul: p.materials }] },
      { heading: "Introduction / warm-up", blocks: [{ p: act(p.warmUp) }] },
      { heading: "Main teaching activities", blocks: [{ ol: p.mainActivities.map(act) }] },
      { heading: "Student engagement activities", blocks: [{ ul: p.engagementActivities.map(act) }] },
      { heading: "Assessment methods", blocks: [{ ul: p.assessmentMethods }] },
      { heading: "Lesson conclusion", blocks: [{ p: p.conclusion }] },
      { heading: "Suggested homework", blocks: [{ p: p.homework }] },
    ],
  };
}

export function assessmentToDoc(a: Assessment, meta: string, withKey: boolean): Doc {
  const sections: Doc["sections"] = [{
    heading: "Questions",
    blocks: a.questions.flatMap((q) => {
      const blocks: Doc["sections"][number]["blocks"] = [{ h: `${q.number}. ${q.question}` }];
      if (q.options.length) blocks.push({ ul: q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`) });
      blocks.push({ p: `Objective: ${q.objective}` });
      return blocks;
    }),
  }];
  if (withKey) sections.push({
    heading: "Answer key",
    blocks: [{ ol: a.questions.map((q) => `${q.correctAnswer} — ${q.explanation}`) }],
  });
  return { title: a.title, subtitle: meta, sections };
}

export function gapToDoc(g: GapAnalysis, meta: string): Doc {
  return {
    title: "Learning gap analysis", subtitle: meta,
    sections: [
      { heading: "Overall performance summary", blocks: [{ p: g.summary }] },
      { heading: "Data limitations", blocks: [{ p: g.dataLimitations }] },
      { heading: "Learning objectives", blocks: [{ ul: g.objectiveMastery.map((o) => `${o.objective}${o.masteryPercent != null ? ` — ${o.masteryPercent}%` : ""}: ${o.evidence}`) }] },
      { heading: "Identified learning gaps", blocks: [{ ul: g.gaps.map((x) => `[${x.severity}] ${x.title}: ${x.description}`) }] },
      { heading: "Common mistakes and misconceptions", blocks: [{ ul: g.misconceptions.map((m) => `${m.misconception} (${m.evidence})`) }] },
      { heading: "Suggested activities", blocks: [{ ul: g.activities.map((x) => `${x.title}: ${x.description}`) }] },
      { heading: "Support recommendations", blocks: [{ ul: g.recommendations.map((r) => `${r.focus}: ${r.support}`) }] },
    ],
  };
}

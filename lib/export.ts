import type { Tr } from "./dict";
import type { Doc, EssayCriterion, EssayFeedback, LessonPlan } from "./types";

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
  return `<!doctype html><html lang="${esc(doc.lang)}"><head><meta charset="utf-8"><title>${esc(doc.title)}</title>
<style>
body{font-family:Georgia,'Times New Roman',serif;max-width:780px;margin:40px auto;padding:0 24px;color:#1f1d3a;line-height:1.55}
h1{font-size:26px;margin-bottom:4px}h2{font-size:16px;text-transform:uppercase;letter-spacing:.06em;color:#5a31cc;border-bottom:1px solid #e0dcf5;padding-bottom:4px;margin-top:28px}
h3{font-size:15px;margin:14px 0 4px}.sub{color:#6b6892;margin:0}li{margin:3px 0}
@media print{body{margin:0;max-width:none}h2{break-after:avoid}li,p{break-inside:avoid}}
</style></head><body><h1>${esc(doc.title)}</h1>${doc.subtitle ? `<p class="sub">${esc(doc.subtitle)}</p>` : ""}${body}
<p class="sub" style="margin-top:32px;font-size:12px">${esc(doc.footer)}</p></body></html>`;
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

export function lessonToDoc(p: LessonPlan, meta: string, tr: Tr, lang: string): Doc {
  const act = (a: { title: string; durationMinutes?: number; description: string }) =>
    `${a.title}${a.durationMinutes ? ` (${a.durationMinutes} ${tr("unit.min")})` : ""}: ${a.description}`;
  return {
    title: p.title, subtitle: meta, footer: tr("doc.footer"), lang,
    sections: [
      { heading: tr("s.objectives"), blocks: [{ ul: p.objectives }] },
      { heading: tr("s.materials"), blocks: [{ ul: p.materials }] },
      { heading: tr("s.warmup"), blocks: [{ p: act(p.warmUp) }] },
      { heading: tr("s.main"), blocks: [{ ol: p.mainActivities.map(act) }] },
      { heading: tr("s.engagement"), blocks: [{ ul: p.engagementActivities.map(act) }] },
      { heading: tr("s.assessmentMethods"), blocks: [{ ul: p.assessmentMethods }] },
      { heading: tr("s.conclusion"), blocks: [{ p: p.conclusion }] },
      { heading: tr("s.homework"), blocks: [{ p: p.homework }] },
    ],
  };
}

export function essayToDoc(f: EssayFeedback, meta: string, tr: Tr, lang: string): Doc {
  const crit = (c: EssayCriterion) => tr(`es.crit.${c}` as "es.crit.argument");
  return {
    title: tr("es.docTitle"), subtitle: meta, footer: tr("doc.footer"), lang,
    sections: [
      { heading: `${tr("es.scores")} (${tr("es.overall")}: ${f.overall}/10)`, blocks: [{ ul: f.criteria.map((c) => `${crit(c.criterion)} — ${c.score}/10: ${c.justification}`) }] },
      {
        heading: tr("es.inline"),
        blocks: [{
          ol: f.inline.map((x) =>
            `[${tr(x.type === "strength" ? "es.strength" : "es.improve")} · ${crit(x.criterion)}] “${x.quote}” — ${x.comment} ${tr("es.suggestion")}: ${x.suggestion}`),
        }],
      },
      { heading: tr("es.studentSummary"), blocks: [{ p: f.summary }] },
    ],
  };
}

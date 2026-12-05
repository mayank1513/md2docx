import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { PatchDemo } from "@/components/patch-demo";

export const metadata: Metadata = {
  title: "DOCX Template Patcher Demo",
  description:
    "Interactive demonstration of @m2d/patch: detect placeholders in a .docx template and inject MDAST trees (tables, lists, math, inline runs) directly in the browser.",
  openGraph: {
    title: "DOCX Template Patcher Demo | Md2Docx",
    description:
      "Interactive demonstration of @m2d/patch: detect placeholders in a .docx template and inject MDAST trees directly in the browser.",
  },
};

export default function PatchPage() {
  return (
    <main className="flex flex-col flex-1 w-full bg-background text-foreground antialiased selection:bg-primary/30">
      <div className="pt-12 pb-6 px-4 text-center border-b border-border/40 bg-muted/10">
        <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary mb-3">
          🧩 @m2d/patch
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground mb-3">
          DOCX Template Patcher
        </h1>
        <p className="max-w-2xl mx-auto text-sm md:text-base text-muted-foreground leading-relaxed">
          Upload any branded <code>.docx</code> template or use the sample
          template below. <code>@m2d/patch</code> detects{" "}
          <code>{"{{placeholders}}"}</code> and injects compiled MDAST nodes
          while preserving your template&apos;s styling.
        </p>
      </div>

      <PatchDemo />

      <Footer />
    </main>
  );
}

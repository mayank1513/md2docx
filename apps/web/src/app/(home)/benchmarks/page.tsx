import type { Metadata } from "next";
import { BenchmarksDemo } from "@/components/benchmarks-demo";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Live Benchmarks & Plugin Matrix | md2docx",
  description:
    "Run live in-browser benchmarks across @m2d/md2docx targets, syntax highlighters, OffscreenCanvas Web Workers, and @m2d/image-wasm.",
};

/**
 * Dedicated route hosting live in-browser DOCX compilation benchmarks and plugin selection matrix.
 */
export default function BenchmarksPage() {
  return (
    <main className="flex-1 flex flex-col">
      <div className="pt-12 pb-6 px-4 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4">
          Live In-Browser Benchmark Suite
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mb-3">
          Performance Benchmarks &amp; Plugin Matrix
        </h1>
        <p className="text-muted-foreground text-base">
          Measure real compilation latency, main-thread blocking (Total Blocking
          Time), output archive size, and edge-case resilience directly in your
          browser.
        </p>
      </div>
      <BenchmarksDemo />
      <Footer />
    </main>
  );
}

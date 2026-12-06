"use client";

import {
  Activity,
  AlertCircle,
  BarChart3,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Loader2,
  Play,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CachePill } from "../docx-demo/cache-pill";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  type BenchmarkCaseDef,
  type BenchmarkCaseResult,
  type BenchmarkSuiteId,
  executeBenchmarkCase,
  formatBenchmarkMarkdownReport,
  GRAPHICS_IMAGE_COUNTS,
  getBenchmarkSuites,
  PLUGIN_DECISION_MATRIX,
} from "./scenarios";

interface EnvTelemetry {
  cores: number | string;
  offscreenCanvas: boolean;
  webAssembly: boolean;
  longTaskApi: boolean;
  memoryApi: boolean;
}

const initialResultsState = (): Record<string, BenchmarkCaseResult> => {
  const map: Record<string, BenchmarkCaseResult> = {};
  for (const suite of getBenchmarkSuites()) {
    for (const c of suite.cases) {
      map[c.id] = {
        id: c.id,
        suiteId: c.suiteId,
        name: c.name,
        pkg: c.pkg,
        description: c.description,
        status: "idle",
      };
    }
  }
  return map;
};

/**
 * Interactive live benchmark runner and plugin comparison dashboard.
 */
export const BenchmarksDemo = () => {
  const [graphicsImageCount, setGraphicsImageCount] = useState<number>(12);
  const suites = useMemo(
    () => getBenchmarkSuites({ graphicsImageCount }),
    [graphicsImageCount],
  );
  const [results, setResults] =
    useState<Record<string, BenchmarkCaseResult>>(initialResultsState);
  const [runningSuite, setRunningSuite] = useState<
    BenchmarkSuiteId | "all" | null
  >(null);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [telemetry, setTelemetry] = useState<EnvTelemetry>({
    cores: "-",
    offscreenCanvas: false,
    webAssembly: false,
    longTaskApi: false,
    memoryApi: false,
  });

  useEffect(() => {
    setTelemetry({
      cores: navigator.hardwareConcurrency || "N/A",
      offscreenCanvas: typeof OffscreenCanvas !== "undefined",
      webAssembly: typeof WebAssembly !== "undefined",
      longTaskApi:
        typeof PerformanceObserver !== "undefined" &&
        Boolean(PerformanceObserver.supportedEntryTypes?.includes("longtask")),
      memoryApi: Boolean(
        (performance as unknown as { memory?: unknown }).memory,
      ),
    });
  }, []);

  const totalCases = useMemo(
    () => suites.reduce((acc, s) => acc + s.cases.length, 0),
    [suites],
  );

  const completedCases = useMemo(
    () =>
      Object.values(results).filter(
        (r) => r.status === "passed" || r.status === "error",
      ).length,
    [results],
  );

  const runCases = async (
    cases: BenchmarkCaseDef[],
    scope: BenchmarkSuiteId | "all",
  ) => {
    if (runningSuite) return;
    setRunningSuite(scope);
    try {
      for (const benchCase of cases) {
        setActiveCaseId(benchCase.id);
        setResults((prev) => ({
          ...prev,
          [benchCase.id]: {
            ...prev[benchCase.id],
            status: "running",
            error: undefined,
          },
        }));
        const res = await executeBenchmarkCase(benchCase);
        setResults((prev) => ({ ...prev, [benchCase.id]: res }));
      }
    } finally {
      setActiveCaseId(null);
      setRunningSuite(null);
    }
  };

  const handleRunAll = () => {
    const allCases = suites.flatMap((s) => s.cases);
    void runCases(allCases, "all");
  };

  const handleRunSuite = (suiteId: BenchmarkSuiteId) => {
    const suite = suites.find((s) => s.id === suiteId);
    if (suite) void runCases(suite.cases, suiteId);
  };

  const handleReset = () => {
    if (runningSuite) return;
    setResults(initialResultsState());
  };

  const handleCopyReport = async () => {
    const md = formatBenchmarkMarkdownReport(results, suites);
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadReport = () => {
    const md = formatBenchmarkMarkdownReport(results, suites);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `md2docx-benchmarks-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="py-10">
      <div className="container mx-auto px-4 max-w-7xl space-y-8">
        {/* Control Bar & Environment Telemetry */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                onClick={handleRunAll}
                disabled={runningSuite !== null}
                className="cursor-pointer gap-2"
              >
                {runningSuite === "all" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {runningSuite === "all"
                  ? `Running (${completedCases}/${totalCases})...`
                  : "Run All Benchmark Suites"}
              </Button>

              <Button
                variant="outline"
                onClick={handleReset}
                disabled={runningSuite !== null}
                className="cursor-pointer gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </Button>

              <CachePill refreshTrigger={completedCases} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCopyReport}
                className="cursor-pointer gap-1.5"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? "Copied Markdown" : "Copy Report"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDownloadReport}
                className="cursor-pointer gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export .md
              </Button>
            </div>
          </div>

          {/* Hardware / Browser Capabilities Strip */}
          <div className="pt-3 border-t border-border/60 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <Cpu className="w-3.5 h-3.5 text-primary" />
              Live Environment:
            </span>
            <span>
              CPU Threads:{" "}
              <strong className="text-foreground">{telemetry.cores}</strong>
            </span>
            <span>
              OffscreenCanvas:{" "}
              <strong
                className={
                  telemetry.offscreenCanvas
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-500"
                }
              >
                {telemetry.offscreenCanvas ? "Supported" : "Fallback"}
              </strong>
            </span>
            <span>
              WebAssembly:{" "}
              <strong
                className={
                  telemetry.webAssembly
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-destructive"
                }
              >
                {telemetry.webAssembly ? "Supported" : "Unavailable"}
              </strong>
            </span>
            <span>
              LongTask Observer:{" "}
              <strong className="text-foreground">
                {telemetry.longTaskApi ? "Active (TBT ms)" : "Not exposed"}
              </strong>
            </span>
            <span>
              JS Heap API:{" "}
              <strong className="text-foreground">
                {telemetry.memoryApi ? "Active (MB)" : "Chromium-only"}
              </strong>
            </span>
          </div>
        </div>

        {/* Benchmark Suites */}
        <div className="space-y-8">
          {suites.map((suite) => {
            const suiteResults = suite.cases.map((c) => results[c.id]);
            const passed = suiteResults.filter(
              (r) => r.status === "passed" && typeof r.wallTimeMs === "number",
            );
            const maxWallMs = Math.max(
              1,
              ...passed.map((r) => r.wallTimeMs ?? 0),
            );
            const minWallMs =
              passed.length > 0
                ? Math.min(...passed.map((r) => r.wallTimeMs ?? Infinity))
                : null;
            const fastestCase = passed.find((r) => r.wallTimeMs === minWallMs);

            return (
              <div
                key={suite.id}
                className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden"
              >
                {/* Suite Header */}
                <div className="p-5 border-b border-border/60 bg-muted/20 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="text-[11px]">
                        {suite.badge}
                      </Badge>
                      <h2 className="text-lg font-bold text-foreground">
                        {suite.title}
                      </h2>
                      {fastestCase && (
                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                          Fastest: {fastestCase.name} ({fastestCase.wallTimeMs}
                          ms)
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {suite.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {suite.id === "graphics" && (
                      <div
                        className="inline-flex items-center gap-1 bg-background p-0.5 rounded-lg border border-border/70 text-xs"
                        title="Number of unique SVGs per benchmark run"
                      >
                        <span className="px-2 text-muted-foreground font-medium">
                          SVGs:
                        </span>
                        {GRAPHICS_IMAGE_COUNTS.map((count) => (
                          <button
                            key={count}
                            type="button"
                            disabled={runningSuite !== null}
                            onClick={() => setGraphicsImageCount(count)}
                            className={`px-2 py-1 rounded-md font-mono font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                              graphicsImageCount === count
                                ? "bg-primary text-primary-foreground shadow-xs"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`}
                          >
                            {count}
                          </button>
                        ))}
                      </div>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRunSuite(suite.id)}
                      disabled={runningSuite !== null}
                      className="cursor-pointer gap-1.5 shrink-0"
                    >
                      {runningSuite === suite.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      {runningSuite === suite.id ? "Running..." : "Run Suite"}
                    </Button>
                  </div>
                </div>

                {/* Visual Comparison Bar Chart (Shown when at least 1 case passed) */}
                {passed.length > 0 && (
                  <div className="px-5 py-4 border-b border-border/50 bg-background/40 space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <BarChart3 className="w-3.5 h-3.5 text-primary" />
                        Visual Latency & Main-Thread Blocking Comparison
                      </span>
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-primary inline-block" />
                          Wall Time (ms)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
                          Main-Thread Blocking (ms)
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {suite.cases.map((c) => {
                        const r = results[c.id];
                        if (r.status !== "passed" || r.wallTimeMs === undefined)
                          return null;
                        const widthPct = Math.max(
                          4,
                          Math.round((r.wallTimeMs / maxWallMs) * 100),
                        );
                        const blockPct =
                          r.blockingTimeMs && r.wallTimeMs > 0
                            ? Math.min(
                                widthPct,
                                Math.round(
                                  (r.blockingTimeMs / maxWallMs) * 100,
                                ),
                              )
                            : 0;
                        const multiplier =
                          minWallMs && minWallMs > 0
                            ? (r.wallTimeMs / minWallMs).toFixed(2)
                            : "1.00";

                        return (
                          <div key={c.id} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-foreground truncate pr-2">
                                {c.name}
                              </span>
                              <span className="font-mono text-muted-foreground shrink-0">
                                {r.wallTimeMs} ms
                                {r.blockingTimeMs !== null &&
                                r.blockingTimeMs !== undefined
                                  ? ` (${r.blockingTimeMs} ms blocked)`
                                  : ""}{" "}
                                ·{" "}
                                {multiplier === "1.00"
                                  ? "1.00x (baseline)"
                                  : `${multiplier}x`}
                              </span>
                            </div>
                            <div className="h-3 w-full rounded-full bg-muted overflow-hidden relative">
                              <div
                                className="h-full bg-primary/85 rounded-full transition-all duration-300"
                                style={{ width: `${widthPct}%` }}
                              />
                              {blockPct > 0 && (
                                <div
                                  className="h-full bg-amber-500/90 rounded-full absolute top-0 left-0 transition-all duration-300"
                                  style={{ width: `${blockPct}%` }}
                                  title={`Main-thread blocking: ${r.blockingTimeMs}ms`}
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Comparison Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase text-muted-foreground bg-muted/30 border-b border-border/60">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Benchmark</th>
                        <th className="py-3 px-4 font-semibold">Package</th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Wall Time
                        </th>
                        <th className="py-3 px-4 font-semibold text-right">
                          UI Blocking (TBT)
                        </th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Output Size
                        </th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Heap Delta
                        </th>
                        <th className="py-3 px-4 font-semibold text-center">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {suite.cases.map((c) => {
                        const r = results[c.id];
                        const isRunning = activeCaseId === c.id;
                        return (
                          <tr
                            key={c.id}
                            className={`transition-colors ${
                              isRunning ? "bg-primary/5" : "hover:bg-muted/20"
                            }`}
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-foreground">
                                  {c.name}
                                </span>
                                <Link
                                  href={c.docsUrl}
                                  className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline shrink-0"
                                  title={`Read ${c.pkg} documentation`}
                                >
                                  Docs
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </Link>
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5">
                                {r.note
                                  ? `${c.description} — ${r.note}`
                                  : c.description}
                              </div>
                              <div className="text-[11px] text-foreground/80 mt-1">
                                <span className="font-semibold text-muted-foreground">
                                  Fidelity:
                                </span>{" "}
                                {c.fidelityNote}
                              </div>
                              {r.error && (
                                <div className="text-xs text-destructive mt-1 font-mono">
                                  {r.error}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-primary whitespace-nowrap">
                              {c.pkg}
                            </td>
                            <td className="py-3 px-4 text-right font-mono whitespace-nowrap">
                              {r.wallTimeMs !== undefined
                                ? `${r.wallTimeMs} ms`
                                : "—"}
                            </td>
                            <td className="py-3 px-4 text-right font-mono whitespace-nowrap">
                              {r.blockingTimeMs !== null &&
                              r.blockingTimeMs !== undefined ? (
                                <span
                                  className={
                                    r.blockingTimeMs > 100
                                      ? "text-amber-600 dark:text-amber-400 font-semibold"
                                      : "text-emerald-600 dark:text-emerald-400"
                                  }
                                >
                                  {r.blockingTimeMs} ms
                                  {typeof r.longTaskCount === "number"
                                    ? ` (${r.longTaskCount})`
                                    : ""}
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="py-3 px-4 text-right font-mono whitespace-nowrap">
                              {r.outputSizeKb !== undefined
                                ? `${r.outputSizeKb} KB`
                                : "—"}
                            </td>
                            <td className="py-3 px-4 text-right font-mono whitespace-nowrap">
                              {r.heapDeltaMb !== null &&
                              r.heapDeltaMb !== undefined
                                ? `${r.heapDeltaMb >= 0 ? "+" : ""}${r.heapDeltaMb} MB`
                                : "—"}
                            </td>
                            <td className="py-3 px-4 text-center whitespace-nowrap">
                              {r.status === "idle" && (
                                <Badge variant="outline" className="text-xs">
                                  Ready
                                </Badge>
                              )}
                              {r.status === "running" && (
                                <Badge className="bg-primary/15 text-primary border-primary/30 gap-1">
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  Running
                                </Badge>
                              )}
                              {r.status === "passed" && (
                                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Pass
                                </Badge>
                              )}
                              {r.status === "error" && (
                                <Badge variant="destructive" className="gap-1">
                                  <AlertCircle className="w-3 h-3" />
                                  Error
                                </Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>

        {/* Plugin Selection Decision Matrix */}
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="p-5 border-b border-border/60 bg-muted/20 flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-primary" />
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Plugin Selection Guide — Choose the Right Stack
              </h2>
              <p className="text-sm text-muted-foreground">
                Match your runtime constraints, bundle budget, and fidelity
                requirements to the ideal plugin combination.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-muted-foreground bg-muted/30 border-b border-border/60">
                <tr>
                  <th className="py-3 px-4 font-semibold">Layer</th>
                  <th className="py-3 px-4 font-semibold">Package</th>
                  <th className="py-3 px-4 font-semibold">
                    Fidelity &amp; Accuracy
                  </th>
                  <th className="py-3 px-4 font-semibold">Best For</th>
                  <th className="py-3 px-4 font-semibold">Tradeoff</th>
                  <th className="py-3 px-4 font-semibold">Runtime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {PLUGIN_DECISION_MATRIX.map((row) => (
                  <tr key={row.packageName} className="hover:bg-muted/20">
                    <td className="py-3 px-4 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold whitespace-nowrap">
                      <Link
                        href={row.docsUrl}
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        {row.packageName}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-foreground/90 text-xs">
                      {row.fidelity}
                    </td>
                    <td className="py-3 px-4 text-foreground">{row.bestFor}</td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {row.tradeoff}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <Badge variant="outline" className="text-[11px]">
                        <Activity className="w-3 h-3 mr-1 text-primary" />
                        {row.runtime}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

"use client";

import { detectPlaceholders, patchDocx } from "@m2d/patch";
import { remarkSection } from "@m2d/remark-section";
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { Download, FileUp, Loader2, RotateCcw, Sparkles } from "lucide-react";
import type { Root } from "mdast";
import { useCallback, useEffect, useState } from "react";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { DocxViewer } from "@/components/docx-demo/docx-viewer";
import { getActiveClientPlugins } from "@/components/docx-demo/generator";
import { PluginPipeline } from "@/components/docx-demo/plugin-pipeline";
import type { CodeEngine, PluginId } from "@/components/docx-demo/types";
import { downloadBlob } from "@/components/docx-demo/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const mdParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkFrontmatter)
  .use(remarkSection);

const DEFAULT_ENABLED_PLUGINS: Record<PluginId, boolean> = {
  frontmatter: true,
  code: true,
  mermaid: true,
  html: true,
  list: true,
  math: true,
  table: true,
  emoji: true,
  image: true,
};

const DELIMITER_PRESETS = {
  curly: { label: "{{ key }}", start: "{{", end: "}}" },
  angle: { label: "<< key >>", start: "<<", end: ">>" },
} as const;

type DelimiterMode = keyof typeof DELIMITER_PRESETS;

const DEFAULT_PATCH_VALUES: Record<
  string,
  { mode: "paragraph" | "document"; content: string }
> = {
  company_name: {
    mode: "paragraph",
    content: "**Acme Enterprise** :rocket:",
  },
  report_date: {
    mode: "paragraph",
    content: "December 2026",
  },
  report_body: {
    mode: "document",
    content: [
      "## Quarterly Architecture Summary",
      "",
      "All AST-to-OpenXML pipelines are operating at **99.98% reliability**.",
      "",
      "```mermaid",
      "graph LR",
      "  A[Template .docx] --> B[detectPlaceholders]",
      "  B --> C[MDAST Patches]",
      "  C --> D[Patched .docx]",
      "```",
      "",
      "1. Decoupled `docx` first argument in `@m2d/core` v2",
      "2. Shipped `@m2d/patch` for template-driven document generation",
      "",
      "| Metric | Q3 | Q4 | Delta |",
      "| :--- | :---: | :---: | ---: |",
      "| Throughput | 1,240/s | 1,890/s | +52% |",
      "| Bundle Size | 48 KB | 31 KB | -35% |",
      "",
      "```ts",
      "const out = await patchDocx({ data: template, patches: { report_body: ast } });",
      "```",
      "",
      "Inline math check: $E = mc^2$.",
    ].join("\n"),
  },
};

const createSampleTemplateBytes = async (
  start: string,
  end: string,
): Promise<Uint8Array> => {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.TITLE,
            children: [
              new TextRun({ text: "Executive Report — ", bold: true }),
              new TextRun({ text: `${start}company_name${end}` }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Prepared: ",
                italics: true,
                color: "64748B",
              }),
              new TextRun({
                text: `${start}report_date${end}`,
                color: "64748B",
              }),
            ],
          }),
          new Paragraph({ children: [new TextRun("")] }),
          new Paragraph({
            children: [new TextRun(`${start}report_body${end}`)],
          }),
        ],
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  return new Uint8Array(await blob.arrayBuffer());
};

/**
 * Interactive workbench demonstrating AST-driven .docx template patching via @m2d/patch.
 */
export const PatchDemo = () => {
  const [templateBytes, setTemplateBytes] = useState<Uint8Array | null>(null);
  const [templateName, setTemplateName] = useState("sample-template.docx");
  const [isCustomTemplate, setIsCustomTemplate] = useState(false);
  const [delimiterMode, setDelimiterMode] = useState<DelimiterMode>("curly");
  const [trimPlaceholders, setTrimPlaceholders] = useState(true);
  const [placeholders, setPlaceholders] = useState<string[]>([]);
  const [patchValues, setPatchValues] = useState(DEFAULT_PATCH_VALUES);

  const [enabledPlugins, setEnabledPlugins] = useState<
    Record<PluginId, boolean>
  >(DEFAULT_ENABLED_PLUGINS);
  const [codeEngine, setCodeEngine] = useState<CodeEngine>("code");
  const [coverPage, setCoverPage] = useState(false);
  const [infoBox, setInfoBox] = useState(false);

  const [patchedBlob, setPatchedBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [renderTimeMs, setRenderTimeMs] = useState<number | null>(null);

  const activeDelimiters = DELIMITER_PRESETS[delimiterMode];

  const loadSampleTemplate = useCallback(async (mode: DelimiterMode) => {
    const { start, end } = DELIMITER_PRESETS[mode];
    const bytes = await createSampleTemplateBytes(start, end);
    setTemplateBytes(bytes);
    setTemplateName("sample-template.docx");
    setIsCustomTemplate(false);
    setPatchValues(DEFAULT_PATCH_VALUES);
    setError(null);
  }, []);

  useEffect(() => {
    if (!isCustomTemplate) {
      void loadSampleTemplate(delimiterMode);
    }
  }, [delimiterMode, isCustomTemplate, loadSampleTemplate]);

  // Re-detect placeholders whenever templateBytes, delimiters, or trimPlaceholders change
  useEffect(() => {
    if (!templateBytes) return;
    let active = true;
    void detectPlaceholders({
      data: templateBytes,
      placeholderDelimiters: {
        start: activeDelimiters.start,
        end: activeDelimiters.end,
      },
      trimPlaceholders,
    })
      .then((detected) => {
        if (!active) return;
        const unique = [...new Set(detected)];
        setPlaceholders(unique);
        setPatchValues((prev) => {
          const next = { ...prev };
          for (const key of unique) {
            if (!next[key]) {
              next[key] = { mode: "paragraph", content: `**${key}**` };
            }
          }
          return next;
        });
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to inspect .docx template placeholders.",
          );
          setPlaceholders([]);
        }
      });
    return () => {
      active = false;
    };
  }, [
    templateBytes,
    activeDelimiters.start,
    activeDelimiters.end,
    trimPlaceholders,
  ]);

  const handleUploadTemplate = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      setTemplateBytes(buf);
      setTemplateName(file.name);
      setIsCustomTemplate(true);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to read .docx template.",
      );
    }
  };

  useEffect(() => {
    if (!templateBytes) return;
    let mounted = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      const start = performance.now();
      try {
        const patches: Record<
          string,
          { ast: Root; type: "document" | "paragraph" }
        > = {};

        for (const key of placeholders) {
          const entry = patchValues[key];
          if (!entry) continue;
          patches[key] = {
            ast: mdParser.runSync(mdParser.parse(entry.content)) as Root,
            type: entry.mode,
          };
        }

        const plugins = await getActiveClientPlugins(enabledPlugins, {
          coverPage,
          infoBox,
          codeEngine,
        });

        const blob = await patchDocx({
          data: templateBytes,
          outputType: "blob",
          placeholderDelimiters: {
            start: activeDelimiters.start,
            end: activeDelimiters.end,
          },
          trimPlaceholders,
          docxProps: {
            // biome-ignore lint/suspicious/noExplicitAny: generic AST plugin compatibility
            plugins: plugins as any,
          },
          patches,
        });

        if (mounted) {
          setPatchedBlob(blob);
          setRenderTimeMs(Math.round(performance.now() - start));
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Failed to patch template.",
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }, 300);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [
    templateBytes,
    placeholders,
    patchValues,
    enabledPlugins,
    codeEngine,
    coverPage,
    infoBox,
    activeDelimiters.start,
    activeDelimiters.end,
    trimPlaceholders,
  ]);

  const handleDownloadTemplate = () => {
    if (!templateBytes) return;
    const copy = new Uint8Array(templateBytes);
    downloadBlob(
      new Blob([copy], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
      templateName,
    );
  };

  const handleDownloadPatched = () => {
    if (!patchedBlob) return;
    downloadBlob(patchedBlob, `patched-${templateName}`);
  };

  const activePluginCount =
    Object.values(enabledPlugins).filter(Boolean).length;

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-4 rounded-xl border border-border/60 bg-card">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="font-mono text-xs">
            Template: {templateName}
          </Badge>
          <span className="text-xs text-muted-foreground">
            Detected placeholders:
          </span>
          {placeholders.length === 0 ? (
            <span className="text-xs text-muted-foreground italic">
              None found for {activeDelimiters.label}
            </span>
          ) : (
            placeholders.map((key) => (
              <Badge
                key={key}
                variant="secondary"
                className="font-mono text-xs"
              >
                {`${activeDelimiters.start}${key}${activeDelimiters.end}`}
              </Badge>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={delimiterMode}
            onChange={(e) => setDelimiterMode(e.target.value as DelimiterMode)}
            className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs font-mono"
            aria-label="Placeholder delimiters"
          >
            <option value="curly">Delimiters: {"{{ key }}"}</option>
            <option value="angle">Delimiters: {"<< key >>"}</option>
          </select>

          <label className="inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-2.5 py-1.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={trimPlaceholders}
              onChange={(e) => setTrimPlaceholders(e.target.checked)}
              className="rounded"
            />
            Trim spaces
          </label>

          <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent">
            <FileUp className="w-3.5 h-3.5" />
            Upload .docx
            <input
              type="file"
              accept=".docx"
              className="sr-only"
              onChange={handleUploadTemplate}
            />
          </label>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadTemplate}
            disabled={!templateBytes}
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Template
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadSampleTemplate(delimiterMode)}
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
            Reset
          </Button>
          <Button
            size="sm"
            onClick={handleDownloadPatched}
            disabled={!patchedBlob || loading}
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            )}
            Download Patched .docx
          </Button>
        </div>
      </div>

      <PluginPipeline
        enabledPlugins={enabledPlugins}
        activePluginCount={activePluginCount}
        codeEngine={codeEngine}
        coverPage={coverPage}
        infoBox={infoBox}
        onTogglePlugin={(id) =>
          setEnabledPlugins((prev) => ({ ...prev, [id]: !prev[id] }))
        }
        onSelectCodeEngine={setCodeEngine}
        onSetAllPlugins={(enable) =>
          setEnabledPlugins({
            frontmatter: enable,
            code: enable,
            mermaid: enable,
            html: enable,
            list: enable,
            math: enable,
            table: enable,
            emoji: enable,
            image: enable,
          })
        }
        onToggleCoverPage={() => setCoverPage((v) => !v)}
        onToggleInfoBox={() => setInfoBox((v) => !v)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="flex flex-col gap-4">
          {placeholders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No placeholders matching{" "}
              <code className="font-mono">{activeDelimiters.label}</code> were
              detected in <strong>{templateName}</strong>. Upload a template
              with placeholders or switch delimiters above.
            </div>
          ) : (
            placeholders.map((key) => {
              const entry = patchValues[key] ?? {
                mode: "paragraph" as const,
                content: "",
              };
              return (
                <div
                  key={key}
                  className="rounded-xl border border-border/60 bg-card p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-xs font-semibold text-primary">
                      {`${activeDelimiters.start}${key}${activeDelimiters.end}`}
                    </code>
                    <select
                      value={entry.mode}
                      onChange={(e) =>
                        setPatchValues((prev) => ({
                          ...prev,
                          [key]: {
                            ...entry,
                            mode: e.target.value as "paragraph" | "document",
                          },
                        }))
                      }
                      className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                    >
                      <option value="paragraph">
                        Inline (PatchType.PARAGRAPH)
                      </option>
                      <option value="document">
                        Block (PatchType.DOCUMENT)
                      </option>
                    </select>
                  </div>
                  <textarea
                    value={entry.content}
                    onChange={(e) =>
                      setPatchValues((prev) => ({
                        ...prev,
                        [key]: { ...entry, content: e.target.value },
                      }))
                    }
                    rows={entry.mode === "document" ? 14 : 2}
                    className="w-full rounded-md border border-input bg-background p-2.5 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder={`MDAST source for ${key}...`}
                  />
                </div>
              );
            })
          )}
        </div>

        <div className="rounded-xl border border-border/60 bg-card overflow-hidden min-h-[600px]">
          <DocxViewer
            blob={patchedBlob}
            loading={loading}
            error={error}
            renderTimeMs={renderTimeMs}
          />
        </div>
      </div>
    </section>
  );
};

"use client";

import { Database, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { clearInMemoryCache } from "mdast2docx/plugins";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const CACHE_DB_NAME = "m2d-cache";
const CACHE_DB_VERSION = 2;
const CACHE_STORE_NAME = "m2d";
const LAST_ACCESSED_FIELD = "last-accessed";

interface RawCacheRecord {
  id: string;
  namespace?: string;
  [LAST_ACCESSED_FIELD]?: number;
  data?: unknown;
  transformation?: { width?: number; height?: number };
  type?: string;
  [key: string]: unknown;
}

interface CacheEntryPreview {
  id: string;
  namespace: string;
  bytes: number;
  lastAccessedMs: number;
  dimensions?: string;
  thumbUrl?: string;
}

interface NamespaceSummary {
  namespace: string;
  count: number;
  bytes: number;
}

interface CacheSnapshot {
  totalCount: number;
  totalBytes: number;
  namespaces: NamespaceSummary[];
  recent: CacheEntryPreview[];
}

export interface CachePillProps {
  /** Optional trigger value (e.g. blob or timestamp) to refresh cache stats */
  refreshTrigger?: unknown;
  /** Whether persistent IndexedDB caching is enabled */
  enableIdbCache?: boolean;
  /** Called when the user toggles persistent IndexedDB caching */
  onToggleIdbCache?: (enabled: boolean) => void;
  /** Called after all or part of the cache is cleared */
  onCacheCleared?: () => void;
  /** Optional extra className for the wrapper */
  className?: string;
}

/** Format a byte count into a human-readable B, KB, or MB string. */
function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
}

/** Format a timestamp in milliseconds as a concise relative age string. */
function formatAge(lastAccessedMs: number): string {
  if (!lastAccessedMs) return "—";
  const diffSec = Math.max(0, Math.round((Date.now() - lastAccessedMs) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

/** Estimate the in-memory byte size of a cached IndexedDB value. */
function estimateValueBytes(val: unknown): number {
  if (val == null) return 0;
  if (typeof val === "string") return val.length * 2;
  if (val instanceof Blob) return val.size;
  if (val instanceof ArrayBuffer) return val.byteLength;
  if (ArrayBuffer.isView(val)) return val.byteLength;
  try {
    return JSON.stringify(val).length;
  } catch {
    return 128;
  }
}

/** Create an object URL thumbnail if the cached record holds an image Blob. */
function createThumbUrl(record: RawCacheRecord): string | undefined {
  const payload = record.data;
  if (payload instanceof Blob && payload.type.startsWith("image/")) {
    return URL.createObjectURL(payload);
  }
  if (payload instanceof ArrayBuffer || ArrayBuffer.isView(payload)) {
    const mime =
      record.type === "svg"
        ? "image/svg+xml"
        : record.type
          ? `image/${record.type}`
          : "image/png";
    const buf =
      payload instanceof ArrayBuffer
        ? payload
        : payload.buffer.slice(
            payload.byteOffset,
            payload.byteOffset + payload.byteLength,
          );
    return URL.createObjectURL(new Blob([buf as ArrayBuffer], { type: mime }));
  }
  return undefined;
}

/** Open the IndexedDB cache database, or return null if unavailable. */
function openCacheDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = indexedDB.open(CACHE_DB_NAME, CACHE_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(CACHE_STORE_NAME)) {
        db.createObjectStore(CACHE_STORE_NAME, { keyPath: "id" });
      }
    };
    req.onerror = () => resolve(null);
    req.onsuccess = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(CACHE_STORE_NAME)) {
        db.close();
        resolve(null);
        return;
      }
      resolve(db);
    };
  });
}

async function readCacheSnapshot(): Promise<{
  snapshot: CacheSnapshot;
  objectUrls: string[];
}> {
  const empty: CacheSnapshot = {
    totalCount: 0,
    totalBytes: 0,
    namespaces: [],
    recent: [],
  };
  const db = await openCacheDb();
  if (!db) return { snapshot: empty, objectUrls: [] };

  try {
    const records = await new Promise<RawCacheRecord[]>((resolve, reject) => {
      const tx = db.transaction(CACHE_STORE_NAME, "readonly");
      const store = tx.objectStore(CACHE_STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as RawCacheRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });

    const nsMap = new Map<string, NamespaceSummary>();
    const entries: Array<CacheEntryPreview & { raw: RawCacheRecord }> = [];
    let totalBytes = 0;

    for (const rec of records) {
      const ns = rec.namespace || "default";
      const bytes = estimateValueBytes(rec.data ?? rec);
      totalBytes += bytes;

      const existing = nsMap.get(ns) ?? { namespace: ns, count: 0, bytes: 0 };
      existing.count += 1;
      existing.bytes += bytes;
      nsMap.set(ns, existing);

      const lastAccessedMin = Number(rec[LAST_ACCESSED_FIELD] ?? 0);
      const dim =
        rec.transformation?.width && rec.transformation?.height
          ? `${Math.round(rec.transformation.width)}×${Math.round(rec.transformation.height)}`
          : undefined;

      entries.push({
        id: rec.id,
        namespace: ns,
        bytes,
        lastAccessedMs: lastAccessedMin > 0 ? lastAccessedMin * 60_000 : 0,
        dimensions: dim,
        raw: rec,
      });
    }

    entries.sort((a, b) => b.lastAccessedMs - a.lastAccessedMs);
    const objectUrls: string[] = [];
    const recent: CacheEntryPreview[] = entries.slice(0, 5).map((entry) => {
      const thumbUrl = createThumbUrl(entry.raw);
      if (thumbUrl) objectUrls.push(thumbUrl);
      return {
        id: entry.id,
        namespace: entry.namespace,
        bytes: entry.bytes,
        lastAccessedMs: entry.lastAccessedMs,
        dimensions: entry.dimensions,
        thumbUrl,
      };
    });

    const namespaces = Array.from(nsMap.values()).sort(
      (a, b) => b.count - a.count,
    );

    return {
      snapshot: {
        totalCount: records.length,
        totalBytes,
        namespaces,
        recent,
      },
      objectUrls,
    };
  } finally {
    db.close();
  }
}

async function clearCacheStore(namespace?: string): Promise<void> {
  clearInMemoryCache();
  const db = await openCacheDb();
  if (!db) return;

  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CACHE_STORE_NAME, "readwrite");
      const store = tx.objectStore(CACHE_STORE_NAME);
      if (!namespace) {
        store.clear();
      } else {
        const req = store.getAll();
        req.onsuccess = () => {
          const rows = (req.result as RawCacheRecord[]) ?? [];
          for (const row of rows) {
            if ((row.namespace || "default") === namespace) {
              store.delete(row.id);
            }
          }
        };
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export function CachePill({
  refreshTrigger,
  enableIdbCache = true,
  onToggleIdbCache,
  onCacheCleared,
  className = "",
}: CachePillProps) {
  const [snapshot, setSnapshot] = useState<CacheSnapshot>({
    totalCount: 0,
    totalBytes: 0,
    namespaces: [],
    recent: [],
  });
  const [open, setOpen] = useState(false);
  const [clearing, setClearing] = useState<string | null>(null);
  const [justCleared, setJustCleared] = useState(false);
  const urlsRef = useRef<string[]>([]);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const revokeUrls = useCallback(() => {
    for (const u of urlsRef.current) {
      URL.revokeObjectURL(u);
    }
    urlsRef.current = [];
  }, []);

  const refresh = useCallback(async () => {
    const { snapshot: next, objectUrls } = await readCacheSnapshot();
    revokeUrls();
    urlsRef.current = objectUrls;
    setSnapshot(next);
  }, [revokeUrls]);

  useEffect(() => {
    void refreshTrigger;
    void refresh();
  }, [refresh, refreshTrigger]);

  useEffect(() => {
    return () => {
      revokeUrls();
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [revokeUrls]);

  const handleMouseEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(true);
    void refresh();
  };

  const handleMouseLeave = () => {
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, 150);
  };

  const handleClear = async (namespace?: string) => {
    setClearing(namespace ?? "__all__");
    try {
      await clearCacheStore(namespace);
      await refresh();
      setJustCleared(true);
      setTimeout(() => setJustCleared(false), 1800);
      onCacheCleared?.();
    } finally {
      setClearing(null);
    }
  };

  const isEmpty = snapshot.totalCount === 0;

  return (
    <fieldset
      aria-label="IndexedDB cache controls"
      className={`relative inline-flex border-0 p-0 m-0 ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen((prev) => !prev)}
        className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        title="Inspect or clear persistent IndexedDB cache (m2d-cache)"
      >
        <Database className="w-3.5 h-3.5" />
        <span>
          {justCleared
            ? "Cleared!"
            : !enableIdbCache
              ? "Cache · Off"
              : isEmpty
                ? "Cache · Empty"
                : `Cache · ${snapshot.totalCount} (${formatBytes(snapshot.totalBytes)})`}
        </span>
      </Button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 z-50 w-80 rounded-xl border border-border bg-popover text-popover-foreground shadow-lg p-3 text-xs"
          role="dialog"
          aria-label="IndexedDB cache inspector"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-border/70">
            <div>
              <p className="font-semibold text-foreground">
                IndexedDB Cache (`m2d-cache`)
              </p>
              <p className="text-[11px] text-muted-foreground">
                {snapshot.totalCount} entries ·{" "}
                {formatBytes(snapshot.totalBytes)}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void refresh()}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                title="Refresh cache stats"
              >
                <RefreshCw className="w-3 h-3" />
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isEmpty || clearing !== null}
                onClick={() => void handleClear()}
                className="h-6 px-2 text-[11px]"
              >
                {clearing === "__all__" ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <>
                    <Trash2 className="w-3 h-3 mr-1" />
                    Clear All
                  </>
                )}
              </Button>
            </div>
          </div>

          {onToggleIdbCache && (
            <label className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-border/60 cursor-pointer select-none">
              <span className="text-[11px] font-medium text-foreground">
                Enable IndexedDB caching
              </span>
              <input
                type="checkbox"
                checked={enableIdbCache}
                onChange={(e) => onToggleIdbCache(e.target.checked)}
                className="h-3.5 w-3.5 accent-primary cursor-pointer rounded"
              />
            </label>
          )}

          {isEmpty ? (
            <p className="py-4 text-center text-muted-foreground">
              No cached assets yet. Render or export to populate cache.
            </p>
          ) : (
            <div className="space-y-3">
              {/* Namespace breakdown */}
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  By Plugin Namespace
                </p>
                <div className="space-y-1">
                  {snapshot.namespaces.map((ns) => (
                    <div
                      key={ns.namespace}
                      className="flex items-center justify-between rounded-md bg-muted/50 px-2 py-1"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono font-medium text-foreground truncate">
                          {ns.namespace}
                        </span>
                        <span className="text-[11px] text-muted-foreground shrink-0">
                          {ns.count} · {formatBytes(ns.bytes)}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={clearing !== null}
                        onClick={() => void handleClear(ns.namespace)}
                        className="text-[11px] text-destructive hover:underline disabled:opacity-50 cursor-pointer shrink-0 ml-2"
                      >
                        {clearing === ns.namespace ? "..." : "Clear"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent entries */}
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Recent Entries ({snapshot.recent.length})
                </p>
                <div className="max-h-44 overflow-y-auto space-y-1 pr-0.5">
                  {snapshot.recent.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center gap-2 rounded-md border border-border/50 bg-background/60 px-2 py-1.5"
                    >
                      {entry.thumbUrl ? (
                        <Image
                          src={entry.thumbUrl}
                          alt=""
                          width={28}
                          height={28}
                          unoptimized
                          className="w-7 h-7 rounded border border-border/60 object-contain bg-white shrink-0"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded border border-border/60 bg-muted flex items-center justify-center text-[9px] font-mono text-muted-foreground shrink-0">
                          {entry.namespace.slice(0, 3)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[11px] text-foreground truncate">
                            {entry.id}
                          </span>
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            {formatAge(entry.lastAccessedMs)}
                          </span>
                        </div>
                        <div className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                          <span>{entry.namespace}</span>
                          <span>·</span>
                          <span>{formatBytes(entry.bytes)}</span>
                          {entry.dimensions && (
                            <>
                              <span>·</span>
                              <span>{entry.dimensions}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </fieldset>
  );
}

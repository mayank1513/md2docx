/**
 * Decodes a Base64 `data:` URL into its subtype (e.g. `"png"`, `"jpeg"`) and raw bytes
 * without requiring browser DOM APIs (`Image` or `HTMLCanvasElement`).
 */
export const decodeBase64DataUrl = (
  src: string,
): { mimeType: string; bytes: Uint8Array } | undefined => {
  const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/i.exec(src.trim());
  if (!match) return undefined;

  const mimeType = match[1].toLowerCase().replace("+xml", "");
  const base64 = match[2];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { mimeType, bytes };
};

/**
 * Parses intrinsic pixel dimensions (`width`, `height`) from PNG, GIF, BMP, or JPEG
 * binary headers in pure TypeScript (zero DOM, zero `createImageBitmap`, zero WASM).
 */
export const parseRasterDimensions = (
  data: ArrayBuffer | Uint8Array,
): { width: number; height: number } | undefined => {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  if (bytes.length < 10) return undefined;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // PNG: 8-byte signature + IHDR chunk (width at 16, height at 20, big-endian)
  if (
    bytes.length >= 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return {
      width: view.getUint32(16, false),
      height: view.getUint32(20, false),
    };
  }

  // GIF: "GIF8" + width at 6, height at 8 (little-endian)
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return {
      width: view.getUint16(6, true),
      height: view.getUint16(8, true),
    };
  }

  // BMP: "BM" + DIB header width at 18, height at 22 (little-endian)
  if (bytes.length >= 26 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return {
      width: Math.abs(view.getInt32(18, true)),
      height: Math.abs(view.getInt32(22, true)),
    };
  }

  // JPEG: 0xFFD8 followed by SOF markers (0xC0..0xC3, 0xC5..0xC7, 0xC9..0xCB, 0xCD..0xCF)
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = bytes[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && offset + 9 <= bytes.length) {
        return {
          height: view.getUint16(offset + 5, false),
          width: view.getUint16(offset + 7, false),
        };
      }
      const segmentLen = view.getUint16(offset + 2, false);
      if (segmentLen < 2) break;
      offset += 2 + segmentLen;
    }
  }

  return undefined;
};

const parseDimToken = (raw: string): number | undefined => {
  const m = /^(\d+(?:\.\d+)?)(px|in)?$/i.exec(raw.trim());
  if (!m) return undefined;
  const num = Number.parseFloat(m[1]);
  return m[2]?.toLowerCase() === "in" ? Math.round(num * 96) : Math.round(num);
};

const parseImageSizeHints = (node?: {
  type?: string;
  alt?: string | null;
  title?: string | null;
}): { width?: number; height?: number } => {
  if (node?.type !== "image") return {};
  const hints: { width?: number; height?: number } = {};
  if (node.alt) {
    const pipeMatch =
      /\|(\d+(?:\.\d+)?(?:px|in)?)(?:x(\d+(?:\.\d+)?(?:px|in)?))?\s*$/i.exec(
        node.alt,
      );
    if (pipeMatch) {
      hints.width = parseDimToken(pipeMatch[1]);
      if (pipeMatch[2]) hints.height = parseDimToken(pipeMatch[2]);
    }
  }
  if (node.title) {
    const wMatch = /(?:^|\s)(?:width|w)=([^\s]+)/i.exec(node.title);
    const hMatch = /(?:^|\s)(?:height|h)=([^\s]+)/i.exec(node.title);
    if (wMatch) hints.width = parseDimToken(wMatch[1]) ?? hints.width;
    if (hMatch) hints.height = parseDimToken(hMatch[1]) ?? hints.height;
  }
  return hints;
};

/**
 * Applies Markdown/node size hints, preserves aspect ratio, enforces `maxW`/`maxH`,
 * and records `naturalTransformation` for adaptive auto-layout.
 */
export const fitImageDimensions = <
  T extends {
    transformation: { width: number; height: number };
    naturalTransformation?: { width: number; height: number };
  },
>(
  imgOptions: T,
  options: { maxW: number; maxH: number; dpi: number },
  node?: {
    type?: string;
    alt?: string | null;
    title?: string | null;
    data?: { width?: number; height?: number };
  },
): T => {
  const { width: origW, height: origH } =
    imgOptions.naturalTransformation ?? imgOptions.transformation;
  const nodeData = node?.data ?? {};
  const sizeHints = parseImageSizeHints(node);
  let width = nodeData.width ?? sizeHints.width;
  let height = nodeData.height ?? sizeHints.height;

  if (width && !height) {
    height = (origH * width) / origW;
  } else if (!width && height) {
    width = (origW * height) / origH;
  } else if (!width && !height) {
    width = origW;
    height = origH;
  }

  const finalW = width ?? origW;
  const finalH = height ?? origH;

  const scale = Math.min(
    (options.maxW * options.dpi) / finalW,
    (options.maxH * options.dpi) / finalH,
    1,
  );

  imgOptions.transformation = {
    width: finalW * scale,
    height: finalH * scale,
  };
  imgOptions.naturalTransformation = {
    width: finalW,
    height: finalH,
  };
  return imgOptions;
};

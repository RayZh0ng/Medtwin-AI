import { PDFParse } from 'pdf-parse';

/** 注入模型前的最大字符数，避免超长 prompt */
const MAX_EXTRACTED_TEXT_CHARS = 48_000;

/**
 * 服务端拉取文件时使用的基地址（可选）。
 * 客户端拿到的 report_url 可能是 http://localhost:8888/...，在 Docker 内应设为 http://filer:8888 等可达地址。
 * 仅替换 origin，保留 pathname/query。
 */
export function resolveInternalFetchUrl(publicUrl: string): string {
  const base = process.env.REPORT_FILE_FETCH_BASE_URL?.trim();
  if (!base) return publicUrl;
  try {
    const u = new URL(publicUrl);
    const normalized = base.endsWith('/') ? base : `${base}/`;
    return new URL(u.pathname + u.search + u.hash, normalized).toString();
  } catch {
    return publicUrl;
  }
}

/**
 * 从 SeaweedFS Filer 风格 URL 解析出 S3 object key。
 * 支持 `/bucket/key` 与 `/buckets/bucket/key`。
 */
export function extractStorageKeyFromReportUrl(reportUrl: string, bucket: string): string | null {
  try {
    const u = new URL(reportUrl);
    const segments = u.pathname.split('/').filter(Boolean);
    if (segments.length < 2) return null;
    if (segments[0] === 'buckets' && segments[1] === bucket) {
      return decodeURIComponent(segments.slice(2).join('/'));
    }
    if (segments[0] === bucket) {
      return decodeURIComponent(segments.slice(1).join('/'));
    }
    return null;
  } catch {
    return null;
  }
}

export function truncateForPrompt(text: string): string {
  const t = text.trim();
  if (t.length <= MAX_EXTRACTED_TEXT_CHARS) return t;
  return `${t.slice(0, MAX_EXTRACTED_TEXT_CHARS)}\n\n[... 正文已截断 ...]`;
}

export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return (result.text ?? '').trim();
  } finally {
    await parser.destroy();
  }
}

export async function loadReportPdfBuffer(
  reportUrl: string,
  getFile: (key: string) => Promise<{ body: Buffer }>
): Promise<Buffer | null> {
  const bucket = process.env.SEAWEEDFS_S3_BUCKET || 'medtwin-bucket';
  const key = extractStorageKeyFromReportUrl(reportUrl, bucket);
  if (key) {
    try {
      const { body } = await getFile(key);
      return body;
    } catch {
      // 再走 HTTP
    }
  }
  const fetchUrl = resolveInternalFetchUrl(reportUrl);
  try {
    const res = await fetch(fetchUrl, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

import {
  extractStorageKeyFromReportUrl,
  resolveInternalFetchUrl,
} from '../medical-reports/report-pdf.helpers';

/**
 * 从 `.../upload/preview?key=reports/xxx.jpg` 等 URL 解析存储 key。
 */
export function extractKeyFromQueryParam(fileUrl: string): string | null {
  try {
    const key = new URL(fileUrl).searchParams.get('key');
    if (!key?.trim()) return null;
    return decodeURIComponent(key.trim());
  } catch {
    return null;
  }
}

export function guessMediaTypeFromFilename(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return 'image/jpeg';
}

/** 合并 query key 与 Filer 路径两种形式，得到 S3 object key。 */
export function resolveStorageKeyForUploadedFileUrl(
  fileUrl: string,
  bucket: string
): string | null {
  return extractKeyFromQueryParam(fileUrl) ?? extractStorageKeyFromReportUrl(fileUrl, bucket);
}

export async function loadFileBuffer(
  fileUrl: string,
  getFile: (key: string) => Promise<{ body: Buffer }>
): Promise<Buffer | null> {
  const bucket = process.env.SEAWEEDFS_S3_BUCKET || 'medtwin-bucket';
  const key = resolveStorageKeyForUploadedFileUrl(fileUrl, bucket);
  if (key) {
    try {
      const { body } = await getFile(key);
      return body;
    } catch {
      // HTTP 回退
    }
  }
  const fetchUrl = resolveInternalFetchUrl(fileUrl);
  try {
    const res = await fetch(fetchUrl, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

export function mediaTypeForUploadedFileUrl(fileUrl: string): string {
  const bucket = process.env.SEAWEEDFS_S3_BUCKET || 'medtwin-bucket';
  const key = resolveStorageKeyForUploadedFileUrl(fileUrl, bucket);
  const name = key ?? fileUrl;
  const base = name.split('/').pop() ?? name;
  return guessMediaTypeFromFilename(base);
}

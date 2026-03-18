/**
 * 为 jsPDF 加载并注册中文字体，解决 PDF 中文乱码。
 * 
 * 使用方法：
 * 1. 下载思源黑体 NotoSansSC-Regular.ttf：https://fonts.google.com/noto/specimen/Noto+Sans+SC
 * 2. 将字体文件放入项目的 public/fonts/NotoSansSC-Regular.ttf
 * 3. 重启开发服务器后即可使用
 */
import type { jsPDF } from 'jspdf';

const FONT_ID = 'SourceHanSansSC';
const FONT_FILE = 'SourceHanSansSC-Light.ttf';
const FONT_URL = '/fonts/SourceHanSansSC-Light.ttf';
// 备用：从 CDN 加载 OTF 格式的思源黑体（约 8MB）
const FONT_URL_CDN =
  'https://cdn.jsdelivr.net/npm/noto-sans-cjk-sc@1.3.0/fonts/NotoSansCJKsc-Regular/NotoSansCJKsc-Regular.otf';

let cachedBase64: string | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * 加载字体文件并注册到 jsPDF
 */
async function loadFont(): Promise<string> {
  // 先尝试本地
  let res = await fetch(FONT_URL);
  if (res.ok) {
    const buffer = await res.arrayBuffer();
    return arrayBufferToBase64(buffer);
  }

  // 本地没有则尝试 CDN
  res = await fetch(FONT_URL_CDN);
  if (!res.ok) {
    throw new Error(
      `字体加载失败。\n\n` +
      '请按以下步骤操作：\n' +
      '1. 下载思源黑体：https://fonts.google.com/noto/specimen/Noto+Sans+SC\n' +
      '2. 将下载的 NotoSansSC-Regular.ttf 放入: apps/frontend/public/fonts/\n' +
      '3. 重启开发服务器 (pnpm dev)\n' +
      '4. 重新点击下载按钮'
    );
  }
  const buffer = await res.arrayBuffer();
  return arrayBufferToBase64(buffer);
}

/**
 * 确保中文字体已加载并注册到 doc
 */
export async function ensureChineseFont(doc: jsPDF): Promise<void> {
  if (cachedBase64 === null) {
    cachedBase64 = await loadFont();
  }
  doc.addFileToVFS(FONT_FILE, cachedBase64);
  doc.addFont(FONT_FILE, FONT_ID, 'normal', 'TrueType', 'Identity-H');
  doc.setFont(FONT_ID, 'normal');
}

export const PDF_CHINESE_FONT_ID = FONT_ID;

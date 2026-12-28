import type { File } from '@google-cloud/storage';
import { decodeBook } from './bavli-format';

export async function downloadBytes(file: File, bytes: number) {
  const stream = file.createReadStream({ decompress: false });
  const timer = setTimeout(() => stream.destroy(new Error('Storage deadline exceeded')), 6000);
  try {
    const parts: Buffer[] = [];
    let size = 0;
    for await (const part of stream) {
      size += part.length;
      if (size > bytes) throw new Error('Unexpected object length');
      parts.push(part);
    }
    if (size !== bytes) throw new Error('Truncated storage object');
    return Buffer.concat(parts);
  } finally {
    clearTimeout(timer);
  }
}

export async function downloadBook(
  file: File,
  title: string,
  meta: { digest: string; bytes: number },
  count: number,
) {
  return decodeBook(await downloadBytes(file, meta.bytes), meta.digest, title, count);
}

import type { File } from '@google-cloud/storage';
import { decodeBook } from './bavli-format';

export async function downloadBook(file: File, title: string, meta: {digest: string; bytes: number}, count: number) {
  const stream = file.createReadStream({decompress:false});
  const timer = setTimeout(() => stream.destroy(new Error('Storage deadline exceeded')), 6000);
  try {
    const parts: Buffer[] = [];
    let size = 0;
    for await (const part of stream) {
      size += part.length;
      if (size > meta.bytes) throw new Error('Unexpected object length');
      parts.push(part);
    }
    return decodeBook(Buffer.concat(parts), meta.digest, title, count);
  } finally {
    clearTimeout(timer);
  }
}

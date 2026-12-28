import { Storage } from '@google-cloud/storage';
const REPLIT_SIDECAR_ENDPOINT = 'http://127.0.0.1:1106';

export const objectStorageClient = new Storage({
  credentials: {
    audience: 'replit',
    subject_token_type: 'access_token',
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: 'external_account',
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: {
        type: 'json',
        subject_token_field_name: 'access_token',
      },
    },
    universe_domain: 'googleapis.com',
  },
  projectId: '',
});

// Only content-addressed private objects, never a path supplied by a reader.
export function bavliFile(digest: string) {
  return corpusFile('bavli', digest);
}

export function corpusFile(collection: 'bavli' | 'tanakh' | 'mishnah' | 'dictionaries' | 'rambam' | 'yerushalmi', digest: string) {
  const dir = process.env.PRIVATE_OBJECT_DIR;
  if (!dir || !/^\/[a-z0-9._-]+\/.+/.test(dir) || !/^[a-f0-9]{64}$/.test(digest)) {
    throw new Error('Invalid corpus storage configuration');
  }
  const [, bucket, ...prefix] = dir.split('/');
  return objectStorageClient.bucket(bucket).file([...prefix, `${collection}/v1`, `${digest}.json.gz`].join('/'));
}

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROAD_SAFETY_SOURCES, buildRoadSafetyData, sha256, type RoadSafetyManifest, type SourceId } from './roadSafetySources';

const rawDirectory = path.resolve('data/raw/road-safety');
const manifestPath = path.join(rawDirectory, 'manifest.json');
const MAX_BYTES = 4 * 1024 * 1024;
async function download(url: string): Promise<Buffer> {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000), redirect: 'error' });
  if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}: ${url}`);
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new Error(`Source exceeds ${MAX_BYTES} bytes: ${url}`);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function main() {
  if (!process.argv.includes('--refresh')) {
    try {
      await readFile(manifestPath);
      console.log('Retained road safety edition exists; use --refresh to acquire a new edition.');
      return;
    } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  }
  const acquired = await Promise.all(ROAD_SAFETY_SOURCES.map(async (source) => {
    const [csv, catalogue] = await Promise.all([download(source.downloadUrl), download(source.catalogueUrl)]);
    const html = catalogue.toString('utf8');
    const text = html.replace(/<[^>]*>/g, ' ');
    const date = source.id === 'monthlyAccidents'
      ? /詮釋資料更新時間\s*(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})/.exec(text)?.[1]
      : /檔案下載[\s\S]*?(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})/.exec(text)?.[1];
    const hash = sha256(csv);
    const catalogueHash = sha256(catalogue);
    return { csv, catalogue, metadata: { ...source, retrievedAt: new Date().toISOString(), sourceUpdatedAt: date ?? null, sha256: hash, file: `${source.id}-${hash}.csv`, catalogueFile: `${source.id}-${catalogueHash}.html`, catalogueSha256: catalogueHash } };
  }));
  const manifest: RoadSafetyManifest = { schemaVersion: 1, sources: acquired.map((item) => item.metadata) };
  const bytes = Object.fromEntries(acquired.map((item) => [item.metadata.id, item.csv])) as unknown as Record<SourceId, Uint8Array>;
  const validated = buildRoadSafetyData(manifest, bytes);
  await mkdir(rawDirectory, { recursive: true });
  for (const item of acquired) {
    await writeFile(path.join(rawDirectory, item.metadata.file), item.csv);
    await writeFile(path.join(rawDirectory, item.metadata.catalogueFile), item.catalogue);
  }
  await writeFile(`${manifestPath}.tmp`, `${JSON.stringify(manifest, null, 2)}\n`);
  await rename(`${manifestPath}.tmp`, manifestPath);
  console.log(JSON.stringify(validated.sources.map(({ id, recordCount, earliestPeriod, latestPeriod }) => ({ id, recordCount, earliestPeriod, latestPeriod })), null, 2));
}
main().catch((error) => { console.error(error); process.exitCode = 1; });

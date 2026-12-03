import { readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildRoadSafetyData, sha256, type RoadSafetyManifest, type SourceId } from './roadSafetySources';

async function main() {
  const directory = path.resolve('data/raw/road-safety');
  const manifest = JSON.parse(await readFile(path.join(directory, 'manifest.json'), 'utf8')) as RoadSafetyManifest;
  const entries = await Promise.all(manifest.sources.map(async (source) => {
    for (const file of [source.file, source.catalogueFile]) {
      if (!file || path.basename(file) !== file) throw new Error('Unsafe retained source path');
    }
    const catalogue = await readFile(path.join(directory, source.catalogueFile));
    if (sha256(catalogue) !== source.catalogueSha256) throw new Error(`${source.id}: catalogue hash mismatch`);
    return [source.id, await readFile(path.join(directory, source.file))];
  }));
  const data = buildRoadSafetyData(manifest, Object.fromEntries(entries) as Record<SourceId, Uint8Array>);
  const output = path.resolve('public/data/road-safety.json');
  await writeFile(`${output}.tmp`, `${JSON.stringify(data, null, 2)}\n`);
  await rename(`${output}.tmp`, output);
  console.log(`Built road safety datasets: ${data.sources.map((source) => `${source.id}=${source.recordCount}`).join(', ')}`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });

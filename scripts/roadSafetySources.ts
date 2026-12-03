import { createHash } from 'node:crypto';
import { parse } from 'csv-parse/sync';
import iconv from 'iconv-lite';
import type { A3AccidentStatistic, MonthlyAccidentStatistic, RoadSafetyData, RoadSafetyPoint, RoadSafetySource } from '../src/types/roadSafety';

const catalogue = (id: string) => `https://data.taipei/dataset/detail?id=${id}`;
const resource = (id: string) => `https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=${id}`;
export const ROAD_SAFETY_SOURCES = [
  { id: 'cameras', title: '臺北市固定測速照相地點表', catalogueUrl: catalogue('745b8808-061f-4f5b-9a62-da1590c049a9'), downloadUrl: resource('5012e8ba-5ace-4821-8482-ee07c147fd0a') },
  { id: 'pedestrianSignals', title: '臺北市行人專用時相路口及時段', catalogueUrl: catalogue('733872cf-f931-4d27-aba7-f01d7c271bdc'), downloadUrl: resource('637df73c-6c11-49ae-825f-fd27f2d222c1') },
  { id: 'monthlyAccidents', title: '臺北市道路交通事故按月別', catalogueUrl: catalogue('39fe308f-c427-4418-bd88-83abd68b177f'), downloadUrl: 'https://tsis.dbas.gov.taipei/statis/webMain.aspx?compmode=0&cycle=1&deflst=2&funid=a04003501&kind=21&nzo=1&outkind=3&outmode=12&sys=220&type=0&ymf=8701' },
  { id: 'a3Accidents', title: '臺北市A3交通事故資料', catalogueUrl: catalogue('5f9da3f2-c298-4cb5-9f6c-3639d81b0e13'), downloadUrl: resource('afdc2f19-90c7-4ea7-9489-500de8f7410d') },
] as const;
export type SourceId = RoadSafetySource['id'];
export type RetainedSource = Omit<RoadSafetySource, 'recordCount' | 'earliestPeriod' | 'latestPeriod' | 'warnings'> & {
  file: string; catalogueFile: string; catalogueSha256: string;
};
export type RoadSafetyManifest = { schemaVersion: 1; sources: RetainedSource[] };
export const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

const requiredHeaders: Record<SourceId, readonly string[]> = {
  cameras: ['編號', '功能', '設置路段', '設置地點', '緯度', '經度', '轄區', '拍攝方向', '速限-速度限制'],
  pedestrianSignals: ['編號', '號誌編號', '路口名稱', '分區', '時段', '對角行穿', 'LON', 'LAT'],
  monthlyAccidents: ['統計期', '發生件數[件]', '車輛肇事率[件/萬輛]', '死亡人數[人]', '受傷人數[人]', '酒後駕車發生件數[件]', '酒後駕車死亡人數[人]', '酒後駕車受傷人數[人]'],
  a3Accidents: ['年度', '縣市', '縣市代碼', '交通事故類別', '筆數'],
};

export function parseSourceCsv(id: SourceId, bytes: Uint8Array): Record<string, string>[] {
  const utf8 = new TextDecoder('utf-8', { fatal: true });
  let text: string;
  try { text = utf8.decode(bytes); } catch { text = iconv.decode(Buffer.from(bytes), 'big5'); }
  if (text.includes('\uFFFD')) throw new Error(`${id}: invalid source encoding`);
  const rows = parse(text, { bom: true, skip_empty_lines: true, trim: true }) as string[][];
  const headers = rows.shift();
  if (!headers || new Set(headers).size !== headers.length || requiredHeaders[id].some((key) => !headers.includes(key))) {
    throw new Error(`${id}: missing or duplicate CSV headers`);
  }
  const nonblank = rows.filter((row) => row.some((cell) => cell.trim() !== ''));
  if (!nonblank.length) throw new Error(`${id}: empty source`);
  return nonblank.map((row, index) => {
    if (row.length !== headers.length) throw new Error(`${id}: malformed row ${index + 2}`);
    return Object.fromEntries(headers.map((header, column) => [header, row[column].trim()]));
  });
}

export function parseSourceNumber(value: string, integer = true): number | null {
  const text = value.trim();
  if (['', '-', '--', '—', '…', '...', '－', 'NA', 'N/A', 'null'].includes(text)) return null;
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text)) throw new Error(`Invalid nonnegative number: ${text}`);
  const number = Number(text.replaceAll(',', ''));
  if (!Number.isFinite(number) || (integer && !Number.isSafeInteger(number))) throw new Error(`Invalid count: ${text}`);
  return number;
}

export function parseRocPeriod(value: string): string {
  const match = /^(\d{2,4})年\s*(\d{1,2})月$/.exec(value.trim());
  if (!match) throw new Error(`Invalid monthly period: ${value}`);
  const year = Number(match[1]) < 1911 ? Number(match[1]) + 1911 : Number(match[1]);
  const month = Number(match[2]);
  if (year < 1912 || year > 2200 || month < 1 || month > 12) throw new Error(`Invalid monthly period: ${value}`);
  return `${year}-${String(month).padStart(2, '0')}`;
}

function unique<T>(records: T[], key: (record: T) => string, id: string): T[] {
  const keys = records.map(key);
  if (new Set(keys).size !== records.length) throw new Error(`${id}: duplicate record key`);
  return records;
}

function points(id: 'cameras' | 'pedestrianSignals', rows: Record<string, string>[]): RoadSafetyPoint[] {
  return unique(rows.map((row) => {
    const latitudeRaw = row[id === 'cameras' ? '緯度' : 'LAT'];
    const longitudeRaw = row[id === 'cameras' ? '經度' : 'LON'];
    const latitude = latitudeRaw === '' ? null : Number(latitudeRaw);
    const longitude = longitudeRaw === '' ? null : Number(longitudeRaw);
    if ((latitude !== null && (!Number.isFinite(latitude) || latitude < 24.9 || latitude > 25.3)) || (longitude !== null && (!Number.isFinite(longitude) || longitude < 121.4 || longitude > 121.7))) {
      throw new Error(`${id}: invalid Taipei coordinates at ${row['編號']}`);
    }
    if (!row['編號']) throw new Error(`${id}: missing record identifier`);
    return {
      id: `${id}-${sha256(Buffer.from(JSON.stringify(row))).slice(0, 20)}`,
      location: id === 'cameras' ? [row['設置路段'], row['設置地點']].filter(Boolean).join(' · ') : row['路口名稱'],
      district: id === 'cameras' ? row['轄區'] : row['分區'],
      latitude, longitude, function: row['功能'] ?? '', direction: row['拍攝方向'] ?? '',
      speedLimit: row['速限-速度限制'] === '\\' ? '' : (row['速限-速度限制'] ?? ''),
      schedule: row['時段'] ?? '', diagonalCrossing: row['對角行穿'] ?? '',
    };
  }), (row) => row.id, id);
}

export function buildRoadSafetyData(manifest: RoadSafetyManifest, bytes: Record<SourceId, Uint8Array>): RoadSafetyData {
  if (manifest.schemaVersion !== 1 || manifest.sources.length !== 4 || new Set(manifest.sources.map((source) => source.id)).size !== 4) throw new Error('Invalid road safety manifest');
  const parsed = Object.fromEntries(ROAD_SAFETY_SOURCES.map((config) => {
    const source = manifest.sources.find((item) => item.id === config.id);
    if (!source || source.catalogueUrl !== config.catalogueUrl || source.downloadUrl !== config.downloadUrl || sha256(bytes[config.id]) !== source.sha256) throw new Error(`${config.id}: provenance mismatch`);
    return [config.id, parseSourceCsv(config.id, bytes[config.id])];
  })) as Record<SourceId, Record<string, string>[]>;
  const cameras = points('cameras', parsed.cameras);
  const pedestrianSignals = points('pedestrianSignals', parsed.pedestrianSignals);
  const monthlyAccidents: MonthlyAccidentStatistic[] = unique(parsed.monthlyAccidents.map((row) => ({
    period: parseRocPeriod(row['統計期']), crashes: parseSourceNumber(row['發生件數[件]']), vehicleCrashRate: parseSourceNumber(row['車輛肇事率[件/萬輛]'], false), deaths: parseSourceNumber(row['死亡人數[人]']), injuries: parseSourceNumber(row['受傷人數[人]']), drinkDrivingCrashes: parseSourceNumber(row['酒後駕車發生件數[件]']), drinkDrivingDeaths: parseSourceNumber(row['酒後駕車死亡人數[人]']), drinkDrivingInjuries: parseSourceNumber(row['酒後駕車受傷人數[人]']),
  })), (row) => row.period, 'monthlyAccidents').sort((a, b) => a.period.localeCompare(b.period));
  const a3Accidents: A3AccidentStatistic[] = unique(parsed.a3Accidents.map((row) => {
    if (row['縣市'] !== '臺北市' || row['縣市代碼'] !== '63000' || row['交通事故類別'] !== 'A3') throw new Error('Unexpected A3 statistical scope');
    const sourceYear = parseSourceNumber(row['年度']);
    const count = parseSourceNumber(row['筆數']);
    if (sourceYear === null || count === null) throw new Error('Missing A3 year/count');
    const year = sourceYear < 1911 ? sourceYear + 1911 : sourceYear;
    if (year < 1912 || year > 2200) throw new Error('Invalid A3 year');
    return { year, count };
  }), (row) => String(row.year), 'a3Accidents').sort((a, b) => a.year - b.year);
  const datasets = { cameras, pedestrianSignals, monthlyAccidents, a3Accidents };
  const sources = manifest.sources.map(({ file: _file, catalogueFile: _catalogueFile, catalogueSha256: _catalogueSha256, ...source }): RoadSafetySource => {
    const periods = source.id === 'monthlyAccidents' ? monthlyAccidents.map((row) => row.period) : source.id === 'a3Accidents' ? a3Accidents.map((row) => String(row.year)) : [];
    const warnings = source.id === 'monthlyAccidents' ? ['Source update date is catalogue metadata; actual coverage is derived from downloaded CSV rows. Counts, persons and rate per 10,000 vehicles are separate measures.'] : source.id === 'a3Accidents' ? ['Citywide annual A3 counts include settled cases; no event coordinates are supplied.'] : ['Current infrastructure inventory; installation history and crash-reduction effects are not established.'];
    if (source.id === 'cameras') warnings.push('Source area values are police precinct names, not a verified administrative-district crosswalk.');
    if (source.id === 'cameras' || source.id === 'pedestrianSignals') {
      const missingCoordinates = datasets[source.id].filter((row) => row.latitude === null || row.longitude === null).length;
      if (missingCoordinates) warnings.push(`${missingCoordinates} records have missing coordinates and are retained for tables only.`);
    }
    if (source.id === 'monthlyAccidents') {
      const expected = (Number(periods.at(-1)?.slice(0, 4)) - Number(periods[0]?.slice(0, 4))) * 12 + Number(periods.at(-1)?.slice(5)) - Number(periods[0]?.slice(5)) + 1;
      if (expected !== periods.length) warnings.push('Monthly coverage contains gaps; missing periods are not zero.');
      if (monthlyAccidents.some((row) => Object.values(row).includes(null))) warnings.push('Missing numeric source cells are retained as null.');
    }
    return { ...source, recordCount: datasets[source.id].length, earliestPeriod: periods[0] ?? null, latestPeriod: periods.at(-1) ?? null, warnings };
  });
  return { schemaVersion: 1, sources, ...datasets };
}

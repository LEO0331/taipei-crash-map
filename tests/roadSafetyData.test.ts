import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import iconv from 'iconv-lite';
import { ROAD_SAFETY_SOURCES, buildRoadSafetyData, parseRocPeriod, parseSourceCsv, parseSourceNumber, sha256, type RoadSafetyManifest, type SourceId } from '../scripts/roadSafetySources';

const fixtures: Record<SourceId, string> = {
  cameras: '編號,功能,設置路段,設置地點,緯度,經度,轄區,拍攝方向,速限-速度限制\n1,測速,忠孝路,測試路口,25.04,121.52,中正第一,東向西,50\n',
  pedestrianSignals: '編號,號誌編號,路口名稱,分區,時段,對角行穿,LON,LAT\n1,S1,公園路與青島路,中正區,[每日]05:00-24:00,有,121.52,25.04\n',
  monthlyAccidents: '統計期,發生件數[件],車輛肇事率[件/萬輛],死亡人數[人],受傷人數[人],酒後駕車發生件數[件],酒後駕車死亡人數[人],酒後駕車受傷人數[人]\n115年 1月,100,1.23,1,200,0,-,…\n',
  a3Accidents: '年度,縣市,縣市代碼,交通事故類別,筆數\n114,臺北市,63000,A3,71734\n',
};

function build(overrides: Partial<Record<SourceId, string>> = {}) {
  const sourceText = { ...fixtures, ...overrides };
  const bytes = Object.fromEntries(ROAD_SAFETY_SOURCES.map(({ id }) => [id, Buffer.from(sourceText[id])])) as unknown as Record<SourceId, Uint8Array>;
  const manifest: RoadSafetyManifest = {
    schemaVersion: 1,
    sources: ROAD_SAFETY_SOURCES.map((source) => ({ ...source, retrievedAt: '2026-12-03T00:00:00Z', sourceUpdatedAt: null, sha256: sha256(bytes[source.id]), file: `${source.id}.csv`, catalogueFile: `${source.id}.html`, catalogueSha256: 'test' })),
  };
  return { data: buildRoadSafetyData(manifest, bytes), manifest, bytes };
}

describe('road safety conversion', () => {
  it('converts ROC periods and years, keeps zero distinct from unavailable, and preserves precinct names', () => {
    const { data } = build();
    expect(data.monthlyAccidents[0]).toMatchObject({ period: '2026-01', drinkDrivingCrashes: 0, drinkDrivingDeaths: null, drinkDrivingInjuries: null, vehicleCrashRate: 1.23 });
    expect(data.a3Accidents).toEqual([{ year: 2025, count: 71734 }]);
    expect(data.cameras[0].district).toBe('中正第一');
    expect(data.sources.find((source) => source.id === 'monthlyAccidents')).toMatchObject({ earliestPeriod: '2026-01', latestPeriod: '2026-01' });
  });

  it('decodes Big5 including quoted multiline camera speed limits', () => {
    const text = fixtures.cameras.replace(',50\n', ',"50(往北)\n60(往南)"\n');
    const rows = parseSourceCsv('cameras', iconv.encode(text, 'big5'));
    expect(rows[0]['設置路段']).toBe('忠孝路');
    expect(rows[0]['速限-速度限制']).toBe('50(往北)\n60(往南)');
  });

  it('skips wholly empty CSV rows but retains named unmapped records with distinct placeholder IDs', () => {
    const source = fixtures.pedestrianSignals + ',,,,,,,\n999,,缺座標路口甲,中正區,07:00-08:00,有,,\n999,,缺座標路口乙,中正區,07:00-08:00,有,,\n';
    const { data } = build({ pedestrianSignals: source });
    expect(data.pedestrianSignals).toHaveLength(3);
    expect(new Set(data.pedestrianSignals.map((row) => row.id)).size).toBe(3);
    expect(data.pedestrianSignals[1]).toMatchObject({ latitude: null, longitude: null });
    expect(data.sources.find((source) => source.id === 'pedestrianSignals')?.warnings).toContain('2 records have missing coordinates and are retained for tables only.');
  });

  it('rejects invalid coordinates, malformed numbers, dates, wrong schemas and empty sources', () => {
    expect(() => build({ cameras: fixtures.cameras.replace('25.04', '0') })).toThrow('coordinates');
    expect(() => build({ cameras: fixtures.cameras.replace('25.04', 'north') })).toThrow('coordinates');
    for (const value of ['115年13月', '115年0月', '2026-01', '115年1月junk']) expect(() => parseRocPeriod(value)).toThrow();
    for (const value of ['-1', '1,2', '2人', 'NaN', 'Infinity', '1.5']) expect(() => parseSourceNumber(value)).toThrow();
    expect(parseSourceNumber('1,234')).toBe(1234);
    expect(() => parseSourceCsv('a3Accidents', Buffer.from('年度,筆數\n114,1'))).toThrow('headers');
    expect(() => parseSourceCsv('a3Accidents', Buffer.from(fixtures.a3Accidents.split('\n')[0] + '\n,,,,\n'))).toThrow('empty');
    expect(() => build({ a3Accidents: fixtures.a3Accidents.replace('臺北市', '新北市') })).toThrow('scope');
  });

  it('rejects duplicate observations and provenance mismatches before publication', () => {
    expect(() => build({ a3Accidents: fixtures.a3Accidents + '114,臺北市,63000,A3,1\n' })).toThrow('duplicate');
    expect(() => build({ monthlyAccidents: fixtures.monthlyAccidents + '115年 1月,1,1,1,1,1,1,1\n' })).toThrow('duplicate');
    const { manifest, bytes } = build();
    bytes.cameras = Buffer.from('corrupted');
    expect(() => buildRoadSafetyData(manifest, bytes)).toThrow('provenance mismatch');
  });

  it('reports monthly gaps without inventing zero observations', () => {
    const { data } = build({ monthlyAccidents: fixtures.monthlyAccidents + '115年 3月,100,1.23,1,200,0,0,0\n' });
    expect(data.monthlyAccidents.map((row) => row.period)).toEqual(['2026-01', '2026-03']);
    expect(data.sources.find((source) => source.id === 'monthlyAccidents')?.warnings).toContain('Monthly coverage contains gaps; missing periods are not zero.');
  });

  it('rebuilds the retained official edition byte for byte and verifies all source hashes', () => {
    const directory = path.resolve('data/raw/road-safety');
    const manifest = JSON.parse(readFileSync(path.join(directory, 'manifest.json'), 'utf8')) as RoadSafetyManifest;
    const bytes = {} as Record<SourceId, Uint8Array>;
    for (const source of manifest.sources) {
      expect(sha256(readFileSync(path.join(directory, source.catalogueFile)))).toBe(source.catalogueSha256);
      bytes[source.id] = readFileSync(path.join(directory, source.file));
    }
    const data = buildRoadSafetyData(manifest, bytes);
    expect(`${JSON.stringify(data, null, 2)}\n`).toBe(readFileSync(path.resolve('public/data/road-safety.json'), 'utf8'));
    expect(data.sources.map((source) => source.recordCount)).toEqual([143, 398, 224, 11]);
    expect(data.monthlyAccidents.at(-1)?.period).toBe('2026-08');
    expect(data.pedestrianSignals.filter((row) => row.latitude === null || row.longitude === null)).toHaveLength(8);
  });
});

import { useEffect, useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import type { Language } from '../i18n';
import type { MonthlyAccidentStatistic, RoadSafetyPoint, RoadSafetySource } from '../types/roadSafety';
import { useRoadSafetyData } from '../hooks/useRoadSafetyData';
import './road-safety.css';

const format = (value: number | null | undefined) => value == null ? '—' : value.toLocaleString();
type View = RoadSafetySource['id'];
type LocatedPoint = RoadSafetyPoint & { latitude: number; longitude: number };
const hasCoordinates = (point: RoadSafetyPoint): point is LocatedPoint => point.latitude !== null && point.longitude !== null && Number.isFinite(point.latitude) && Number.isFinite(point.longitude) && point.latitude >= 24.8 && point.latitude <= 25.3 && point.longitude >= 121.3 && point.longitude <= 121.7;
const warningsZh: Record<string, string> = {
  'Source update date is catalogue metadata; actual coverage is derived from downloaded CSV rows. Counts, persons and rate per 10,000 vehicles are separate measures.': '來源更新日期為目錄詮釋資料；實際涵蓋期間依下載的 CSV 資料判定。件數、人數與每萬輛肇事率為不同指標。',
  'Citywide annual A3 counts include settled cases; no event coordinates are supplied.': '全市年度 A3 件數包含息事案件；來源未提供事故座標。',
  'Current infrastructure inventory; installation history and crash-reduction effects are not established.': '本資料為現況設施清冊，未提供完整設置歷史，也未證實降低事故的成效。',
  'Monthly coverage contains gaps; missing periods are not zero.': '月資料涵蓋期間有缺漏；缺漏月份不等於零。',
  'Missing numeric source cells are retained as null.': '來源未提供的數值保留為空值。',
  'Source area values are police precinct names, not a verified administrative-district crosswalk.': '來源轄區為警察分局名稱，未確認與行政區的一對一對應關係。',
};
function localizedWarning(warning: string, zh: boolean) {
  if (!zh) return warning;
  if (warningsZh[warning]) return warningsZh[warning];
  const missing = warning.match(/^(\d+) records have missing coordinates and are retained for tables only\.$/);
  if (missing) return `${missing[1]} 筆資料缺少座標，僅保留於清冊表格。`;
  return '來源含資料品質註記；未提供的座標或數值保留為空值，空白資料列不列入清冊。';
}

function SourceNote({ source, zh }: { source: RoadSafetySource | undefined; zh: boolean }) {
  if (!source) return null;
  return <details className="notice road-safety-source">
    <summary>{zh ? '資料來源與涵蓋期間' : 'Source and coverage'} · {source.latestPeriod ?? (zh ? '現況清冊' : 'Current inventory')}</summary>
    <p><a href={source.catalogueUrl} target="_blank" rel="noopener noreferrer">{source.title}</a></p>
    <dl>
      <div><dt>{zh ? '來源更新' : 'Source update'}</dt><dd>{source.sourceUpdatedAt ?? (zh ? '未確認' : 'Unverified')}</dd></div>
      <div><dt>{zh ? '擷取時間' : 'Retrieved'}</dt><dd>{source.retrievedAt}</dd></div>
      <div><dt>{zh ? '來源涵蓋期間' : 'Source coverage'}</dt><dd>{source.earliestPeriod && source.latestPeriod ? `${source.earliestPeriod} – ${source.latestPeriod}` : (zh ? '現況清冊；無歷史期間' : 'Current inventory; no historical period')}</dd></div>
      <div><dt>{zh ? '來源資料筆數' : 'Source records'}</dt><dd>{format(source.recordCount)}</dd></div>
    </dl>
    {source.warnings.map((warning) => <p key={warning}>{localizedWarning(warning, zh)}</p>)}
  </details>;
}

function Trend({ rows, dataKey, title, color = '#0f766e' }: {
  rows: Array<Record<string, string | number | null>>;
  dataKey: string;
  title: string;
  color?: string;
}) {
  return <section className="chart-block"><h3>{title}</h3><ResponsiveContainer width="100%" height={260}>
    <LineChart data={rows}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="period" minTickGap={35} /><YAxis width={65} domain={[0, 'auto']} /><Tooltip formatter={(value) => format(value == null ? null : Number(value))} /><Line type="linear" dataKey={dataKey} name={title} stroke={color} dot={rows.length < 30} connectNulls={false} isAnimationActive={false} /></LineChart>
  </ResponsiveContainer></section>;
}

function Cards({ items }: { items: Array<[string, string]> }) {
  return <div className="summary-grid">{items.map(([label, value]) => <article className="summary-card" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>;
}

function FitPoints({ points }: { points: LocatedPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length) map.fitBounds(points.map((point) => [point.latitude, point.longitude] as [number, number]), { padding: [24, 24], maxZoom: 15, animate: false });
    map.invalidateSize();
  }, [points, map]);
  return null;
}

function PointMap({ points, cameras, zh }: { points: LocatedPoint[]; cameras: boolean; zh: boolean }) {
  return <MapContainer center={[25.0478, 121.517]} zoom={12} scrollWheelZoom={false} className="road-safety-map" aria-label={cameras ? (zh ? '固定測速設備地圖' : 'Fixed speed camera map') : (zh ? '行人專用時相路口地圖' : 'Pedestrian-exclusive signal map')}>
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
    <FitPoints points={points} />
    {points.map((point) => <CircleMarker key={point.id} center={[point.latitude, point.longitude]} radius={6} pathOptions={{ color: cameras ? '#b45309' : '#0f766e', fillOpacity: .65 }}>
      <Popup><strong>{point.location}</strong><p>{point.district || '—'}</p>{cameras ? <><p>{zh ? '功能' : 'Function'}: {point.function || '—'}</p><p>{zh ? '拍攝方向' : 'Direction'}: {point.direction || '—'}</p><p>{zh ? '速限（公里／小時）' : 'Speed limit (km/h)'}: {point.speedLimit || '—'}</p></> : <><p>{zh ? '實施時段' : 'Operating periods'}: {point.schedule || '—'}</p><p>{zh ? '對角行穿' : 'Diagonal crossing'}: {point.diagonalCrossing || '—'}</p></>}</Popup>
    </CircleMarker>)}
  </MapContainer>;
}

function PointInventory({ points, cameras, zh }: { points: RoadSafetyPoint[]; cameras: boolean; zh: boolean }) {
  const [district, setDistrict] = useState('all');
  const [search, setSearch] = useState('');
  const districts = useMemo(() => [...new Set(points.map((point) => point.district).filter(Boolean))].sort(), [points]);
  const filtered = useMemo(() => points.filter((point) => (district === 'all' || point.district === district) && `${point.location} ${point.function} ${point.schedule} ${point.direction}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())), [points, district, search]);
  const located = useMemo(() => filtered.filter(hasCoordinates), [filtered]);
  const title = cameras ? (zh ? '固定測速設備' : 'Fixed speed cameras') : (zh ? '行人專用時相路口' : 'Pedestrian-exclusive signals');
  const fields: Array<[keyof RoadSafetyPoint, string]> = cameras
    ? [['district', zh ? '警察轄區' : 'Police precinct'], ['location', zh ? '設置地點' : 'Location'], ['function', zh ? '功能' : 'Function'], ['direction', zh ? '拍攝方向' : 'Direction'], ['speedLimit', zh ? '速限（公里／小時）' : 'Speed limit (km/h)']]
    : [['district', zh ? '分區' : 'District'], ['location', zh ? '路口名稱' : 'Intersection'], ['schedule', zh ? '實施時段' : 'Operating periods'], ['diagonalCrossing', zh ? '對角行穿' : 'Diagonal crossing']];
  return <>
    <p className="module-subtitle">{cameras
      ? (zh ? '現況設備清冊。設備位置與歷史事故涵蓋期間不同；鄰近事故不代表設備的成效或安全程度。' : 'Current equipment inventory. Inventory dates differ from historical crash coverage; nearby crashes do not establish equipment effectiveness or safety.')
      : (zh ? '行人專用時相路口及來源公告時段。圖上位置不代表設施成效或無障礙程度；實施情形請以現場號誌為準。' : 'Pedestrian-exclusive intersections and published operating periods. Locations do not establish effectiveness or accessibility; follow on-site signals.')}</p>
    <div className="filter-panel road-safety-filters"><label className="field"><span>{cameras ? (zh ? '警察轄區' : 'Police precinct') : (zh ? '分區' : 'Area')}</span><select value={district} onChange={(event) => setDistrict(event.target.value)}><option value="all">{zh ? '全部' : 'All'}</option>{districts.map((value) => <option key={value}>{value}</option>)}</select></label><label className="field field-wide"><span>{zh ? '搜尋地點或項目' : 'Search location or item'}</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label></div>
    <Cards items={[[zh ? '符合篩選的資料筆數' : 'Matching records', format(filtered.length)], [cameras ? (zh ? '符合篩選的警察轄區數' : 'Matching police precincts') : (zh ? '符合篩選的分區數' : 'Matching areas'), format(new Set(filtered.map((point) => point.district).filter(Boolean)).size)], [zh ? '可繪製的座標筆數' : 'Mapped records', format(located.length)], [zh ? '未繪製的座標筆數' : 'Unmapped records', format(filtered.length - located.length)]]} />
    {filtered.length ? <>{located.length ? <PointMap points={located} cameras={cameras} zh={zh} /> : <p role="status">{zh ? '符合篩選的資料沒有有效座標；仍保留於下表。' : 'Matching records have no valid coordinates; they remain in the table.'}</p>}<section className="chart-block"><h3>{title}</h3><div className="table-wrap"><table><thead><tr>{fields.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead><tbody>{filtered.map((point) => <tr key={point.id}>{fields.map(([key]) => <td key={key}>{String(point[key] || '—')}</td>)}</tr>)}</tbody></table></div></section></> : <p role="status">{zh ? '目前篩選沒有資料。' : 'No records match the current filters.'}</p>}
    <p className="road-safety-caption">{zh ? '地點名稱、分區、方向與時段保留來源文字。地圖會向 OpenStreetMap 請求圖磚。' : 'Location, district, direction and schedule text is retained as published. The map requests tiles from OpenStreetMap.'}</p>
  </>;
}

function MonthlyStatistics({ records, zh }: { records: MonthlyAccidentStatistic[]; zh: boolean }) {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const filtered = useMemo(() => records.filter((row) => (!start || row.period >= start) && (!end || row.period <= end)), [records, start, end]);
  const latest = filtered.at(-1);
  const columns: Array<[keyof MonthlyAccidentStatistic, string]> = [
    ['period', zh ? '統計期' : 'Period'], ['crashes', zh ? '事故件數' : 'Crashes'], ['vehicleCrashRate', zh ? '肇事率（件／萬輛）' : 'Crash rate (per 10,000 vehicles)'],
    ['deaths', zh ? '死亡人數' : 'Deaths'], ['injuries', zh ? '受傷人數' : 'Injuries'], ['drinkDrivingCrashes', zh ? '酒駕事故件數' : 'Drink-driving crashes'],
    ['drinkDrivingDeaths', zh ? '酒駕事故死亡人數' : 'Drink-driving deaths'], ['drinkDrivingInjuries', zh ? '酒駕事故受傷人數' : 'Drink-driving injuries'],
  ];
  // Recharts otherwise connects adjacent observations across an absent month.
  const chartRows = filtered.flatMap((row, index) => {
    const next = filtered[index + 1];
    const following = new Date(`${row.period}-01T00:00:00Z`);
    following.setUTCMonth(following.getUTCMonth() + 1);
    const period = following.toISOString().slice(0, 7);
    return next && next.period > period ? [{ ...row }, { period, crashes: null, vehicleCrashRate: null, deaths: null, injuries: null, drinkDrivingCrashes: null, drinkDrivingDeaths: null, drinkDrivingInjuries: null }] : [{ ...row }];
  });
  return <>
    <p className="module-subtitle">{zh ? '全市官方月統計，與事故點位資料分開呈現。肇事率為官方車輛基準率，並非依行駛里程或旅次調整的風險。空值表示未提供，不等於零。' : 'Official citywide monthly statistics, presented separately from crash points. The official vehicle-based rate is not adjusted for distance or trips. Missing values mean unavailable, not zero.'}</p>
    <div className="filter-panel road-safety-filters">{([[start, setStart, zh ? '起始月份' : 'From month'], [end, setEnd, zh ? '結束月份' : 'Through month']] as const).map(([value, change, label]) => <label className="field" key={label}><span>{label}</span><select value={value} onChange={(event) => change(event.target.value)}><option value="">{zh ? '全部' : 'All'}</option>{records.map((row) => <option key={row.period}>{row.period}</option>)}</select></label>)}<button type="button" onClick={() => { setStart(''); setEnd(''); }}>{zh ? '重設範圍' : 'Reset range'}</button></div>
    <Cards items={[[zh ? '符合篩選的月份數' : 'Matching months', format(filtered.length)], [zh ? '篩選內最新月份' : 'Latest selected month', latest?.period ?? '—'], [zh ? '最新月份事故件數' : 'Latest selected month crashes', format(latest?.crashes)], [zh ? '最新月份死亡人數' : 'Latest selected month deaths', format(latest?.deaths)], [zh ? '最新月份受傷人數' : 'Latest selected month injuries', format(latest?.injuries)]]} />
    {filtered.length ? <><div className="chart-grid"><Trend rows={chartRows} dataKey="crashes" title={zh ? '每月事故件數' : 'Monthly crashes'} /><Trend rows={chartRows} dataKey="vehicleCrashRate" title={zh ? '官方肇事率（件／萬輛）' : 'Official crash rate (per 10,000 vehicles)'} color="#2563eb" /><Trend rows={chartRows} dataKey="deaths" title={zh ? '每月死亡人數' : 'Monthly deaths'} color="#b42318" /><Trend rows={chartRows} dataKey="injuries" title={zh ? '每月受傷人數' : 'Monthly injuries'} color="#b45309" /><Trend rows={chartRows} dataKey="drinkDrivingCrashes" title={zh ? '每月酒駕事故件數' : 'Monthly drink-driving crashes'} /></div><section className="chart-block"><h3>{zh ? '每月統計資料' : 'Monthly statistics'}</h3><div className="table-wrap"><table><thead><tr>{columns.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead><tbody>{filtered.map((row) => <tr key={row.period}>{columns.map(([key]) => <td key={key}>{key === 'period' ? row.period : format(row[key] as number | null)}</td>)}</tr>)}</tbody></table></div></section></> : <p role="status">{zh ? '目前範圍沒有資料；請確認起訖月份。' : 'No records in this range; check the selected months.'}</p>}
  </>;
}

function A3Statistics({ records, zh }: { records: Array<{ year: number; count: number }>; zh: boolean }) {
  const [from, setFrom] = useState('all');
  const [through, setThrough] = useState('all');
  const filtered = useMemo(() => records.filter((row) => (from === 'all' || row.year >= Number(from)) && (through === 'all' || row.year <= Number(through))), [records, from, through]);
  const latest = filtered.at(-1);
  return <>
    <p className="module-subtitle">{zh ? 'A3 為僅有車輛財物受損的交通事故，官方統計包含息事案件。本資料是全市年度件數，無事故座標；不與 A1/A2 地圖或覆議案件相加。' : 'A3 covers property-damage-only traffic accidents; official totals include settled cases. These are citywide annual counts without crash coordinates and are not added to A1/A2 map or reconsideration counts.'}</p>
    <div className="filter-panel road-safety-filters">{([[from, setFrom, zh ? '起始年度' : 'From year'], [through, setThrough, zh ? '結束年度' : 'Through year']] as const).map(([value, change, label]) => <label className="field" key={label}><span>{label}</span><select value={value} onChange={(event) => change(event.target.value)}><option value="all">{zh ? '全部' : 'All'}</option>{records.map((row) => <option key={row.year}>{row.year}</option>)}</select></label>)}</div>
    <Cards items={[[zh ? '符合篩選的年度數' : 'Matching years', format(filtered.length)], [zh ? '篩選內最新年度' : 'Latest selected year', latest ? String(latest.year) : '—'], [zh ? '最新年度 A3 件數' : 'Latest selected year A3 crashes', format(latest?.count)]]} />
    {filtered.length ? <><Trend rows={filtered.map((row) => ({ period: String(row.year), count: row.count }))} dataKey="count" title={zh ? 'A3 年度事故件數' : 'Annual A3 crashes'} color="#2563eb" /><section className="chart-block"><h3>{zh ? '年度統計資料' : 'Annual statistics'}</h3><div className="table-wrap"><table><thead><tr><th>{zh ? '年度' : 'Year'}</th><th>{zh ? 'A3 件數' : 'A3 crashes'}</th></tr></thead><tbody>{filtered.map((row) => <tr key={row.year}><td>{row.year}</td><td>{format(row.count)}</td></tr>)}</tbody></table></div></section></> : <p role="status">{zh ? '目前範圍沒有資料；請確認起訖年度。' : 'No records in this range; check the selected years.'}</p>}
  </>;
}

export function RoadSafetyDashboard({ language }: { language: Language }) {
  const zh = language === 'zh';
  const [view, setView] = useState<View>('monthlyAccidents');
  const { data, isLoading, error, retry } = useRoadSafetyData();
  const tabs: Array<[View, string]> = [['monthlyAccidents', zh ? '每月事故統計' : 'Monthly accidents'], ['a3Accidents', zh ? 'A3 年度統計' : 'Annual A3 accidents'], ['cameras', zh ? '固定測速設備' : 'Fixed speed cameras'], ['pedestrianSignals', zh ? '行人專用時相' : 'Pedestrian signals']];
  return <section className="dashboard road-safety-dashboard">
    <div className="section-heading"><div><p className="eyebrow dark">{zh ? '臺北市開放資料' : 'Taipei Open Data'}</p><h2>{zh ? '交通安全與設施' : 'Road Safety & Facilities'}</h2></div></div>
    <div className="segmented road-safety-tabs" aria-label={zh ? '道路安全資料集' : 'Road safety datasets'}>{tabs.map(([id, label]) => <button type="button" key={id} className={view === id ? 'active' : ''} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}</div>
    {isLoading ? <p role="status" className="loading">{zh ? '載入道路安全資料中…' : 'Loading road safety data…'}</p> : null}
    {error ? <div role="alert"><p className="error">{zh ? '無法載入道路安全資料。' : 'Road safety data could not be loaded.'}</p><button type="button" onClick={retry}>{zh ? '重試' : 'Retry'}</button></div> : null}
    {data ? <><SourceNote source={data.sources.find((source) => source.id === view)} zh={zh} />
      {view === 'monthlyAccidents' ? <MonthlyStatistics records={data.monthlyAccidents} zh={zh} /> : null}
      {view === 'a3Accidents' ? <A3Statistics records={data.a3Accidents} zh={zh} /> : null}
      {view === 'cameras' || view === 'pedestrianSignals' ? <PointInventory key={view} points={data[view]} cameras={view === 'cameras'} zh={zh} /> : null}
    </> : null}
  </section>;
}

// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { RoadSafetyData } from '../src/types/roadSafety';
import { RoadSafetyDashboard } from '../src/components/RoadSafetyDashboard';

const state = vi.hoisted(() => ({ data: null as RoadSafetyData | null, isLoading: false, error: false, retry: vi.fn() }));
vi.mock('../src/hooks/useRoadSafetyData', () => ({ useRoadSafetyData: () => state }));
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  LineChart: ({ data }: { data: unknown }) => <div data-testid="trend">{JSON.stringify(data)}</div>,
  CartesianGrid: () => null, Line: () => null, Tooltip: () => null, XAxis: () => null, YAxis: () => null,
}));
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  CircleMarker: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Popup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TileLayer: () => null, useMap: () => ({ fitBounds: () => undefined, invalidateSize: () => undefined }),
}));

let host: HTMLDivElement;
let root: Root;
const data: RoadSafetyData = {
  schemaVersion: 1,
  sources: ['monthlyAccidents', 'a3Accidents', 'cameras', 'pedestrianSignals'].map((id) => ({ id: id as RoadSafetyData['sources'][number]['id'], title: id, catalogueUrl: 'https://data.taipei/', downloadUrl: 'https://data.taipei/source', retrievedAt: '2026-12-03', sourceUpdatedAt: null, sha256: 'hash', recordCount: 2, earliestPeriod: null, latestPeriod: null, warnings: [] })),
  monthlyAccidents: [{ period: '2026-07', crashes: 100, vehicleCrashRate: 2, deaths: 3, injuries: 4, drinkDrivingCrashes: 5, drinkDrivingDeaths: null, drinkDrivingInjuries: null }, { period: '2026-08', crashes: 200, vehicleCrashRate: null, deaths: null, injuries: 9, drinkDrivingCrashes: null, drinkDrivingDeaths: null, drinkDrivingInjuries: null }],
  a3Accidents: [{ year: 2024, count: 1000 }, { year: 2025, count: 1500 }],
  cameras: [{ id: 'one', district: '中正區', location: 'First road', latitude: 25, longitude: 121, function: '測速', direction: '東', speedLimit: '50', schedule: '', diagonalCrossing: '' }, { id: 'two', district: '信義區', location: 'Second road', latitude: 25, longitude: 121.5, function: '測速', direction: '西', speedLimit: '40', schedule: '', diagonalCrossing: '' }],
  pedestrianSignals: [],
};

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  state.data = data; state.isLoading = false; state.error = false; state.retry.mockReset();
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.unstubAllGlobals(); });
async function render() { await act(async () => root.render(<RoadSafetyDashboard language="en" />)); }
async function click(text: string) { await act(async () => Array.from(host.querySelectorAll('button')).find((button) => button.textContent === text)!.click()); }
async function select(index: number, value: string) { await act(async () => { const element = host.querySelectorAll('select')[index]; element.value = value; element.dispatchEvent(new Event('change', { bubbles: true })); }); }

it('shows latest selected month and preserves missing numbers as unavailable', async () => {
  await render();
  const cards = Array.from(host.querySelectorAll('.summary-card')).map((card) => card.textContent);
  expect(cards).toContain('Latest selected month2026-08');
  expect(cards).toContain('Latest selected month crashes200');
  expect(cards).toContain('Latest selected month deaths—');
  expect(host.querySelector('tbody')?.textContent).toContain('2026-08');
  expect(host.querySelector('[data-testid="trend"]')?.textContent).toContain('"vehicleCrashRate":null');
});

it('filters annual cards, trend and table together and reports reversed ranges as empty', async () => {
  await render(); await click('Annual A3 accidents'); await select(0, '2025');
  expect(host.querySelector('tbody')?.textContent).toBe('20251,500');
  expect(host.querySelector('[data-testid="trend"]')?.textContent).not.toContain('2024');
  expect(host.textContent).toContain('Matching years1');
  await select(1, '2024');
  expect(host.textContent).toContain('No records in this range');
  expect(host.querySelector('table')).toBeNull();
  expect(host.textContent).toContain('Latest selected year A3 crashes—');
});

it('monthly dropdowns synchronize cards, charts and rows, with empty reversed ranges and reset', async () => {
  await render(); await select(0, '2026-08');
  expect(host.textContent).toContain('Matching months1');
  expect(host.querySelector('tbody')?.textContent).not.toContain('2026-07');
  expect(host.querySelector('[data-testid="trend"]')?.textContent).not.toContain('2026-07');
  expect(host.textContent).toContain('Latest selected month crashes200');
  await select(1, '2026-07');
  expect(host.textContent).toContain('No records in this range');
  expect(host.querySelector('table')).toBeNull();
  expect(host.textContent).toContain('Latest selected month crashes—');
  await click('Reset range');
  expect(host.textContent).toContain('Matching months2');
  expect(host.querySelector('tbody')?.textContent).toContain('2026-07');
});

it('district selection updates the map inventory, matching counts and table', async () => {
  await render(); await click('Fixed speed cameras'); await select(0, '信義區');
  expect(host.textContent).toContain('Matching records1');
  expect(host.querySelector('tbody')?.textContent).toContain('Second road');
  expect(host.textContent).not.toContain('First road');
  expect(host.textContent).toContain('nearby crashes do not establish equipment effectiveness');
});

it('provides a localized load error and explicit retry', async () => {
  state.data = null; state.error = true;
  await render();
  expect(host.querySelector('[role="alert"]')?.textContent).toContain('Road safety data could not be loaded');
  await click('Retry'); expect(state.retry).toHaveBeenCalledOnce();
});

it('keeps named records without coordinates in the inventory without mapping them', async () => {
  state.data = { ...data, pedestrianSignals: [{ ...data.cameras[0], id: 'missing', location: 'Unlocated crossing', latitude: null, longitude: null }] };
  await render(); await click('Pedestrian signals');
  expect(host.textContent).toContain('Matching records1');
  expect(host.textContent).toContain('Unmapped records1');
  expect(host.textContent).toContain('Mapped records0');
  expect(host.querySelector('tbody')?.textContent).toContain('Unlocated crossing');
  expect(host.textContent).toContain('Matching records have no valid coordinates');
});

it('inserts a missing-month gap in chart data without inventing a table record', async () => {
  state.data = { ...data, monthlyAccidents: [data.monthlyAccidents[0], { ...data.monthlyAccidents[1], period: '2026-09' }] };
  await render();
  expect(host.querySelector('[data-testid="trend"]')?.textContent).toContain('"period":"2026-08","crashes":null');
  expect(host.querySelector('tbody')?.textContent).not.toContain('2026-08');
  expect(host.textContent).toContain('Matching months2');
});

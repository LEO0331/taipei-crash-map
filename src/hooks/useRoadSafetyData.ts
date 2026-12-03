import { useEffect, useState } from 'react';
import type { RoadSafetyData } from '../types/roadSafety';
import { appUrl } from '../utils/urls';

let cached: RoadSafetyData | undefined;
let pending: Promise<RoadSafetyData> | undefined;

function loadData() {
  if (cached) return Promise.resolve(cached);
  if (!pending) pending = (async () => {
    const response = await fetch(appUrl('data/road-safety.json'));
    if (!response.ok) throw new Error(`Road safety data HTTP ${response.status}`);
    const value: RoadSafetyData = await response.json();
    if (value.schemaVersion !== 1 || !['sources', 'cameras', 'pedestrianSignals', 'monthlyAccidents', 'a3Accidents'].every((key) => Array.isArray(value[key as keyof RoadSafetyData]))) {
      throw new Error('Invalid road safety data');
    }
    cached = value;
    return value;
  })().finally(() => { pending = undefined; });
  return pending;
}

/** Called only by the lazy dashboard. Share acquisition across tab remounts. */
export function useRoadSafetyData() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ data: RoadSafetyData | null; isLoading: boolean; error: boolean }>({ data: cached ?? null, isLoading: !cached, error: false });
  useEffect(() => {
    let active = true;
    setState({ data: cached ?? null, isLoading: !cached, error: false });
    loadData().then((data) => {
      if (active) setState({ data, isLoading: false, error: false });
    }).catch(() => {
      if (active) setState({ data: null, isLoading: false, error: true });
    });
    return () => { active = false; };
  }, [attempt]);
  return { ...state, retry: () => setAttempt((value) => value + 1) };
}

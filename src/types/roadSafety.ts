export type RoadSafetySource = {
  id: 'cameras' | 'pedestrianSignals' | 'monthlyAccidents' | 'a3Accidents';
  title: string;
  catalogueUrl: string;
  downloadUrl: string;
  retrievedAt: string;
  sourceUpdatedAt: string | null;
  sha256: string;
  recordCount: number;
  earliestPeriod: string | null;
  latestPeriod: string | null;
  warnings: string[];
};

export type RoadSafetyPoint = {
  id: string;
  location: string;
  district: string;
  latitude: number | null;
  longitude: number | null;
  function: string;
  direction: string;
  speedLimit: string;
  schedule: string;
  diagonalCrossing: string;
};

export type MonthlyAccidentStatistic = {
  period: string;
  crashes: number | null;
  vehicleCrashRate: number | null;
  deaths: number | null;
  injuries: number | null;
  drinkDrivingCrashes: number | null;
  drinkDrivingDeaths: number | null;
  drinkDrivingInjuries: number | null;
};

export type A3AccidentStatistic = { year: number; count: number };

export type RoadSafetyData = {
  schemaVersion: 1;
  sources: RoadSafetySource[];
  cameras: RoadSafetyPoint[];
  pedestrianSignals: RoadSafetyPoint[];
  monthlyAccidents: MonthlyAccidentStatistic[];
  a3Accidents: A3AccidentStatistic[];
};

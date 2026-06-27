import api from "./client";
import type { MealOut } from "./meals";
import type { OverrideOut } from "./overrides";

export interface TargetDetail { value: number; unit: string; adjusted: boolean; }
export interface DailyDetail {
  date: string;
  score: number;
  targets: Record<string, TargetDetail>;
  totals: Record<string, number>;
  percentages: Record<string, number>;
  meals: MealOut[];
  active_overrides: OverrideOut[];
}
export interface DayScore { date: string; score: number; }

export async function getDailyDetail(date: string): Promise<DailyDetail> {
  const r = await api.get<DailyDetail>(`/daily/${date}`);
  return r.data;
}

export async function getDailyHistory(start: string, end: string): Promise<DayScore[]> {
  const r = await api.get<DayScore[]>("/daily/history", { params: { start, end } });
  return r.data;
}

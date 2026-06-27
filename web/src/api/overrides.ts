import api from "./client";

export interface OverrideOut {
  id: string; nutrient_key: string; source: string;
  multiplier: number; offset_value: number;
  start_date: string; end_date: string | null;
  is_active: boolean; created_at: string;
}

export async function getOverrides(): Promise<OverrideOut[]> {
  const r = await api.get<OverrideOut[]>("/overrides");
  return r.data;
}

export async function createOverride(data: {
  nutrient_key: string; source: string; multiplier?: number;
  offset_value?: number; start_date: string; end_date?: string;
}): Promise<OverrideOut> {
  const r = await api.post<OverrideOut>("/overrides", data);
  return r.data;
}

export async function deleteOverride(id: string): Promise<void> {
  await api.delete(`/overrides/${id}`);
}

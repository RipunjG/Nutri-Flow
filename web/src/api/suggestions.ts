import api from "./client";

export interface Suggestion {
  food: string;
  nutrients_addressed: string[];
  notes: string;
}
export interface SuggestionResult {
  date: string;
  gaps: Record<string, { remaining: number; unit: string }>;
  suggestions: Suggestion[];
}

export async function getSuggestions(date: string, dietaryFilter?: string): Promise<SuggestionResult> {
  const r = await api.get<SuggestionResult>(`/suggestions/${date}`, {
    params: dietaryFilter ? { dietary_filter: dietaryFilter } : undefined,
    timeout: 90000,
  });
  return r.data;
}

import api from "./client";

export interface MealNutrient { nutrient_key: string; amount: number; unit: string; }
export interface MealOut {
  id: string; meal_date: string; logged_at: string;
  name: string | null; input_type: string; ai_description: string | null;
  image_url: string | null; nutrients: MealNutrient[];
}
export interface NutrientEstimate {
  description: string;
  nutrients: Record<string, number>;
  uncertainty_percent: number;
}

export async function parseMealImage(file: File, contextFile?: File): Promise<NutrientEstimate> {
  const form = new FormData();
  form.append("file", file);
  if (contextFile) form.append("context_file", contextFile);
  const r = await api.post<NutrientEstimate>("/meals/parse/image", form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 300000,
  });
  return r.data;
}

export async function parseMealText(text: string): Promise<NutrientEstimate> {
  const r = await api.post<NutrientEstimate>("/meals/parse/text", { text }, { timeout: 180000 });
  return r.data;
}

export async function parseMealVoice(transcript: string): Promise<NutrientEstimate> {
  const r = await api.post<NutrientEstimate>("/meals/parse/voice", { transcript }, { timeout: 180000 });
  return r.data;
}

export async function saveMeal(data: {
  input_type: string; meal_date: string; name?: string;
  raw_input?: string; ai_description?: string; nutrients: Record<string, number>;
}): Promise<MealOut> {
  const r = await api.post<MealOut>("/meals", data);
  return r.data;
}

export async function getMeals(date: string): Promise<MealOut[]> {
  const r = await api.get<MealOut[]>("/meals", { params: { date } });
  return r.data;
}

export async function updateMeal(id: string, data: { name?: string; nutrients?: Record<string, number> }): Promise<MealOut> {
  const r = await api.put<MealOut>(`/meals/${id}`, data);
  return r.data;
}

export async function deleteMeal(id: string): Promise<void> {
  await api.delete(`/meals/${id}`);
}

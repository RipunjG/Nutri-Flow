import api from "./client";

export interface UserOut {
  id: string;
  email: string;
  name: string;
  birthday: string;
  gender: string;
  weight_kg: number;
  height_cm: number;
  activity_level: string;
  muscle_goal: string;
  weight_goal: string;
  is_pregnant: boolean;
  is_lactating: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: UserOut;
}

export async function register(data: {
  email: string; password: string; name: string; birthday: string;
  gender: string; weight_kg: number; height_cm: number;
  activity_level: string; muscle_goal: string; weight_goal: string;
  is_pregnant: boolean; is_lactating: boolean;
}): Promise<TokenResponse> {
  const r = await api.post<TokenResponse>("/auth/register", data);
  return r.data;
}

export async function login(email: string, password: string): Promise<TokenResponse> {
  const r = await api.post<TokenResponse>("/auth/login", { email, password });
  return r.data;
}

export async function getMe(): Promise<UserOut> {
  const r = await api.get<UserOut>("/users/me");
  return r.data;
}

export async function updateMe(data: Partial<UserOut>): Promise<UserOut> {
  const r = await api.put<UserOut>("/users/me", data);
  return r.data;
}

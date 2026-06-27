import { create } from "zustand";
import { parseMealImage, parseMealText, parseMealVoice, saveMeal } from "../api/meals";
import { queryClient } from "../lib/queryClient";

type Status = "parsing" | "saving" | "done" | "error";

export interface QueuedMeal {
  id: string;
  label: string;
  status: Status;
  mealDate: string;
}

interface MealQueueStore {
  queue: QueuedMeal[];
  submitImage: (file: File, contextFile: File | undefined, date: string) => void;
  submitText: (text: string, date: string) => void;
  submitVoice: (transcript: string, date: string) => void;
  dismiss: (id: string) => void;
}

function invalidate(date: string) {
  queryClient.invalidateQueries({ queryKey: ["daily", date] });
}

export const useMealQueue = create<MealQueueStore>((set, get) => {
  function update(id: string, patch: Partial<QueuedMeal>) {
    set((s) => ({ queue: s.queue.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  }

  function autoDismiss(id: string) {
    setTimeout(() => {
      set((s) => ({ queue: s.queue.filter((m) => m.id !== id) }));
    }, 4000);
  }

  return {
    queue: [],

    dismiss(id) {
      set((s) => ({ queue: s.queue.filter((m) => m.id !== id) }));
    },

    async submitImage(file, contextFile, date) {
      const id = crypto.randomUUID();
      set((s) => ({ queue: [...s.queue, { id, label: file.name || "Photo", status: "parsing", mealDate: date }] }));
      try {
        const estimate = await parseMealImage(file, contextFile);
        update(id, { status: "saving" });
        await saveMeal({
          input_type: "image",
          meal_date: date,
          name: estimate.description,
          ai_description: estimate.description,
          nutrients: estimate.nutrients,
        });
        update(id, { status: "done" });
        invalidate(date);
        autoDismiss(id);
      } catch {
        update(id, { status: "error" });
      }
    },

    async submitText(text, date) {
      const id = crypto.randomUUID();
      const label = text.length > 44 ? text.slice(0, 44) + "…" : text;
      set((s) => ({ queue: [...s.queue, { id, label, status: "parsing", mealDate: date }] }));
      try {
        const estimate = await parseMealText(text);
        update(id, { status: "saving" });
        await saveMeal({
          input_type: "text",
          meal_date: date,
          name: estimate.description,
          ai_description: estimate.description,
          raw_input: text,
          nutrients: estimate.nutrients,
        });
        update(id, { status: "done" });
        invalidate(date);
        autoDismiss(id);
      } catch {
        update(id, { status: "error" });
      }
    },

    async submitVoice(transcript, date) {
      const id = crypto.randomUUID();
      const label = transcript.length > 44 ? transcript.slice(0, 44) + "…" : transcript;
      set((s) => ({ queue: [...s.queue, { id, label, status: "parsing", mealDate: date }] }));
      try {
        const estimate = await parseMealVoice(transcript);
        update(id, { status: "saving" });
        await saveMeal({
          input_type: "voice",
          meal_date: date,
          name: estimate.description,
          ai_description: estimate.description,
          raw_input: transcript,
          nutrients: estimate.nutrients,
        });
        update(id, { status: "done" });
        invalidate(date);
        autoDismiss(id);
      } catch {
        update(id, { status: "error" });
      }
    },
  };
});

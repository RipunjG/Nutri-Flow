export const NUTRIENT_KEYS = [
  "Target Calories (kcal)", "Protein (g)", "Fats (g)", "Carbohydrates (g)",
  "Fiber (g)", "Water (Liters)",
  "Vitamin A (mcg)", "Vitamin C (mg)", "Vitamin D (mcg)", "Vitamin E (mg)", "Vitamin K (mcg)",
  "B1 Thiamin (mg)", "B2 Riboflavin (mg)", "B3 Niacin (mg)", "B5 Pantothenic Acid (mg)",
  "B6 (mg)", "B7 Biotin (mcg)", "B9 Folate (mcg)", "B12 (mcg)",
  "Calcium (mg)", "Iron (mg)", "Magnesium (mg)", "Phosphorus (mg)", "Potassium (mg)",
  "Sodium (mg)", "Zinc (mg)", "Copper (mcg)", "Manganese (mg)", "Selenium (mcg)",
  "Iodine (mcg)", "Fluoride (mg)", "Chromium (mcg)", "Molybdenum (mcg)",
] as const;

// Nutrients where exceeding the target is harmful and shown with an "Over" badge.
export const PENALIZES_OVERAGE = new Set([
  "Target Calories (kcal)",
  "Fats (g)",
  "Carbohydrates (g)",
  "Sodium (mg)",
]);

export const NUTRIENT_SECTIONS: Record<string, string[]> = {
  "Macros & Calories": [
    "Target Calories (kcal)", "Protein (g)", "Fats (g)", "Carbohydrates (g)", "Fiber (g)", "Water (Liters)",
  ],
  "Vitamins": [
    "Vitamin A (mcg)", "Vitamin C (mg)", "Vitamin D (mcg)", "Vitamin E (mg)", "Vitamin K (mcg)",
    "B1 Thiamin (mg)", "B2 Riboflavin (mg)", "B3 Niacin (mg)", "B5 Pantothenic Acid (mg)",
    "B6 (mg)", "B7 Biotin (mcg)", "B9 Folate (mcg)", "B12 (mcg)",
  ],
  "Minerals": [
    "Calcium (mg)", "Iron (mg)", "Magnesium (mg)", "Phosphorus (mg)", "Potassium (mg)",
    "Sodium (mg)", "Zinc (mg)", "Copper (mcg)", "Manganese (mg)", "Selenium (mcg)",
    "Iodine (mcg)", "Fluoride (mg)", "Chromium (mcg)", "Molybdenum (mcg)",
  ],
};

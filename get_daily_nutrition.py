def get_daily_nutrition(age, gender, weight_kg, height_cm, activity_level="moderate", 
                        muscle_goal="maintain", weight_goal="maintain", 
                        is_pregnant=False, is_lactating=False):
    """
    Calculates the daily requirements for MACRONUTRIENTS, VITAMINS, and MINERALS.
    
    Args:
        age (float): Age in years.
        gender (str): 'M' (Male) or 'F' (Female).
        weight_kg (float): Weight in kilograms.
        height_cm (float): Height in centimeters.
        activity_level (str): 'sedentary', 'light', 'moderate', 'active', or 'extreme'.
        muscle_goal (str): 'maintain' (basic health), 'tone' (light lifting), 
                           'build' (hypertrophy), or 'max' (heavy bodybuilding).
        weight_goal (str): 'lose', 'maintain', or 'gain'.
    """
    
    # --- Input Validation & Normalization ---
    gender = gender.strip().upper()
    if gender not in ['M', 'F']:
        raise ValueError("Gender must be 'M' or 'F'.")
    if age < 0 or weight_kg <= 0 or height_cm <= 0:
        raise ValueError("Age, weight, and height must be positive numbers.")
    if gender == 'M' and (is_pregnant or is_lactating):
        raise ValueError("Pregnancy and lactation apply to females only.")

    # --- Classification Dictionaries ---
    
    # 1. Activity Level dictating TDEE (Total Daily Energy Expenditure) Multiplier
    activity_classes = {
        "sedentary": 1.2,    # Desk job, little to no exercise
        "light": 1.375,      # Light exercise/sports 1-3 days/week
        "moderate": 1.55,    # Moderate exercise/sports 3-5 days/week
        "active": 1.725,     # Hard exercise/sports 6-7 days a week
        "extreme": 1.9       # Physical labor job or training 2x a day
    }

    # 2. Muscle Goal dictating Protein Multiplier (grams per kg of body weight)
    muscle_classes = {
        "maintain": 1.0,     # Standard RDA for basic health and muscle retention
        "tone": 1.4,         # Light resistance training or endurance athletes
        "build": 1.8,        # Standard target for muscle hypertrophy (growth)
        "max": 2.2           # Maximum effective limit for heavy bodybuilders
    }

    # 3. Weight Goal dictating Caloric Deficit or Surplus (in kcal)
    weight_classes = {
        "lose": -500,        # Standard deficit for ~1 lb (0.45 kg) weight loss per week
        "maintain": 0,       # Maintenance calories
        "gain": 500          # Standard surplus for muscle/weight gain
    }

    # Standardize string inputs
    activity_level = activity_level.strip().lower()
    muscle_goal = muscle_goal.strip().lower()
    weight_goal = weight_goal.strip().lower()

    if activity_level not in activity_classes or muscle_goal not in muscle_classes or weight_goal not in weight_classes:
        raise ValueError("Invalid class string provided for activity, muscle, or weight goal.")

    reqs = {}

    # ==========================================
    #      MACRONUTRIENTS & CALORIC NEEDS
    # ==========================================
    
    # 1. Basal Metabolic Rate (BMR) - Mifflin-St Jeor Equation
    if gender == 'M':
        bmr = (10 * weight_kg) + (6.25 * height_cm) - (5 * age) + 5
    else:
        bmr = (10 * weight_kg) + (6.25 * height_cm) - (5 * age) - 161

    # 2. Total Daily Energy Expenditure (TDEE)
    tdee = bmr * activity_classes[activity_level]
    
    # 3. Target Calories based on weight goal
    target_calories = tdee + weight_classes[weight_goal]

    # Add necessary premiums for maternal status (overrides weight loss deficits)
    if is_pregnant: target_calories = tdee + 300 
    elif is_lactating: target_calories = tdee + 500

    reqs['Target Calories (kcal)'] = round(target_calories)

    # 4. Protein
    base_protein = weight_kg * muscle_classes[muscle_goal]
    if is_pregnant:
        protein_g = max(weight_kg * 1.1, base_protein)
    elif is_lactating:
        protein_g = max(weight_kg * 1.3, base_protein)
    else:
        protein_g = base_protein
        
    reqs['Protein (g)'] = round(protein_g)

    # 5. Fats (Standard 30% of target daily calories; 1g Fat = 9 kcal)
    fat_calories = target_calories * 0.30
    reqs['Fats (g)'] = round(fat_calories / 9)

    # 6. Carbohydrates (Remainder of calories; 1g Carb = 4 kcal)
    protein_calories = protein_g * 4
    carb_calories = target_calories - fat_calories - protein_calories
    
    # Ensure carbs don't drop below the bare medical minimum of 130g if possible
    reqs['Carbohydrates (g)'] = round(max(130, carb_calories / 4))

    # 7. Fiber & Water
    if is_pregnant: 
        reqs['Fiber (g)'] = 28; reqs['Water (Liters)'] = 3.0
    elif is_lactating: 
        reqs['Fiber (g)'] = 29; reqs['Water (Liters)'] = 3.8
    elif gender == 'M': 
        reqs['Fiber (g)'] = 38 if age <= 50 else 30; reqs['Water (Liters)'] = 3.7
    else: 
        reqs['Fiber (g)'] = 25 if age <= 50 else 21; reqs['Water (Liters)'] = 2.7


    # ==========================================
    #             ESSENTIAL VITAMINS
    # ==========================================
    base_a = 900 if gender == 'M' else 700
    if is_lactating: reqs['Vitamin A (mcg)'] = 1300 if age <= 18 else 1200
    elif is_pregnant: reqs['Vitamin A (mcg)'] = 750 if age <= 18 else 770
    elif age < 14: reqs['Vitamin A (mcg)'] = 600
    else: reqs['Vitamin A (mcg)'] = base_a

    if is_lactating: reqs['Vitamin C (mg)'] = 120
    elif is_pregnant: reqs['Vitamin C (mg)'] = 85
    elif age < 14: reqs['Vitamin C (mg)'] = 45
    else: reqs['Vitamin C (mg)'] = 90 if gender == 'M' else 75

    reqs['Vitamin D (mcg)'] = 20 if age > 70 else 15
    reqs['Vitamin E (mg)'] = 19 if is_lactating else 15
    reqs['Vitamin K (mcg)'] = 120 if gender == 'M' else 90

    if is_pregnant:
        reqs['B1 Thiamin (mg)'] = 1.4; reqs['B2 Riboflavin (mg)'] = 1.4; reqs['B3 Niacin (mg)'] = 18
        reqs['B5 Pantothenic Acid (mg)'] = 6; reqs['B6 (mg)'] = 1.9; reqs['B7 Biotin (mcg)'] = 30
        reqs['B9 Folate (mcg)'] = 600; reqs['B12 (mcg)'] = 2.6
    elif is_lactating:
        reqs['B1 Thiamin (mg)'] = 1.4; reqs['B2 Riboflavin (mg)'] = 1.6; reqs['B3 Niacin (mg)'] = 17
        reqs['B5 Pantothenic Acid (mg)'] = 7; reqs['B6 (mg)'] = 2.0; reqs['B7 Biotin (mcg)'] = 35
        reqs['B9 Folate (mcg)'] = 500; reqs['B12 (mcg)'] = 2.8
    else:
        reqs['B1 Thiamin (mg)'] = 1.2 if gender == 'M' else 1.1
        reqs['B2 Riboflavin (mg)'] = 1.3 if gender == 'M' else 1.1
        reqs['B3 Niacin (mg)'] = 16 if gender == 'M' else 14
        reqs['B5 Pantothenic Acid (mg)'] = 5
        reqs['B6 (mg)'] = (1.3 if age <= 50 else 1.7) if gender == 'M' else (1.3 if age <= 50 else 1.5)
        reqs['B7 Biotin (mcg)'] = 30
        reqs['B9 Folate (mcg)'] = 400
        reqs['B12 (mcg)'] = 2.4

    # ==========================================
    #             ESSENTIAL MINERALS
    # ==========================================
    if age <= 18: reqs['Calcium (mg)'] = 1300
    elif age <= 50: reqs['Calcium (mg)'] = 1000
    elif age <= 70: reqs['Calcium (mg)'] = 1000 if gender == 'M' else 1200
    else: reqs['Calcium (mg)'] = 1200

    if is_pregnant: reqs['Iron (mg)'] = 27
    elif is_lactating: reqs['Iron (mg)'] = 9
    elif gender == 'F' and 14 <= age <= 50: reqs['Iron (mg)'] = 18
    else: reqs['Iron (mg)'] = 8

    if gender == 'M': reqs['Magnesium (mg)'] = 400 if age <= 30 else 420
    else: reqs['Magnesium (mg)'] = 310 if age <= 30 else 320

    reqs['Phosphorus (mg)'] = 1250 if age <= 18 else 700

    if is_pregnant: reqs['Potassium (mg)'] = 2900
    elif is_lactating: reqs['Potassium (mg)'] = 2800
    else: reqs['Potassium (mg)'] = 3400 if gender == 'M' else 2600

    reqs['Sodium (mg)'] = "< 2300"

    if is_pregnant: reqs['Zinc (mg)'] = 11
    elif is_lactating: reqs['Zinc (mg)'] = 12
    else: reqs['Zinc (mg)'] = 11 if gender == 'M' else 8

    reqs['Copper (mcg)'] = 1000 if is_pregnant else (1300 if is_lactating else 900)
    reqs['Manganese (mg)'] = 2.0 if is_pregnant else (2.6 if is_lactating else (2.3 if gender == 'M' else 1.8))
    reqs['Selenium (mcg)'] = 60 if is_pregnant else (70 if is_lactating else 55)
    reqs['Iodine (mcg)'] = 220 if is_pregnant else (290 if is_lactating else 150)
    reqs['Fluoride (mg)'] = 4 if gender == 'M' else 3

    if is_pregnant: reqs['Chromium (mcg)'] = 30
    elif is_lactating: reqs['Chromium (mcg)'] = 45
    elif gender == 'M': reqs['Chromium (mcg)'] = 35 if age <= 50 else 30
    else: reqs['Chromium (mcg)'] = 25 if age <= 50 else 20

    reqs['Molybdenum (mcg)'] = 50 if (is_pregnant or is_lactating) else 45

    return reqs

# --- Example Usage ---
if __name__ == "__main__":
    
    print("Nutritional Requirements for a 30-year-old female (70kg, 165cm):")
    print("Details: Desk job (sedentary), trying to lose weight, lifting weights to tone muscle.\n")
    
    female_cut = get_daily_nutrition(
        age=30, 
        gender='F', 
        weight_kg=70, 
        height_cm=165, 
        activity_level="sedentary", 
        muscle_goal="tone", 
        weight_goal="lose"
    )
    
    print("--- MACROS & CALORIES ---")
    for k, v in list(female_cut.items())[:7]:
        print(f"  {k}: {v}")
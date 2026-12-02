/**
 * PulseFuel — Nutrition Database, Diet Presets, and Micronutrient Targets
 * All nutrient values are per 1 standard serving.
 * Vitamins & Minerals keys:
 *   vitA (mcg RAE), vitC (mg), vitD (mcg), vitB12 (mcg), folate (mcg DFE),
 *   iron (mg), calcium (mg), potassium (mg), magnesium (mg), zinc (mg), sodium (mg)
 */
(function (global) {
  'use strict';

  const NUTRIENT_META = [
    { key: 'vitA', name: 'Vitamin A', unit: 'mcg', dv: 900, group: 'vitamins', desc: 'Supports vision, immune function, and recovery.' },
    { key: 'vitC', name: 'Vitamin C', unit: 'mg', dv: 90, group: 'vitamins', desc: 'Antioxidant supporting collagen repair and iron absorption.' },
    { key: 'vitD', name: 'Vitamin D', unit: 'mcg', dv: 20, group: 'vitamins', desc: 'Essential for bone strength, mood, and muscle function.' },
    { key: 'vitB12', name: 'Vitamin B12', unit: 'mcg', dv: 2.4, group: 'vitamins', desc: 'Powers red blood cell production and energy metabolism.' },
    { key: 'folate', name: 'Folate (B9)', unit: 'mcg', dv: 400, group: 'vitamins', desc: 'Key for cell repair, DNA synthesis, and protein metabolism.' },
    { key: 'iron', name: 'Iron', unit: 'mg', dv: 18, group: 'minerals', desc: 'Carries oxygen to working muscles during training.' },
    { key: 'calcium', name: 'Calcium', unit: 'mg', dv: 1000, group: 'minerals', desc: 'Supports bone density and muscle contraction.' },
    { key: 'potassium', name: 'Potassium', unit: 'mg', dv: 3400, group: 'minerals', desc: 'Electrolyte regulating hydration, nerve signals, and cramping.' },
    { key: 'magnesium', name: 'Magnesium', unit: 'mg', dv: 400, group: 'minerals', desc: 'Aids sleep quality, muscle relaxation, and ATP energy.' },
    { key: 'zinc', name: 'Zinc', unit: 'mg', dv: 11, group: 'minerals', desc: 'Supports immune defense, hormone balance, and tissue repair.' },
    { key: 'sodium', name: 'Sodium', unit: 'mg', dv: 2300, group: 'minerals', isUpperLimit: true, desc: 'Key sweat electrolyte; aim for balance without excess.' }
  ];

  const DIET_PRESETS = {
    cut: {
      id: 'cut',
      name: 'Lean Cut',
      tagline: 'Fat loss while preserving lean muscle',
      calDelta: -400,
      ratios: { protein: 35, carbs: 35, fat: 30 },
      fiber: 30
    },
    bulk: {
      id: 'bulk',
      name: 'Lean Bulk',
      tagline: 'Fuel strength gains and recovery',
      calDelta: 300,
      ratios: { protein: 28, carbs: 47, fat: 25 },
      fiber: 34
    },
    maintain: {
      id: 'maintain',
      name: 'Athletic Recomp',
      tagline: 'Balanced macros for steady performance',
      calDelta: 0,
      ratios: { protein: 30, carbs: 40, fat: 30 },
      fiber: 30
    },
    keto: {
      id: 'keto',
      name: 'Low-Carb / Keto',
      tagline: 'Very low carbs with high healthy fats',
      calDelta: 0,
      ratios: { protein: 25, carbs: 8, fat: 67 },
      fiber: 25
    },
    plant: {
      id: 'plant',
      name: 'Plant-Powered',
      tagline: 'High-fiber, plant-focused athletic fuel',
      calDelta: 0,
      ratios: { protein: 25, carbs: 50, fat: 25 },
      fiber: 38
    },
    custom: {
      id: 'custom',
      name: 'Custom Plan',
      tagline: 'Dial in your own exact targets',
      calDelta: 0,
      ratios: { protein: 30, carbs: 40, fat: 30 },
      fiber: 30
    }
  };

  const MEAL_TYPES = [
    { id: 'breakfast', label: 'Breakfast', icon: 'sun' },
    { id: 'lunch', label: 'Lunch', icon: 'bolt' },
    { id: 'dinner', label: 'Dinner', icon: 'moon' },
    { id: 'snacks', label: 'Snacks & Shakes', icon: 'flame' }
  ];

  // Realistic USDA-aligned estimates for college / young adult active lifestyles
  const BUILTIN_FOODS = [
    // Proteins
    {
      id: 'chicken-breast', name: 'Grilled Chicken Breast', serving: '150g (5.3 oz)', category: 'Protein',
      tags: ['high-protein', 'lean'], calories: 248, protein: 46, carbs: 0, fat: 5.4, fiber: 0,
      micros: { vitA: 9, vitC: 0, vitD: 0.2, vitB12: 0.5, folate: 6, iron: 1.5, calcium: 22, potassium: 384, magnesium: 43, zinc: 1.5, sodium: 110 }
    },
    {
      id: 'salmon-fillet', name: 'Baked Atlantic Salmon', serving: '150g (5.3 oz)', category: 'Protein',
      tags: ['high-protein', 'omega-3', 'keto'], calories: 309, protein: 33, carbs: 0, fat: 18.5, fiber: 0,
      micros: { vitA: 104, vitC: 0, vitD: 16.5, vitB12: 4.8, folate: 39, iron: 0.8, calcium: 18, potassium: 628, magnesium: 44, zinc: 0.9, sodium: 92 }
    },
    {
      id: 'eggs-whole', name: 'Whole Eggs (2 Large)', serving: '2 eggs (100g)', category: 'Protein',
      tags: ['high-protein', 'breakfast', 'keto'], calories: 144, protein: 12.6, carbs: 0.8, fat: 9.6, fiber: 0,
      micros: { vitA: 160, vitC: 0, vitD: 2.0, vitB12: 0.9, folate: 47, iron: 1.8, calcium: 56, potassium: 138, magnesium: 12, zinc: 1.3, sodium: 142 }
    },
    {
      id: 'egg-whites', name: 'Liquid Egg Whites', serving: '1 cup (243g)', category: 'Protein',
      tags: ['high-protein', 'lean', 'breakfast'], calories: 126, protein: 26.4, carbs: 1.8, fat: 0.4, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0.2, folate: 10, iron: 0.2, calcium: 17, potassium: 396, magnesium: 27, zinc: 0.1, sodium: 403 }
    },
    {
      id: 'greek-yogurt', name: 'Nonfat Greek Yogurt', serving: '1 cup (200g)', category: 'Protein',
      tags: ['high-protein', 'breakfast', 'snack'], calories: 118, protein: 20.6, carbs: 7.2, fat: 0.8, fiber: 0,
      micros: { vitA: 4, vitC: 0, vitD: 0, vitB12: 1.5, folate: 14, iron: 0.1, calcium: 220, potassium: 282, magnesium: 22, zinc: 1.1, sodium: 72 }
    },
    {
      id: 'whey-shake', name: 'Whey Protein Shake (1 Scoop + Water)', serving: '1 scoop (32g)', category: 'Protein',
      tags: ['high-protein', 'snack', 'post-workout'], calories: 125, protein: 25, carbs: 3, fat: 1.5, fiber: 0.5,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 1.2, folate: 10, iron: 0.5, calcium: 140, potassium: 180, magnesium: 30, zinc: 1.2, sodium: 130 }
    },
    {
      id: 'plant-protein-shake', name: 'Plant Protein Shake (Pea/Rice Blend)', serving: '1 scoop (35g)', category: 'Protein',
      tags: ['high-protein', 'vegan', 'post-workout'], calories: 135, protein: 22, carbs: 5, fat: 2.5, fiber: 2,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 1.0, folate: 18, iron: 4.5, calcium: 80, potassium: 160, magnesium: 40, zinc: 1.8, sodium: 210 }
    },
    {
      id: 'ground-turkey', name: '93% Lean Ground Turkey', serving: '140g (5 oz)', category: 'Protein',
      tags: ['high-protein', 'lean'], calories: 210, protein: 27, carbs: 0, fat: 11, fiber: 0,
      micros: { vitA: 12, vitC: 0, vitD: 0.2, vitB12: 1.9, folate: 12, iron: 1.9, calcium: 20, potassium: 350, magnesium: 32, zinc: 4.2, sodium: 105 }
    },
    {
      id: 'lean-beef', name: '90% Lean Ground Beef', serving: '140g (5 oz)', category: 'Protein',
      tags: ['high-protein', 'keto'], calories: 255, protein: 28, carbs: 0, fat: 15, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0.2, vitB12: 3.2, folate: 11, iron: 3.4, calcium: 18, potassium: 420, magnesium: 28, zinc: 7.5, sodium: 95 }
    },
    {
      id: 'canned-tuna', name: 'Light Tuna in Water (Drained)', serving: '1 can (140g)', category: 'Protein',
      tags: ['high-protein', 'lean', 'budget'], calories: 140, protein: 32, carbs: 0, fat: 1.2, fiber: 0,
      micros: { vitA: 24, vitC: 0, vitD: 3.0, vitB12: 3.6, folate: 6, iron: 2.1, calcium: 16, potassium: 330, magnesium: 42, zinc: 1.0, sodium: 340 }
    },
    {
      id: 'firm-tofu', name: 'Extra Firm Tofu', serving: '150g (5.3 oz)', category: 'Protein',
      tags: ['vegan', 'high-protein', 'plant'], calories: 145, protein: 16.5, carbs: 3.2, fat: 8.1, fiber: 1.8,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 28, iron: 4.0, calcium: 525, potassium: 225, magnesium: 78, zinc: 2.0, sodium: 21 }
    },
    {
      id: 'cottage-cheese', name: 'Low-Fat Cottage Cheese (2%)', serving: '1 cup (226g)', category: 'Protein',
      tags: ['high-protein', 'snack'], calories: 185, protein: 24, carbs: 9, fat: 5, fiber: 0,
      micros: { vitA: 82, vitC: 0, vitD: 0, vitB12: 1.1, folate: 26, iron: 0.3, calcium: 206, potassium: 250, magnesium: 20, zinc: 1.2, sodium: 690 }
    },
    {
      id: 'cooked-lentils', name: 'Cooked Brown Lentils', serving: '1 cup (198g)', category: 'Protein',
      tags: ['vegan', 'high-fiber', 'plant'], calories: 230, protein: 17.9, carbs: 39.9, fat: 0.8, fiber: 15.6,
      micros: { vitA: 1, vitC: 3.0, vitD: 0, vitB12: 0, folate: 358, iron: 6.6, calcium: 38, potassium: 731, magnesium: 71, zinc: 2.5, sodium: 4 }
    },
    {
      id: 'edamame', name: 'Steamed Shelled Edamame', serving: '1 cup (155g)', category: 'Protein',
      tags: ['vegan', 'high-protein', 'snack'], calories: 188, protein: 18.5, carbs: 13.8, fat: 8.1, fiber: 8.1,
      micros: { vitA: 23, vitC: 9.5, vitD: 0, vitB12: 0, folate: 482, iron: 3.5, calcium: 98, potassium: 676, magnesium: 99, zinc: 2.1, sodium: 9 }
    },
    {
      id: 'shrimp', name: 'Grilled Shrimp', serving: '150g (5.3 oz)', category: 'Protein',
      tags: ['high-protein', 'lean'], calories: 149, protein: 34.2, carbs: 0.3, fat: 0.6, fiber: 0,
      micros: { vitA: 120, vitC: 0, vitD: 0.2, vitB12: 2.5, folate: 30, iron: 0.8, calcium: 105, potassium: 388, magnesium: 56, zinc: 2.4, sodium: 220 }
    },

    // Carbs & Grains
    {
      id: 'rolled-oats', name: 'Rolled Oats (Dry)', serving: '1/2 cup (40g)', category: 'Grains & Carbs',
      tags: ['breakfast', 'vegan', 'high-fiber'], calories: 150, protein: 5.3, carbs: 27, fat: 2.6, fiber: 4.0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 14, iron: 1.7, calcium: 21, potassium: 147, magnesium: 56, zinc: 1.5, sodium: 2 }
    },
    {
      id: 'white-rice', name: 'Cooked Jasmine White Rice', serving: '1 cup (158g)', category: 'Grains & Carbs',
      tags: ['vegan', 'post-workout', 'budget'], calories: 205, protein: 4.3, carbs: 44.5, fat: 0.4, fiber: 0.6,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 92, iron: 1.9, calcium: 16, potassium: 55, magnesium: 19, zinc: 0.8, sodium: 2 }
    },
    {
      id: 'brown-rice', name: 'Cooked Brown Rice', serving: '1 cup (195g)', category: 'Grains & Carbs',
      tags: ['vegan', 'high-fiber'], calories: 218, protein: 4.5, carbs: 45.8, fat: 1.6, fiber: 3.5,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 18, iron: 1.1, calcium: 20, potassium: 154, magnesium: 86, zinc: 1.2, sodium: 2 }
    },
    {
      id: 'quinoa', name: 'Cooked Quinoa', serving: '1 cup (185g)', category: 'Grains & Carbs',
      tags: ['vegan', 'high-fiber', 'plant'], calories: 222, protein: 8.1, carbs: 39.4, fat: 3.6, fiber: 5.2,
      micros: { vitA: 1, vitC: 0, vitD: 0, vitB12: 0, folate: 78, iron: 2.8, calcium: 31, potassium: 318, magnesium: 118, zinc: 2.0, sodium: 13 }
    },
    {
      id: 'sweet-potato', name: 'Baked Sweet Potato', serving: '1 medium (150g)', category: 'Grains & Carbs',
      tags: ['vegan', 'micro-rich', 'post-workout'], calories: 135, protein: 3.0, carbs: 31.1, fat: 0.2, fiber: 4.9,
      micros: { vitA: 1440, vitC: 29.4, vitD: 0, vitB12: 0, folate: 9, iron: 1.0, calcium: 57, potassium: 712, magnesium: 40, zinc: 0.5, sodium: 54 }
    },
    {
      id: 'sourdough-bread', name: 'Whole Wheat Toast (2 Slices)', serving: '2 slices (64g)', category: 'Grains & Carbs',
      tags: ['vegan', 'breakfast'], calories: 162, protein: 7.4, carbs: 28.4, fat: 2.2, fiber: 4.4,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 32, iron: 1.6, calcium: 68, potassium: 158, magnesium: 48, zinc: 1.1, sodium: 288 }
    },
    {
      id: 'plain-bagel', name: 'Everything Bagel', serving: '1 bagel (105g)', category: 'Grains & Carbs',
      tags: ['breakfast', 'vegan'], calories: 285, protein: 10.5, carbs: 56, fat: 2.0, fiber: 2.5,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 96, iron: 3.6, calcium: 24, potassium: 110, magnesium: 30, zinc: 0.9, sodium: 520 }
    },
    {
      id: 'pasta-cooked', name: 'Cooked Penne Pasta', serving: '1.5 cups (210g)', category: 'Grains & Carbs',
      tags: ['vegan', 'post-workout'], calories: 330, protein: 12.1, carbs: 65, fat: 1.9, fiber: 3.8,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 150, iron: 2.7, calcium: 15, potassium: 92, magnesium: 38, zinc: 1.1, sodium: 3 }
    },
    {
      id: 'black-beans', name: 'Black Beans (Cooked)', serving: '1 cup (172g)', category: 'Grains & Carbs',
      tags: ['vegan', 'high-fiber', 'budget'], calories: 227, protein: 15.2, carbs: 40.8, fat: 0.9, fiber: 15.0,
      micros: { vitA: 1, vitC: 0, vitD: 0, vitB12: 0, folate: 256, iron: 3.6, calcium: 46, potassium: 611, magnesium: 120, zinc: 1.9, sodium: 2 }
    },
    {
      id: 'corn-tortillas', name: 'Corn Tortillas (3)', serving: '3 tortillas (78g)', category: 'Grains & Carbs',
      tags: ['vegan', 'budget'], calories: 170, protein: 4.4, carbs: 35, fat: 2.2, fiber: 4.9,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 4, iron: 1.0, calcium: 63, potassium: 145, magnesium: 56, zinc: 1.0, sodium: 35 }
    },

    // Fruits & Vegetables
    {
      id: 'banana', name: 'Banana', serving: '1 medium (118g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'snack', 'post-workout'], calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1,
      micros: { vitA: 4, vitC: 10.3, vitD: 0, vitB12: 0, folate: 24, iron: 0.3, calcium: 6, potassium: 422, magnesium: 32, zinc: 0.2, sodium: 1 }
    },
    {
      id: 'blueberries', name: 'Fresh Blueberries', serving: '1 cup (148g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'snack'], calories: 84, protein: 1.1, carbs: 21.4, fat: 0.5, fiber: 3.6,
      micros: { vitA: 4, vitC: 14.4, vitD: 0, vitB12: 0, folate: 9, iron: 0.4, calcium: 9, potassium: 114, magnesium: 9, zinc: 0.2, sodium: 1 }
    },
    {
      id: 'strawberries', name: 'Strawberries', serving: '1 cup (152g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'snack'], calories: 49, protein: 1.0, carbs: 11.7, fat: 0.5, fiber: 3.0,
      micros: { vitA: 1, vitC: 89.4, vitD: 0, vitB12: 0, folate: 36, iron: 0.6, calcium: 24, potassium: 233, magnesium: 20, zinc: 0.2, sodium: 2 }
    },
    {
      id: 'apple', name: 'Honeycrisp Apple', serving: '1 medium (182g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'snack'], calories: 95, protein: 0.5, carbs: 25.1, fat: 0.3, fiber: 4.4,
      micros: { vitA: 5, vitC: 8.4, vitD: 0, vitB12: 0, folate: 5, iron: 0.2, calcium: 11, potassium: 195, magnesium: 9, zinc: 0.1, sodium: 2 }
    },
    {
      id: 'orange', name: 'Navel Orange', serving: '1 medium (140g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'snack'], calories: 69, protein: 1.3, carbs: 17.5, fat: 0.2, fiber: 3.1,
      micros: { vitA: 16, vitC: 82.7, vitD: 0, vitB12: 0, folate: 48, iron: 0.2, calcium: 60, potassium: 232, magnesium: 15, zinc: 0.1, sodium: 1 }
    },
    {
      id: 'spinach-raw', name: 'Baby Spinach', serving: '2 cups (60g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'keto'], calories: 14, protein: 1.7, carbs: 2.2, fat: 0.2, fiber: 1.3,
      micros: { vitA: 281, vitC: 16.9, vitD: 0, vitB12: 0, folate: 116, iron: 1.6, calcium: 59, potassium: 335, magnesium: 47, zinc: 0.3, sodium: 47 }
    },
    {
      id: 'broccoli', name: 'Steamed Broccoli', serving: '1.5 cups (140g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'keto'], calories: 49, protein: 3.4, carbs: 10.1, fat: 0.6, fiber: 4.6,
      micros: { vitA: 108, vitC: 91.0, vitD: 0, vitB12: 0, folate: 151, iron: 0.9, calcium: 56, potassium: 410, magnesium: 29, zinc: 0.6, sodium: 57 }
    },
    {
      id: 'bell-pepper', name: 'Red Bell Pepper', serving: '1 medium (120g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'keto'], calories: 37, protein: 1.2, carbs: 7.2, fat: 0.4, fiber: 2.5,
      micros: { vitA: 188, vitC: 153.0, vitD: 0, vitB12: 0, folate: 55, iron: 0.5, calcium: 8, potassium: 253, magnesium: 14, zinc: 0.3, sodium: 5 }
    },
    {
      id: 'carrots', name: 'Baby Carrots', serving: '100g (about 10)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'snack'], calories: 35, protein: 0.6, carbs: 8.2, fat: 0.1, fiber: 2.9,
      micros: { vitA: 690, vitC: 2.6, vitD: 0, vitB12: 0, folate: 27, iron: 0.9, calcium: 32, potassium: 237, magnesium: 10, zinc: 0.2, sodium: 78 }
    },
    {
      id: 'kale', name: 'Chopped Kale', serving: '2 cups (85g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'keto'], calories: 30, protein: 2.5, carbs: 3.8, fat: 1.2, fiber: 3.5,
      micros: { vitA: 205, vitC: 79.4, vitD: 0, vitB12: 0, folate: 53, iron: 1.4, calcium: 216, potassium: 296, magnesium: 28, zinc: 0.3, sodium: 45 }
    },

    // Fats, Nuts & Seeds
    {
      id: 'avocado', name: 'Avocado', serving: '1/2 medium (75g)', category: 'Healthy Fats',
      tags: ['vegan', 'keto', 'micro-rich'], calories: 120, protein: 1.5, carbs: 6.4, fat: 11.0, fiber: 5.0,
      micros: { vitA: 5, vitC: 7.5, vitD: 0, vitB12: 0, folate: 61, iron: 0.4, calcium: 9, potassium: 364, magnesium: 22, zinc: 0.5, sodium: 5 }
    },
    {
      id: 'peanut-butter', name: 'Natural Peanut Butter', serving: '2 tbsp (32g)', category: 'Healthy Fats',
      tags: ['vegan', 'keto', 'snack'], calories: 190, protein: 7.5, carbs: 7.0, fat: 16.0, fiber: 2.5,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 28, iron: 0.6, calcium: 15, potassium: 210, magnesium: 54, zinc: 0.9, sodium: 5 }
    },
    {
      id: 'almonds', name: 'Roasted Almonds', serving: '1 oz (28g, ~23 nuts)', category: 'Healthy Fats',
      tags: ['vegan', 'keto', 'snack'], calories: 164, protein: 6.0, carbs: 6.1, fat: 14.2, fiber: 3.5,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 12, iron: 1.1, calcium: 76, potassium: 208, magnesium: 77, zinc: 0.9, sodium: 1 }
    },
    {
      id: 'chia-seeds', name: 'Chia Seeds', serving: '2 tbsp (28g)', category: 'Healthy Fats',
      tags: ['vegan', 'high-fiber', 'micro-rich'], calories: 138, protein: 4.7, carbs: 11.9, fat: 8.7, fiber: 9.8,
      micros: { vitA: 0, vitC: 0.5, vitD: 0, vitB12: 0, folate: 14, iron: 2.2, calcium: 179, potassium: 115, magnesium: 95, zinc: 1.3, sodium: 5 }
    },
    {
      id: 'olive-oil', name: 'Extra Virgin Olive Oil', serving: '1 tbsp (14g)', category: 'Healthy Fats',
      tags: ['vegan', 'keto'], calories: 119, protein: 0, carbs: 0, fat: 13.5, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0, iron: 0.1, calcium: 0, potassium: 0, magnesium: 0, zinc: 0, sodium: 0 }
    },
    {
      id: 'pumpkin-seeds', name: 'Roasted Pumpkin Seeds', serving: '1 oz (28g)', category: 'Healthy Fats',
      tags: ['vegan', 'keto', 'micro-rich'], calories: 158, protein: 8.5, carbs: 3.0, fat: 13.9, fiber: 1.7,
      micros: { vitA: 0, vitC: 0.5, vitD: 0, vitB12: 0, folate: 16, iron: 2.5, calcium: 13, potassium: 229, magnesium: 168, zinc: 2.2, sodium: 5 }
    },
    {
      id: 'cheddar-cheese', name: 'Sharp Cheddar Cheese', serving: '1 oz (28g)', category: 'Healthy Fats',
      tags: ['keto', 'snack'], calories: 114, protein: 7.0, carbs: 0.4, fat: 9.4, fiber: 0,
      micros: { vitA: 74, vitC: 0, vitD: 0.2, vitB12: 0.2, folate: 5, iron: 0.2, calcium: 202, potassium: 28, magnesium: 8, zinc: 0.9, sodium: 185 }
    },

    // Dairy, Milk & Beverages
    {
      id: 'whole-milk', name: 'Vitamin D Whole Milk', serving: '1 cup (244g)', category: 'Dairy & Drinks',
      tags: ['breakfast', 'post-workout'], calories: 149, protein: 7.7, carbs: 11.7, fat: 7.9, fiber: 0,
      micros: { vitA: 112, vitC: 0, vitD: 3.2, vitB12: 1.1, folate: 12, iron: 0.1, calcium: 276, potassium: 322, magnesium: 24, zinc: 0.9, sodium: 105 }
    },
    {
      id: 'soy-milk', name: 'Unsweetened Fortified Soy Milk', serving: '1 cup (243g)', category: 'Dairy & Drinks',
      tags: ['vegan', 'breakfast'], calories: 80, protein: 7.0, carbs: 4.0, fat: 4.0, fiber: 1.0,
      micros: { vitA: 150, vitC: 0, vitD: 3.0, vitB12: 3.0, folate: 22, iron: 1.1, calcium: 300, potassium: 290, magnesium: 38, zinc: 0.6, sodium: 85 }
    },
    {
      id: 'oat-milk', name: 'Barista Oat Milk', serving: '1 cup (240ml)', category: 'Dairy & Drinks',
      tags: ['vegan', 'breakfast'], calories: 130, protein: 3.0, carbs: 16.0, fat: 5.5, fiber: 2.0,
      micros: { vitA: 140, vitC: 0, vitD: 3.6, vitB12: 1.2, folate: 10, iron: 0.5, calcium: 350, potassium: 380, magnesium: 18, zinc: 0.3, sodium: 115 }
    },
    {
      id: 'iced-latte', name: 'Iced Latte (2% Milk, Unsweetened)', serving: '16 oz (Grande)', category: 'Dairy & Drinks',
      tags: ['breakfast', 'campus'], calories: 130, protein: 9.0, carbs: 13.0, fat: 4.5, fiber: 0,
      micros: { vitA: 140, vitC: 0, vitD: 2.8, vitB12: 1.2, folate: 12, iron: 0.1, calcium: 300, potassium: 370, magnesium: 28, zinc: 1.0, sodium: 125 }
    },
    {
      id: 'electrolyte-drink', name: 'Sports Hydration Drink (Low Sugar)', serving: '20 oz bottle', category: 'Dairy & Drinks',
      tags: ['post-workout', 'vegan'], calories: 45, protein: 0, carbs: 11, fat: 0, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0, iron: 0, calcium: 0, potassium: 75, magnesium: 0, zinc: 0, sodium: 270 }
    },

    // Campus & Quick Meals
    {
      id: 'chicken-burrito-bowl', name: 'Chicken Burrito Bowl (Rice, Beans, Salsa)', serving: '1 bowl (480g)', category: 'Meals & Bowls',
      tags: ['high-protein', 'campus'], calories: 620, protein: 46, carbs: 68, fat: 17, fiber: 11,
      micros: { vitA: 95, vitC: 24, vitD: 0.2, vitB12: 0.6, folate: 155, iron: 4.5, calcium: 110, potassium: 890, magnesium: 115, zinc: 3.1, sodium: 980 }
    },
    {
      id: 'turkey-wrap', name: 'Turkey Avocado Whole-Grain Wrap', serving: '1 wrap (260g)', category: 'Meals & Bowls',
      tags: ['high-protein', 'campus'], calories: 410, protein: 29, carbs: 36, fat: 16, fiber: 7,
      micros: { vitA: 120, vitC: 14, vitD: 0, vitB12: 0.9, folate: 72, iron: 2.6, calcium: 95, potassium: 510, magnesium: 68, zinc: 2.1, sodium: 790 }
    },
    {
      id: 'overnight-oats', name: 'Protein Overnight Oats (Oats, Milk, Chia, Berries)', serving: '1 jar (340g)', category: 'Meals & Bowls',
      tags: ['breakfast', 'high-protein', 'campus'], calories: 390, protein: 28, carbs: 46, fat: 10, fiber: 10,
      micros: { vitA: 85, vitC: 12, vitD: 2.5, vitB12: 1.4, folate: 36, iron: 3.1, calcium: 340, potassium: 520, magnesium: 125, zinc: 2.4, sodium: 165 }
    },
    {
      id: 'protein-bar', name: 'High-Protein Chocolate Bar', serving: '1 bar (60g)', category: 'Meals & Bowls',
      tags: ['snack', 'high-protein', 'campus'], calories: 210, protein: 20, carbs: 22, fat: 7, fiber: 8,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0.6, folate: 10, iron: 1.8, calcium: 120, potassium: 140, magnesium: 35, zinc: 1.4, sodium: 220 }
    },
    {
      id: 'acai-bowl', name: 'Berry Protein Acai Bowl', serving: '1 bowl (350g)', category: 'Meals & Bowls',
      tags: ['breakfast', 'campus', 'post-workout'], calories: 430, protein: 22, carbs: 64, fat: 10, fiber: 9,
      micros: { vitA: 45, vitC: 48, vitD: 0, vitB12: 0.8, folate: 42, iron: 2.2, calcium: 130, potassium: 590, magnesium: 74, zinc: 1.2, sodium: 110 }
    },
    {
      id: 'poke-bowl', name: 'Salmon Poke Bowl (Rice, Edamame, Avocado)', serving: '1 bowl (420g)', category: 'Meals & Bowls',
      tags: ['high-protein', 'omega-3', 'campus'], calories: 560, protein: 34, carbs: 58, fat: 21, fiber: 8,
      micros: { vitA: 135, vitC: 12, vitD: 12.0, vitB12: 3.4, folate: 210, iron: 2.8, calcium: 78, potassium: 880, magnesium: 105, zinc: 2.0, sodium: 840 }
    },
    {
      id: 'hummus-veggies', name: 'Classic Hummus + Pita & Carrots', serving: '1 snack pack (160g)', category: 'Meals & Bowls',
      tags: ['vegan', 'snack', 'campus'], calories: 245, protein: 8.0, carbs: 30.0, fat: 10.5, fiber: 6.0,
      micros: { vitA: 345, vitC: 4, vitD: 0, vitB12: 0, folate: 75, iron: 2.1, calcium: 48, potassium: 295, magnesium: 52, zinc: 1.2, sodium: 340 }
    },
    {
      id: 'dark-chocolate', name: 'Dark Chocolate (70%+ Cacao)', serving: '2 squares (20g)', category: 'Meals & Bowls',
      tags: ['vegan', 'snack', 'keto'], calories: 118, protein: 1.6, carbs: 9.2, fat: 8.5, fiber: 2.2,
      micros: { vitA: 1, vitC: 0, vitD: 0, vitB12: 0, folate: 4, iron: 2.4, calcium: 15, potassium: 143, magnesium: 46, zinc: 0.7, sodium: 4 }
    },

    // Additional Proteins & Dairy
    {
      id: 'chicken-thigh', name: 'Skinless Chicken Thighs', serving: '150g (5.3 oz)', category: 'Protein',
      tags: ['high-protein', 'ingredient'], calories: 268, protein: 37.5, carbs: 0, fat: 12.2, fiber: 0,
      micros: { vitA: 24, vitC: 0, vitD: 0.2, vitB12: 0.9, folate: 11, iron: 1.8, calcium: 17, potassium: 365, magnesium: 36, zinc: 3.1, sodium: 128 }
    },
    {
      id: 'pork-tenderloin', name: 'Roasted Pork Tenderloin', serving: '140g (5 oz)', category: 'Protein',
      tags: ['high-protein', 'lean', 'ingredient'], calories: 205, protein: 36.6, carbs: 0, fat: 5.2, fiber: 0,
      micros: { vitA: 3, vitC: 0, vitD: 0.6, vitB12: 0.8, folate: 0, iron: 1.5, calcium: 8, potassium: 545, magnesium: 39, zinc: 2.8, sodium: 78 }
    },
    {
      id: 'cod-fillet', name: 'Baked Pacific Cod Fillet', serving: '150g (5.3 oz)', category: 'Protein',
      tags: ['high-protein', 'lean', 'ingredient'], calories: 126, protein: 27.6, carbs: 0, fat: 1.0, fiber: 0,
      micros: { vitA: 18, vitC: 1.5, vitD: 1.4, vitB12: 1.5, folate: 12, iron: 0.6, calcium: 24, potassium: 485, magnesium: 48, zinc: 0.7, sodium: 115 }
    },
    {
      id: 'canned-sardines', name: 'Sardines in Olive Oil (Drained)', serving: '1 can (92g)', category: 'Protein',
      tags: ['high-protein', 'omega-3', 'keto'], calories: 191, protein: 22.6, carbs: 0, fat: 10.5, fiber: 0,
      micros: { vitA: 30, vitC: 0, vitD: 4.4, vitB12: 8.2, folate: 9, iron: 2.7, calcium: 351, potassium: 365, magnesium: 36, zinc: 1.2, sodium: 282 }
    },
    {
      id: 'deli-turkey', name: 'Oven-Roasted Deli Turkey Breast', serving: '4 slices (112g)', category: 'Protein',
      tags: ['high-protein', 'lean', 'campus'], calories: 120, protein: 22.0, carbs: 2.0, fat: 2.0, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0.6, folate: 5, iron: 0.8, calcium: 18, potassium: 285, magnesium: 24, zinc: 1.6, sodium: 840 }
    },
    {
      id: 'tempeh', name: 'Organic Soy Tempeh', serving: '115g (4 oz)', category: 'Protein',
      tags: ['vegan', 'high-protein', 'ingredient'], calories: 222, protein: 23.3, carbs: 8.8, fat: 12.4, fiber: 4.5,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0.1, folate: 28, iron: 3.1, calcium: 128, potassium: 474, magnesium: 93, zinc: 1.3, sodium: 10 }
    },
    {
      id: 'seitan', name: 'Vital Wheat Gluten Seitan', serving: '115g (4 oz)', category: 'Protein',
      tags: ['vegan', 'high-protein', 'ingredient'], calories: 160, protein: 28.0, carbs: 6.0, fat: 2.0, fiber: 1.0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 8, iron: 2.5, calcium: 24, potassium: 110, magnesium: 22, zinc: 1.2, sodium: 380 }
    },
    {
      id: 'chickpeas', name: 'Cooked Chickpeas (Garbanzo Beans)', serving: '1 cup (164g)', category: 'Protein',
      tags: ['vegan', 'high-fiber', 'ingredient'], calories: 269, protein: 14.5, carbs: 45.0, fat: 4.2, fiber: 12.5,
      micros: { vitA: 2, vitC: 2.1, vitD: 0, vitB12: 0, folate: 282, iron: 4.7, calcium: 80, potassium: 477, magnesium: 79, zinc: 2.5, sodium: 11 }
    },
    {
      id: 'kidney-beans', name: 'Cooked Red Kidney Beans', serving: '1 cup (177g)', category: 'Protein',
      tags: ['vegan', 'high-fiber', 'ingredient'], calories: 225, protein: 15.3, carbs: 40.4, fat: 0.9, fiber: 11.3,
      micros: { vitA: 0, vitC: 2.1, vitD: 0, vitB12: 0, folate: 230, iron: 3.9, calcium: 62, potassium: 717, magnesium: 74, zinc: 1.8, sodium: 4 }
    },
    {
      id: 'feta-cheese', name: 'Crumbled Feta Cheese', serving: '1/4 cup (38g)', category: 'Healthy Fats',
      tags: ['keto', 'ingredient'], calories: 100, protein: 5.4, carbs: 1.5, fat: 8.1, fiber: 0,
      micros: { vitA: 48, vitC: 0, vitD: 0.1, vitB12: 0.6, folate: 12, iron: 0.2, calcium: 187, potassium: 24, magnesium: 7, zinc: 1.1, sodium: 348 }
    },
    {
      id: 'mozzarella-skim', name: 'Part-Skim Mozzarella Cheese', serving: '1 oz (28g)', category: 'Healthy Fats',
      tags: ['high-protein', 'keto', 'ingredient'], calories: 72, protein: 6.9, carbs: 0.8, fat: 4.5, fiber: 0,
      micros: { vitA: 39, vitC: 0, vitD: 0.1, vitB12: 0.2, folate: 2, iron: 0.1, calcium: 207, potassium: 24, magnesium: 7, zinc: 0.8, sodium: 175 }
    },
    {
      id: 'parmesan-cheese', name: 'Grated Parmesan Cheese', serving: '2 tbsp (10g)', category: 'Ingredients & Sauces',
      tags: ['keto', 'ingredient'], calories: 43, protein: 3.8, carbs: 0.4, fat: 2.9, fiber: 0,
      micros: { vitA: 26, vitC: 0, vitD: 0.1, vitB12: 0.1, folate: 1, iron: 0.1, calcium: 118, potassium: 12, magnesium: 4, zinc: 0.3, sodium: 153 }
    },
    {
      id: 'kefir-plain', name: 'Plain Low-Fat Kefir', serving: '1 cup (243g)', category: 'Dairy & Drinks',
      tags: ['breakfast', 'high-protein'], calories: 110, protein: 9.2, carbs: 12.0, fat: 2.5, fiber: 0,
      micros: { vitA: 145, vitC: 0, vitD: 2.5, vitB12: 0.7, folate: 12, iron: 0.1, calcium: 316, potassium: 398, magnesium: 29, zinc: 1.1, sodium: 97 }
    },

    // Additional Grains, Breads & Starches
    {
      id: 'basmati-rice', name: 'Cooked Basmati Rice', serving: '1 cup (163g)', category: 'Grains & Carbs',
      tags: ['vegan', 'ingredient'], calories: 210, protein: 4.4, carbs: 45.6, fat: 0.5, fiber: 0.7,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 8, iron: 1.9, calcium: 14, potassium: 54, magnesium: 20, zinc: 0.8, sodium: 2 }
    },
    {
      id: 'couscous', name: 'Cooked Couscous', serving: '1 cup (157g)', category: 'Grains & Carbs',
      tags: ['vegan', 'ingredient'], calories: 176, protein: 6.0, carbs: 36.5, fat: 0.3, fiber: 2.2,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 24, iron: 0.6, calcium: 13, potassium: 91, magnesium: 13, zinc: 0.4, sodium: 8 }
    },
    {
      id: 'farro', name: 'Cooked Farro', serving: '1 cup (190g)', category: 'Grains & Carbs',
      tags: ['vegan', 'high-fiber', 'ingredient'], calories: 220, protein: 8.0, carbs: 44.0, fat: 1.5, fiber: 6.0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 22, iron: 2.4, calcium: 18, potassium: 195, magnesium: 65, zinc: 2.1, sodium: 5 }
    },
    {
      id: 'rice-cakes', name: 'Plain Brown Rice Cakes (2)', serving: '2 cakes (18g)', category: 'Grains & Carbs',
      tags: ['vegan', 'snack', 'post-workout'], calories: 70, protein: 1.4, carbs: 14.6, fat: 0.6, fiber: 0.8,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 4, iron: 0.3, calcium: 2, potassium: 52, magnesium: 24, zinc: 0.5, sodium: 58 }
    },
    {
      id: 'granola', name: 'Oat & Honey Granola', serving: '1/2 cup (55g)', category: 'Grains & Carbs',
      tags: ['breakfast', 'snack'], calories: 250, protein: 5.5, carbs: 36.0, fat: 9.5, fiber: 4.0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 16, iron: 1.8, calcium: 28, potassium: 190, magnesium: 62, zinc: 1.4, sodium: 95 }
    },
    {
      id: 'russet-potato', name: 'Baked Russet Potato (with Skin)', serving: '1 medium (173g)', category: 'Grains & Carbs',
      tags: ['vegan', 'post-workout', 'ingredient'], calories: 168, protein: 4.5, carbs: 37.1, fat: 0.2, fiber: 3.8,
      micros: { vitA: 2, vitC: 16.6, vitD: 0, vitB12: 0, folate: 48, iron: 1.9, calcium: 26, potassium: 952, magnesium: 48, zinc: 0.6, sodium: 17 }
    },
    {
      id: 'butternut-squash', name: 'Roasted Butternut Squash', serving: '1 cup cubes (205g)', category: 'Grains & Carbs',
      tags: ['vegan', 'micro-rich', 'ingredient'], calories: 82, protein: 1.8, carbs: 21.5, fat: 0.2, fiber: 6.6,
      micros: { vitA: 1144, vitC: 31.0, vitD: 0, vitB12: 0, folate: 39, iron: 1.2, calcium: 84, potassium: 582, magnesium: 59, zinc: 0.3, sodium: 8 }
    },
    {
      id: 'corn-kernels', name: 'Sweet Yellow Corn Kernels', serving: '1 cup (164g)', category: 'Grains & Carbs',
      tags: ['vegan', 'ingredient'], calories: 143, protein: 5.4, carbs: 31.2, fat: 2.1, fiber: 3.9,
      micros: { vitA: 19, vitC: 10.2, vitD: 0, vitB12: 0, folate: 42, iron: 0.7, calcium: 4, potassium: 368, magnesium: 46, zinc: 1.0, sodium: 25 }
    },
    {
      id: 'flour-tortilla', name: 'Large Whole-Wheat Tortilla Wrap', serving: '1 tortilla (62g)', category: 'Grains & Carbs',
      tags: ['vegan', 'ingredient'], calories: 175, protein: 5.5, carbs: 30.0, fat: 4.0, fiber: 4.0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 28, iron: 1.8, calcium: 45, potassium: 120, magnesium: 34, zinc: 0.8, sodium: 330 }
    },
    {
      id: 'english-muffin', name: 'Whole-Wheat English Muffin', serving: '1 muffin (66g)', category: 'Grains & Carbs',
      tags: ['breakfast', 'vegan'], calories: 134, protein: 5.8, carbs: 26.7, fat: 1.4, fiber: 4.4,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 36, iron: 1.6, calcium: 175, potassium: 139, magnesium: 47, zinc: 1.1, sodium: 254 }
    },

    // Additional Fruits, Vegetables & Aromatics (Specific Ingredients)
    {
      id: 'roma-tomatoes', name: 'Fresh Roma Tomatoes', serving: '2 medium (124g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient', 'micro-rich'], calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2, fiber: 1.5,
      micros: { vitA: 52, vitC: 17.0, vitD: 0, vitB12: 0, folate: 19, iron: 0.3, calcium: 12, potassium: 294, magnesium: 14, zinc: 0.2, sodium: 6 }
    },
    {
      id: 'cucumber', name: 'Sliced Cucumber', serving: '1 cup (119g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient', 'keto'], calories: 18, protein: 0.8, carbs: 4.3, fat: 0.1, fiber: 0.6,
      micros: { vitA: 6, vitC: 3.3, vitD: 0, vitB12: 0, folate: 8, iron: 0.3, calcium: 19, potassium: 175, magnesium: 15, zinc: 0.2, sodium: 2 }
    },
    {
      id: 'zucchini', name: 'Zucchini (Sliced)', serving: '1 medium (196g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient', 'keto'], calories: 33, protein: 2.4, carbs: 6.1, fat: 0.6, fiber: 2.0,
      micros: { vitA: 20, vitC: 35.1, vitD: 0, vitB12: 0, folate: 47, iron: 0.7, calcium: 31, potassium: 512, magnesium: 35, zinc: 0.6, sodium: 16 }
    },
    {
      id: 'cremini-mushrooms', name: 'Cremini Mushrooms', serving: '1.5 cups sliced (108g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient', 'keto'], calories: 24, protein: 2.7, carbs: 4.6, fat: 0.1, fiber: 0.7,
      micros: { vitA: 0, vitC: 0, vitD: 0.3, vitB12: 0, folate: 27, iron: 0.4, calcium: 19, potassium: 484, magnesium: 10, zinc: 1.2, sodium: 6 }
    },
    {
      id: 'asparagus', name: 'Roasted Asparagus Spears', serving: '8 spears (120g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient', 'micro-rich'], calories: 24, protein: 2.6, carbs: 4.7, fat: 0.2, fiber: 2.5,
      micros: { vitA: 46, vitC: 6.7, vitD: 0, vitB12: 0, folate: 62, iron: 2.6, calcium: 29, potassium: 242, magnesium: 17, zinc: 0.6, sodium: 2 }
    },
    {
      id: 'green-beans', name: 'Steamed Green Beans', serving: '1.5 cups (165g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient'], calories: 51, protein: 3.0, carbs: 11.6, fat: 0.4, fiber: 5.0,
      micros: { vitA: 58, vitC: 20.1, vitD: 0, vitB12: 0, folate: 54, iron: 1.7, calcium: 61, potassium: 348, magnesium: 41, zinc: 0.4, sodium: 10 }
    },
    {
      id: 'cauliflower', name: 'Riced or Roasted Cauliflower', serving: '1.5 cups (160g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient', 'keto'], calories: 40, protein: 3.1, carbs: 8.0, fat: 0.4, fiber: 3.2,
      micros: { vitA: 0, vitC: 77.1, vitD: 0, vitB12: 0, folate: 91, iron: 0.7, calcium: 35, potassium: 478, magnesium: 24, zinc: 0.4, sodium: 48 }
    },
    {
      id: 'brussels-sprouts', name: 'Roasted Brussels Sprouts', serving: '1.5 cups (132g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient', 'micro-rich'], calories: 57, protein: 4.5, carbs: 11.8, fat: 0.4, fiber: 5.0,
      micros: { vitA: 50, vitC: 112.0, vitD: 0, vitB12: 0, folate: 81, iron: 1.8, calcium: 55, potassium: 513, magnesium: 30, zinc: 0.6, sodium: 33 }
    },
    {
      id: 'romaine-lettuce', name: 'Chopped Romaine Lettuce', serving: '2 cups (94g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient', 'keto'], calories: 16, protein: 1.2, carbs: 3.1, fat: 0.3, fiber: 2.0,
      micros: { vitA: 409, vitC: 3.8, vitD: 0, vitB12: 0, folate: 128, iron: 0.9, calcium: 31, potassium: 232, magnesium: 13, zinc: 0.2, sodium: 8 }
    },
    {
      id: 'yellow-onion', name: 'Diced Yellow Onion', serving: '1 medium (110g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'ingredient'], calories: 44, protein: 1.2, carbs: 10.3, fat: 0.1, fiber: 1.9,
      micros: { vitA: 0, vitC: 8.1, vitD: 0, vitB12: 0, folate: 21, iron: 0.2, calcium: 25, potassium: 161, magnesium: 11, zinc: 0.2, sodium: 4 }
    },
    {
      id: 'garlic-cloves', name: 'Fresh Garlic Cloves', serving: '3 cloves (9g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 13, protein: 0.6, carbs: 3.0, fat: 0, fiber: 0.2,
      micros: { vitA: 0, vitC: 2.8, vitD: 0, vitB12: 0, folate: 0, iron: 0.2, calcium: 16, potassium: 36, magnesium: 2, zinc: 0.1, sodium: 2 }
    },
    {
      id: 'mango', name: 'Diced Fresh Mango', serving: '1 cup (165g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'snack', 'micro-rich'], calories: 99, protein: 1.4, carbs: 24.7, fat: 0.6, fiber: 2.6,
      micros: { vitA: 89, vitC: 60.1, vitD: 0, vitB12: 0, folate: 71, iron: 0.3, calcium: 18, potassium: 277, magnesium: 17, zinc: 0.1, sodium: 2 }
    },
    {
      id: 'pineapple', name: 'Fresh Pineapple Chunks', serving: '1 cup (165g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'snack', 'micro-rich'], calories: 83, protein: 0.9, carbs: 21.6, fat: 0.2, fiber: 2.3,
      micros: { vitA: 5, vitC: 78.9, vitD: 0, vitB12: 0, folate: 30, iron: 0.5, calcium: 21, potassium: 180, magnesium: 20, zinc: 0.2, sodium: 2 }
    },
    {
      id: 'raspberries', name: 'Fresh Raspberries', serving: '1 cup (123g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'high-fiber', 'snack'], calories: 64, protein: 1.5, carbs: 14.7, fat: 0.8, fiber: 8.0,
      micros: { vitA: 2, vitC: 32.2, vitD: 0, vitB12: 0, folate: 26, iron: 0.8, calcium: 31, potassium: 186, magnesium: 27, zinc: 0.5, sodium: 1 }
    },
    {
      id: 'kiwi', name: 'Green Kiwi (2 Medium)', serving: '2 kiwis (138g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'micro-rich', 'snack'], calories: 84, protein: 1.6, carbs: 20.2, fat: 0.7, fiber: 4.1,
      micros: { vitA: 6, vitC: 128.0, vitD: 0, vitB12: 0, folate: 35, iron: 0.4, calcium: 47, potassium: 430, magnesium: 23, zinc: 0.2, sodium: 4 }
    },
    {
      id: 'medjool-dates', name: 'Pitted Medjool Dates (2)', serving: '2 dates (48g)', category: 'Fruits & Veggies',
      tags: ['vegan', 'post-workout', 'ingredient'], calories: 133, protein: 0.9, carbs: 36.0, fat: 0.1, fiber: 3.2,
      micros: { vitA: 3, vitC: 0, vitD: 0, vitB12: 0, folate: 7, iron: 0.4, calcium: 31, potassium: 334, magnesium: 26, zinc: 0.2, sodium: 0 }
    },

    // Additional Nuts, Seeds & Nut Butters
    {
      id: 'walnuts', name: 'Raw Walnut Halves', serving: '1 oz (28g)', category: 'Healthy Fats',
      tags: ['vegan', 'keto', 'omega-3', 'ingredient'], calories: 185, protein: 4.3, carbs: 3.9, fat: 18.5, fiber: 1.9,
      micros: { vitA: 0, vitC: 0.4, vitD: 0, vitB12: 0, folate: 28, iron: 0.8, calcium: 28, potassium: 125, magnesium: 45, zinc: 0.9, sodium: 1 }
    },
    {
      id: 'cashews', name: 'Roasted Cashews', serving: '1 oz (28g)', category: 'Healthy Fats',
      tags: ['vegan', 'snack', 'ingredient'], calories: 163, protein: 4.3, carbs: 9.3, fat: 13.1, fiber: 0.9,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 19, iron: 1.7, calcium: 13, potassium: 160, magnesium: 74, zinc: 1.6, sodium: 4 }
    },
    {
      id: 'almond-butter', name: 'Creamy Almond Butter', serving: '2 tbsp (32g)', category: 'Healthy Fats',
      tags: ['vegan', 'keto', 'ingredient'], calories: 196, protein: 6.7, carbs: 6.0, fat: 17.8, fiber: 3.3,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 17, iron: 1.1, calcium: 111, potassium: 240, magnesium: 89, zinc: 1.1, sodium: 2 }
    },
    {
      id: 'tahini', name: 'Sesame Tahini Paste', serving: '2 tbsp (30g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'keto', 'ingredient'], calories: 178, protein: 5.1, carbs: 6.4, fat: 16.1, fiber: 2.8,
      micros: { vitA: 1, vitC: 0, vitD: 0, vitB12: 0, folate: 29, iron: 2.7, calcium: 128, potassium: 124, magnesium: 29, zinc: 1.4, sodium: 35 }
    },
    {
      id: 'hemp-hearts', name: 'Shelled Hemp Hearts', serving: '3 tbsp (30g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'high-protein', 'omega-3', 'ingredient'], calories: 166, protein: 9.5, carbs: 2.6, fat: 14.6, fiber: 1.2,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 33, iron: 2.4, calcium: 21, potassium: 360, magnesium: 210, zinc: 3.0, sodium: 2 }
    },
    {
      id: 'ground-flaxseed', name: 'Ground Flaxseed', serving: '2 tbsp (14g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'high-fiber', 'omega-3', 'ingredient'], calories: 75, protein: 2.6, carbs: 4.1, fat: 5.9, fiber: 3.8,
      micros: { vitA: 0, vitC: 0.1, vitD: 0, vitB12: 0, folate: 12, iron: 0.8, calcium: 36, potassium: 114, magnesium: 55, zinc: 0.6, sodium: 4 }
    },

    // Specific Cooking Ingredients, Oils, Sauces & Condiments
    {
      id: 'unsalted-butter', name: 'Unsalted Butter', serving: '1 tbsp (14g)', category: 'Ingredients & Sauces',
      tags: ['keto', 'ingredient'], calories: 102, protein: 0.1, carbs: 0, fat: 11.5, fiber: 0,
      micros: { vitA: 97, vitC: 0, vitD: 0, vitB12: 0, folate: 0, iron: 0, calcium: 3, potassium: 3, magnesium: 0, zinc: 0, sodium: 2 }
    },
    {
      id: 'avocado-oil', name: 'Avocado Oil', serving: '1 tbsp (14g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'keto', 'ingredient'], calories: 124, protein: 0, carbs: 0, fat: 14.0, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0, iron: 0, calcium: 0, potassium: 0, magnesium: 0, zinc: 0, sodium: 0 }
    },
    {
      id: 'coconut-oil', name: 'Virgin Coconut Oil', serving: '1 tbsp (14g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'keto', 'ingredient'], calories: 121, protein: 0, carbs: 0, fat: 13.5, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0, iron: 0, calcium: 0, potassium: 0, magnesium: 0, zinc: 0, sodium: 0 }
    },
    {
      id: 'sesame-oil', name: 'Toasted Sesame Oil', serving: '1 tsp (4.5g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'keto', 'ingredient'], calories: 40, protein: 0, carbs: 0, fat: 4.5, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0, iron: 0, calcium: 0, potassium: 0, magnesium: 0, zinc: 0, sodium: 0 }
    },
    {
      id: 'honey', name: 'Raw Honey', serving: '1 tbsp (21g)', category: 'Ingredients & Sauces',
      tags: ['ingredient', 'post-workout'], calories: 64, protein: 0.1, carbs: 17.3, fat: 0, fiber: 0,
      micros: { vitA: 0, vitC: 0.1, vitD: 0, vitB12: 0, folate: 0, iron: 0.1, calcium: 1, potassium: 11, magnesium: 0, zinc: 0, sodium: 1 }
    },
    {
      id: 'maple-syrup', name: 'Pure Maple Syrup', serving: '1 tbsp (20g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 52, protein: 0, carbs: 13.4, fat: 0, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0, iron: 0, calcium: 20, potassium: 42, magnesium: 4, zinc: 0.3, sodium: 2 }
    },
    {
      id: 'soy-sauce', name: 'Low-Sodium Soy Sauce', serving: '1 tbsp (15ml)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 9, protein: 1.3, carbs: 0.8, fat: 0, fiber: 0.1,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 2, iron: 0.2, calcium: 3, potassium: 54, magnesium: 8, zinc: 0.1, sodium: 530 }
    },
    {
      id: 'balsamic-vinegar', name: 'Balsamic Vinegar', serving: '1 tbsp (16g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 14, protein: 0.1, carbs: 2.7, fat: 0, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0, iron: 0.1, calcium: 4, potassium: 18, magnesium: 2, zinc: 0, sodium: 4 }
    },
    {
      id: 'dijon-mustard', name: 'Dijon Mustard', serving: '1 tbsp (15g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'keto', 'ingredient'], calories: 15, protein: 0.6, carbs: 1.0, fat: 0.7, fiber: 0.5,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 1, iron: 0.2, calcium: 8, potassium: 21, magnesium: 6, zinc: 0.1, sodium: 360 }
    },
    {
      id: 'salsa', name: 'Fresh Chunky Salsa', serving: '1/4 cup (65g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 18, protein: 0.9, carbs: 4.1, fat: 0.1, fiber: 1.1,
      micros: { vitA: 18, vitC: 6.5, vitD: 0, vitB12: 0, folate: 6, iron: 0.3, calcium: 11, potassium: 175, magnesium: 9, zinc: 0.1, sodium: 280 }
    },
    {
      id: 'marinara-sauce', name: 'Tomato Marinara Pasta Sauce', serving: '1/2 cup (125g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 65, protein: 1.8, carbs: 9.8, fat: 2.0, fiber: 2.2,
      micros: { vitA: 48, vitC: 11.0, vitD: 0, vitB12: 0, folate: 16, iron: 0.9, calcium: 24, potassium: 420, magnesium: 22, zinc: 0.3, sodium: 410 }
    },
    {
      id: 'basil-pesto', name: 'Basil Pesto Sauce', serving: '2 tbsp (32g)', category: 'Ingredients & Sauces',
      tags: ['keto', 'ingredient'], calories: 148, protein: 2.8, carbs: 1.8, fat: 14.5, fiber: 0.8,
      micros: { vitA: 45, vitC: 1.2, vitD: 0, vitB12: 0.1, folate: 8, iron: 0.5, calcium: 62, potassium: 48, magnesium: 14, zinc: 0.4, sodium: 240 }
    },
    {
      id: 'tzatziki', name: 'Greek Yogurt Tzatziki Dip', serving: '1/4 cup (60g)', category: 'Ingredients & Sauces',
      tags: ['ingredient', 'snack'], calories: 58, protein: 3.4, carbs: 3.0, fat: 3.6, fiber: 0.2,
      micros: { vitA: 24, vitC: 1.4, vitD: 0, vitB12: 0.3, folate: 6, iron: 0.1, calcium: 68, potassium: 95, magnesium: 8, zinc: 0.3, sodium: 185 }
    },
    {
      id: 'mayonnaise', name: 'Classic Mayonnaise', serving: '1 tbsp (14g)', category: 'Ingredients & Sauces',
      tags: ['keto', 'ingredient'], calories: 94, protein: 0.1, carbs: 0.1, fat: 10.3, fiber: 0,
      micros: { vitA: 3, vitC: 0, vitD: 0, vitB12: 0, folate: 1, iron: 0, calcium: 1, potassium: 3, magnesium: 0, zinc: 0, sodium: 88 }
    },
    {
      id: 'nutritional-yeast', name: 'Fortified Nutritional Yeast', serving: '2 tbsp (16g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'high-protein', 'micro-rich', 'ingredient'], calories: 60, protein: 8.0, carbs: 5.0, fat: 0.5, fiber: 3.0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 17.6, folate: 320, iron: 0.8, calcium: 10, potassium: 320, magnesium: 18, zinc: 3.2, sodium: 25 }
    },
    {
      id: 'cocoa-powder', name: 'Unsweetened Cocoa Powder', serving: '2 tbsp (11g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 25, protein: 2.1, carbs: 6.2, fat: 1.5, fiber: 3.6,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 3, iron: 1.5, calcium: 14, potassium: 164, magnesium: 54, zinc: 0.7, sodium: 2 }
    },
    {
      id: 'canned-pumpkin', name: '100% Pure Pumpkin Puree', serving: '1/2 cup (122g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'micro-rich', 'ingredient'], calories: 42, protein: 1.3, carbs: 9.9, fat: 0.3, fiber: 3.6,
      micros: { vitA: 953, vitC: 5.1, vitD: 0, vitB12: 0, folate: 15, iron: 1.7, calcium: 32, potassium: 252, magnesium: 28, zinc: 0.3, sodium: 6 }
    },
    {
      id: 'chicken-broth', name: 'Low-Sodium Chicken Bone Broth', serving: '1 cup (240ml)', category: 'Ingredients & Sauces',
      tags: ['high-protein', 'keto', 'ingredient'], calories: 45, protein: 9.0, carbs: 1.0, fat: 0.5, fiber: 0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0.2, folate: 2, iron: 0.2, calcium: 15, potassium: 210, magnesium: 8, zinc: 0.3, sodium: 320 }
    },
    {
      id: 'almond-flour', name: 'Blanched Almond Flour', serving: '1/4 cup (28g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'keto', 'ingredient'], calories: 160, protein: 6.0, carbs: 6.0, fat: 14.0, fiber: 3.0,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 14, iron: 1.1, calcium: 60, potassium: 190, magnesium: 76, zinc: 0.8, sodium: 0 }
    },
    {
      id: 'whole-wheat-flour', name: 'Whole-Wheat Baking Flour', serving: '1/2 cup (60g)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 204, protein: 7.9, carbs: 43.2, fat: 1.5, fiber: 6.4,
      micros: { vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 26, iron: 2.2, calcium: 20, potassium: 218, magnesium: 82, zinc: 1.6, sodium: 1 }
    },
    {
      id: 'lemon-juice', name: 'Fresh Squeezed Lemon Juice', serving: '2 tbsp (30ml)', category: 'Ingredients & Sauces',
      tags: ['vegan', 'ingredient'], calories: 7, protein: 0.1, carbs: 2.1, fat: 0.1, fiber: 0.1,
      micros: { vitA: 0, vitC: 11.6, vitD: 0, vitB12: 0, folate: 6, iron: 0, calcium: 2, potassium: 31, magnesium: 2, zinc: 0, sodium: 0 }
    },

    // Additional Drinks & Campus Meals
    {
      id: 'almond-milk-unsweet', name: 'Unsweetened Almond Milk', serving: '1 cup (240ml)', category: 'Dairy & Drinks',
      tags: ['vegan', 'keto', 'breakfast'], calories: 30, protein: 1.0, carbs: 1.0, fat: 2.5, fiber: 0.5,
      micros: { vitA: 150, vitC: 0, vitD: 2.5, vitB12: 0, folate: 0, iron: 0.4, calcium: 450, potassium: 160, magnesium: 16, zinc: 0.2, sodium: 170 }
    },
    {
      id: 'skim-milk', name: 'Fat-Free Skim Milk', serving: '1 cup (245g)', category: 'Dairy & Drinks',
      tags: ['high-protein', 'breakfast'], calories: 83, protein: 8.3, carbs: 12.2, fat: 0.2, fiber: 0,
      micros: { vitA: 149, vitC: 0, vitD: 2.9, vitB12: 1.2, folate: 12, iron: 0.1, calcium: 299, potassium: 382, magnesium: 27, zinc: 1.0, sodium: 103 }
    },
    {
      id: 'coconut-water', name: 'Pure Coconut Water', serving: '11.2 oz carton (330ml)', category: 'Dairy & Drinks',
      tags: ['vegan', 'post-workout'], calories: 60, protein: 0.5, carbs: 15.0, fat: 0, fiber: 0,
      micros: { vitA: 0, vitC: 8.0, vitD: 0, vitB12: 0, folate: 10, iron: 0.3, calcium: 58, potassium: 670, magnesium: 32, zinc: 0.2, sodium: 75 }
    },
    {
      id: 'orange-juice', name: '100% Calcium-Fortified Orange Juice', serving: '1 cup (248g)', category: 'Dairy & Drinks',
      tags: ['vegan', 'breakfast', 'micro-rich'], calories: 112, protein: 1.7, carbs: 25.8, fat: 0.5, fiber: 0.5,
      micros: { vitA: 25, vitC: 124.0, vitD: 2.5, vitB12: 0, folate: 74, iron: 0.5, calcium: 349, potassium: 496, magnesium: 27, zinc: 0.1, sodium: 2 }
    },
    {
      id: 'pbj-sandwich', name: 'Classic PB&J on Whole Wheat', serving: '1 sandwich (130g)', category: 'Meals & Bowls',
      tags: ['vegan', 'campus', 'snack'], calories: 385, protein: 14.5, carbs: 49.0, fat: 16.5, fiber: 6.5,
      micros: { vitA: 0, vitC: 2, vitD: 0, vitB12: 0, folate: 58, iron: 2.2, calcium: 82, potassium: 360, magnesium: 95, zinc: 1.9, sodium: 320 }
    },
    {
      id: 'sushi-spicy-tuna', name: 'Spicy Tuna Roll (8 Pieces)', serving: '1 roll (220g)', category: 'Meals & Bowls',
      tags: ['high-protein', 'campus'], calories: 340, protein: 24.0, carbs: 42.0, fat: 8.5, fiber: 3.0,
      micros: { vitA: 42, vitC: 2, vitD: 1.8, vitB12: 2.2, folate: 18, iron: 1.6, calcium: 24, potassium: 340, magnesium: 46, zinc: 0.9, sodium: 680 }
    },
    {
      id: 'veggie-burrito-bowl', name: 'Black Bean & Tofu Burrito Bowl', serving: '1 bowl (470g)', category: 'Meals & Bowls',
      tags: ['vegan', 'high-fiber', 'campus'], calories: 540, protein: 28.0, carbs: 74.0, fat: 15.0, fiber: 17.0,
      micros: { vitA: 115, vitC: 28, vitD: 0, vitB12: 0, folate: 285, iron: 6.4, calcium: 380, potassium: 960, magnesium: 185, zinc: 3.1, sodium: 820 }
    }
  ];

  global.PulseFuelData = {
    NUTRIENT_META,
    DIET_PRESETS,
    MEAL_TYPES,
    BUILTIN_FOODS
  };
})(window);

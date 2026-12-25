import { FoodCategoryGroup, FoodNutritionEntry, NutrientValues } from '../types/nutrition';
import { formatFoodLabel } from './food101Classes';

/**
 * Local nutrition dataset for all 101 Food-101 classes (per 100g edible portion).
 * Reference basis: USDA FoodData Central (SR Legacy & FNDDS standard composite dishes).
 * Note: Restaurant and homemade dishes vary substantially in oil, sauce, and moisture content.
 */
type CompactNutritionRow = [
  id: string,
  category: FoodCategoryGroup,
  defaultPortionGrams: number,
  per100g: [calories: number, protein: number, carbs: number, fat: number, fibre: number, sugar: number],
  sourceNote: string
];

const RAW_NUTRITION_ROWS: CompactNutritionRow[] = [
  ['apple_pie', 'Dessert & Pastry', 125, [237, 1.9, 34.0, 11.0, 1.6, 15.8], 'USDA FDC: Pie, apple, commercially prepared'],
  ['baby_back_ribs', 'Main Course', 220, [292, 21.5, 9.8, 18.6, 0.4, 7.6], 'USDA FDC: Pork spareribs, cooked, with BBQ sauce'],
  ['baklava', 'Dessert & Pastry', 75, [428, 6.7, 37.6, 29.0, 2.5, 22.1], 'USDA FDC: Pastry, baklava, phyllo & nuts with honey'],
  ['beef_carpaccio', 'Appetizer & Side', 110, [162, 20.8, 1.2, 8.1, 0.2, 0.4], 'USDA FDC: Lean raw beef tenderloin with olive oil'],
  ['beef_tartare', 'Appetizer & Side', 130, [185, 19.6, 1.8, 10.9, 0.3, 0.6], 'USDA FDC: Lean minced beef with egg yolk & capers'],
  ['beet_salad', 'Salad & Bowl', 180, [86, 2.8, 10.4, 3.9, 2.6, 7.1], 'USDA FDC: Roasted beets with greens & vinaigrette'],
  ['beignets', 'Dessert & Pastry', 90, [368, 6.4, 46.2, 17.5, 1.5, 13.4], 'USDA FDC: Fried yeast dough pastry with powdered sugar'],
  ['bibimbap', 'Salad & Bowl', 380, [132, 6.2, 18.8, 3.5, 1.9, 2.4], 'USDA FNDDS: Korean mixed rice bowl with vegetables, egg & beef'],
  ['bread_pudding', 'Dessert & Pastry', 150, [212, 5.3, 30.8, 7.5, 1.1, 17.2], 'USDA FDC: Bread pudding made with egg & milk'],
  ['breakfast_burrito', 'Sandwich & Burger', 230, [215, 10.2, 20.6, 10.1, 2.1, 1.8], 'USDA FNDDS: Flour tortilla with egg, cheese & potato/sausage'],
  ['bruschetta', 'Appetizer & Side', 110, [188, 4.9, 23.4, 8.2, 1.9, 3.2], 'USDA FDC: Toasted baguette with tomato, basil & olive oil'],
  ['caesar_salad', 'Salad & Bowl', 210, [164, 5.4, 7.2, 12.8, 1.5, 1.6], 'USDA FDC: Romaine, parmesan, croutons & Caesar dressing'],
  ['cannoli', 'Dessert & Pastry', 85, [312, 6.8, 31.4, 17.8, 0.9, 19.5], 'USDA FNDDS: Fried pastry shell filled with sweetened ricotta'],
  ['caprese_salad', 'Salad & Bowl', 175, [152, 8.4, 3.2, 11.7, 0.8, 2.1], 'USDA FDC: Fresh mozzarella, tomato, basil & olive oil'],
  ['carrot_cake', 'Dessert & Pastry', 120, [389, 4.1, 49.2, 19.8, 1.7, 32.5], 'USDA FDC: Carrot cake with cream cheese icing'],
  ['ceviche', 'Seafood', 160, [94, 15.6, 5.1, 1.2, 0.8, 1.7], 'USDA FNDDS: Citrus-cured white fish with onion & cilantro'],
  ['cheesecake', 'Dessert & Pastry', 125, [321, 5.5, 25.5, 22.5, 0.4, 21.8], 'USDA FDC: Cheesecake commercially prepared'],
  ['cheese_plate', 'Appetizer & Side', 120, [368, 22.4, 3.2, 29.5, 0.2, 1.4], 'USDA FDC: Assorted aged & semi-soft cheeses'],
  ['chicken_curry', 'Main Course', 260, [148, 12.6, 6.8, 7.9, 1.4, 2.3], 'USDA FNDDS: Chicken curry with spiced tomato/cream gravy'],
  ['chicken_quesadilla', 'Sandwich & Burger', 200, [264, 14.8, 21.3, 13.2, 1.6, 1.5], 'USDA FNDDS: Flour tortilla filled with chicken & cheese'],
  ['chicken_wings', 'Appetizer & Side', 180, [290, 21.2, 3.8, 21.0, 0.2, 1.4], 'USDA FDC: Chicken wings, fried/glazed'],
  ['chocolate_cake', 'Dessert & Pastry', 120, [371, 4.9, 53.4, 15.8, 2.6, 36.2], 'USDA FDC: Chocolate cake with chocolate frosting'],
  ['chocolate_mousse', 'Dessert & Pastry', 110, [225, 4.2, 21.8, 13.8, 1.4, 17.6], 'USDA FDC: Chocolate mousse prepared with cream'],
  ['churros', 'Dessert & Pastry', 95, [395, 4.6, 47.5, 20.9, 1.7, 16.8], 'USDA FNDDS: Fried dough pastry coated in cinnamon sugar'],
  ['clam_chowder', 'Soup', 250, [108, 4.8, 10.6, 5.2, 0.9, 1.8], 'USDA FDC: New England clam chowder, prepared with milk'],
  ['club_sandwich', 'Sandwich & Burger', 240, [234, 13.6, 20.8, 10.7, 1.7, 2.9], 'USDA FDC: Poultry, bacon, lettuce, tomato & mayo on toast'],
  ['crab_cakes', 'Seafood', 140, [218, 14.9, 11.4, 12.4, 0.6, 1.3], 'USDA FDC: Crab cake, pan-fried'],
  ['creme_brulee', 'Dessert & Pastry', 120, [298, 4.5, 22.8, 21.0, 0.0, 21.2], 'USDA FNDDS: Baked custard dessert with caramelized sugar'],
  ['croque_madame', 'Sandwich & Burger', 230, [249, 14.2, 17.6, 13.5, 1.0, 2.4], 'USDA FNDDS: Toasted ham & cheese sandwich with béchamel & egg'],
  ['cup_cakes', 'Dessert & Pastry', 75, [378, 3.8, 56.2, 15.4, 0.9, 38.4], 'USDA FDC: Frosted sponge cupcake'],
  ['deviled_eggs', 'Appetizer & Side', 100, [198, 11.4, 1.5, 16.2, 0.0, 1.1], 'USDA FDC: Hard-boiled eggs stuffed with mayonnaise & mustard'],
  ['donuts', 'Dessert & Pastry', 75, [412, 4.9, 48.8, 22.4, 1.5, 23.2], 'USDA FDC: Cake/yeast donut, glazed'],
  ['dumplings', 'Appetizer & Side', 160, [196, 8.2, 24.8, 7.1, 1.5, 1.8], 'USDA FNDDS: Steamed or pan-seared meat & vegetable dumplings'],
  ['edamame', 'Appetizer & Side', 120, [121, 11.9, 8.9, 5.2, 5.2, 2.2], 'USDA FDC: Edamame, frozen, prepared'],
  ['eggs_benedict', 'Main Course', 220, [246, 11.6, 13.8, 16.1, 0.8, 1.6], 'USDA FNDDS: Poached eggs & Canadian bacon on English muffin with hollandaise'],
  ['escargots', 'Appetizer & Side', 110, [212, 13.4, 2.1, 16.8, 0.2, 0.3], 'USDA FNDDS: Snails baked in garlic-herb butter'],
  ['falafel', 'Appetizer & Side', 140, [333, 13.3, 31.8, 17.8, 4.9, 2.4], 'USDA FDC: Falafel, home-prepared/fried chickpea patties'],
  ['filet_mignon', 'Main Course', 170, [247, 26.8, 0.0, 15.1, 0.0, 0.0], 'USDA FDC: Beef tenderloin steak, cooked, broiled'],
  ['fish_and_chips', 'Seafood', 260, [232, 11.8, 19.4, 11.9, 1.5, 0.8], 'USDA FNDDS: Battered fried white fish with french fries'],
  ['foie_gras', 'Appetizer & Side', 80, [462, 11.4, 4.7, 43.8, 0.0, 0.5], 'USDA FDC: Duck/goose liver pate'],
  ['french_fries', 'Appetizer & Side', 140, [312, 3.4, 41.4, 14.7, 3.8, 0.3], 'USDA FDC: Potatoes, french fried'],
  ['french_onion_soup', 'Soup', 280, [96, 4.8, 8.2, 4.9, 0.9, 2.9], 'USDA FNDDS: Beef broth with caramelized onions, bread & gruyere'],
  ['french_toast', 'Main Course', 160, [229, 7.6, 26.5, 10.2, 1.2, 8.4], 'USDA FDC: French toast prepared with egg & milk'],
  ['fried_calamari', 'Seafood', 150, [248, 14.6, 17.2, 13.4, 0.8, 0.6], 'USDA FNDDS: Breaded and deep-fried squid rings'],
  ['fried_rice', 'Main Course', 250, [168, 5.2, 23.6, 5.7, 1.1, 1.3], 'USDA FNDDS: Stir-fried rice with egg & mixed vegetables'],
  ['frozen_yogurt', 'Dessert & Pastry', 140, [127, 3.4, 21.8, 3.1, 0.2, 19.4], 'USDA FDC: Soft-serve frozen yogurt'],
  ['garlic_bread', 'Appetizer & Side', 90, [350, 8.4, 41.6, 16.5, 2.1, 2.9], 'USDA FDC: French bread with garlic butter spread'],
  ['gnocchi', 'Main Course', 220, [158, 4.2, 29.8, 2.3, 1.8, 1.2], 'USDA FNDDS: Potato gnocchi cooked with light sauce'],
  ['greek_salad', 'Salad & Bowl', 210, [118, 3.9, 4.6, 9.5, 1.6, 2.7], 'USDA FNDDS: Cucumber, tomato, feta, olives & olive oil dressing'],
  ['grilled_cheese_sandwich', 'Sandwich & Burger', 145, [338, 12.8, 28.4, 19.2, 1.6, 3.6], 'USDA FDC: Toasted white/wheat bread with melted cheddar'],
  ['grilled_salmon', 'Seafood', 170, [206, 22.1, 0.0, 12.4, 0.0, 0.0], 'USDA FDC: Atlantic salmon, farmed, cooked dry heat'],
  ['guacamole', 'Appetizer & Side', 100, [157, 1.9, 8.6, 14.1, 6.4, 0.9], 'USDA FDC: Avocado dip with lime, tomato & onion'],
  ['gyoza', 'Appetizer & Side', 150, [208, 8.6, 23.4, 8.7, 1.4, 1.6], 'USDA FNDDS: Pan-fried Japanese pork/vegetable potstickers'],
  ['hamburger', 'Sandwich & Burger', 215, [254, 13.8, 21.2, 12.6, 1.4, 3.8], 'USDA FDC: Single beef patty on bun with condiments'],
  ['hot_and_sour_soup', 'Soup', 260, [56, 3.6, 5.4, 2.2, 0.6, 1.2], 'USDA FNDDS: Broth soup with tofu, bamboo shoots, mushroom & egg'],
  ['hot_dog', 'Sandwich & Burger', 120, [290, 10.6, 20.4, 18.2, 0.9, 3.4], 'USDA FDC: Frankfurter on bun'],
  ['huevos_rancheros', 'Main Course', 240, [164, 7.9, 14.6, 8.4, 2.8, 2.4], 'USDA FNDDS: Fried eggs on corn tortillas with salsa & beans'],
  ['hummus', 'Appetizer & Side', 90, [177, 7.9, 14.3, 9.6, 6.0, 0.4], 'USDA FDC: Hummus, commercial chickpea & tahini dip'],
  ['ice_cream', 'Dessert & Pastry', 110, [207, 3.5, 23.6, 11.0, 0.7, 21.2], 'USDA FDC: Ice cream, vanilla'],
  ['lasagna', 'Main Course', 260, [166, 9.8, 15.2, 7.3, 1.5, 3.2], 'USDA FDC: Lasagna with meat sauce & cheese'],
  ['lobster_bisque', 'Soup', 250, [134, 6.4, 6.8, 9.1, 0.3, 2.1], 'USDA FNDDS: Creamy shellfish soup with sherry'],
  ['lobster_roll_sandwich', 'Sandwich & Burger', 190, [218, 13.4, 17.5, 10.4, 0.8, 2.2], 'USDA FNDDS: Lobster meat dressed in mayo/butter on toasted roll'],
  ['macaroni_and_cheese', 'Main Course', 230, [196, 7.9, 19.2, 9.8, 1.0, 2.6], 'USDA FDC: Baked macaroni and cheese'],
  ['macarons', 'Dessert & Pastry', 48, [407, 5.9, 58.2, 16.8, 2.1, 51.4], 'USDA FNDDS: Almond meringue sandwich cookies with ganache'],
  ['miso_soup', 'Soup', 240, [35, 2.4, 3.8, 1.1, 0.6, 0.9], 'USDA FDC: Miso broth with tofu & wakame seaweed'],
  ['mussels', 'Seafood', 200, [142, 18.2, 5.4, 4.9, 0.2, 0.6], 'USDA FDC: Steamed blue mussels with light broth'],
  ['nachos', 'Appetizer & Side', 200, [294, 8.9, 28.6, 16.2, 3.2, 1.6], 'USDA FDC: Tortilla chips topped with melted cheese, jalapeños & salsa'],
  ['omelette', 'Main Course', 150, [168, 11.8, 1.4, 12.7, 0.2, 0.9], 'USDA FDC: Plain/cheese egg omelette cooked in butter/oil'],
  ['onion_rings', 'Appetizer & Side', 120, [332, 4.5, 36.8, 18.6, 2.3, 4.6], 'USDA FDC: Breaded, deep-fried onion rings'],
  ['oysters', 'Seafood', 140, [81, 9.4, 4.9, 2.3, 0.0, 0.6], 'USDA FDC: Eastern oysters, raw on half shell'],
  ['pad_thai', 'Main Course', 290, [162, 6.8, 22.4, 5.1, 1.4, 4.8], 'USDA FNDDS: Stir-fried rice noodles with tamarind, egg, tofu/shrimp & peanuts'],
  ['paella', 'Main Course', 280, [156, 9.2, 18.4, 4.9, 1.2, 1.1], 'USDA FNDDS: Spanish saffron rice with seafood & chicken'],
  ['pancakes', 'Main Course', 150, [227, 6.4, 28.3, 9.7, 1.1, 6.2], 'USDA FDC: Pancakes, plain, prepared from recipe'],
  ['panna_cotta', 'Dessert & Pastry', 130, [252, 3.2, 19.6, 18.2, 0.0, 17.9], 'USDA FNDDS: Sweetened cream set with gelatin'],
  ['peking_duck', 'Main Course', 180, [296, 19.4, 8.2, 20.5, 0.3, 4.5], 'USDA FNDDS: Roasted duck with crispy skin & hoisin glaze'],
  ['pho', 'Soup', 450, [68, 5.1, 8.2, 1.5, 0.6, 1.1], 'USDA FNDDS: Vietnamese beef noodle broth soup with rice noodles'],
  ['pizza', 'Main Course', 220, [266, 11.4, 33.3, 9.7, 2.3, 3.6], 'USDA FDC: Cheese/pepperoni pizza, regular crust'],
  ['pork_chop', 'Main Course', 175, [231, 24.6, 0.0, 14.1, 0.0, 0.0], 'USDA FDC: Pork loin chop, broiled'],
  ['poutine', 'Appetizer & Side', 260, [242, 6.8, 25.4, 12.6, 2.1, 1.1], 'USDA FNDDS: French fries topped with cheese curds & brown gravy'],
  ['prime_rib', 'Main Course', 210, [294, 22.8, 0.0, 22.1, 0.0, 0.0], 'USDA FDC: Beef rib roast, roasted'],
  ['pulled_pork_sandwich', 'Sandwich & Burger', 210, [226, 14.4, 22.8, 8.4, 1.2, 7.6], 'USDA FNDDS: Shredded BBQ pork on hamburger bun'],
  ['ramen', 'Soup', 420, [118, 5.6, 14.2, 4.3, 1.0, 1.4], 'USDA FNDDS: Japanese wheat noodle soup with pork/egg broth'],
  ['ravioli', 'Main Course', 230, [178, 7.4, 23.6, 5.9, 1.6, 2.8], 'USDA FDC: Cheese-filled ravioli with tomato sauce'],
  ['red_velvet_cake', 'Dessert & Pastry', 120, [382, 4.2, 50.8, 18.2, 1.1, 35.4], 'USDA FNDDS: Red cocoa sponge cake with cream cheese frosting'],
  ['risotto', 'Main Course', 250, [148, 4.1, 21.8, 4.7, 0.8, 0.9], 'USDA FNDDS: Arborio rice cooked in broth with parmesan & butter'],
  ['samosa', 'Appetizer & Side', 110, [262, 5.4, 30.8, 13.2, 3.4, 1.9], 'USDA FNDDS: Fried pastry stuffed with spiced potatoes & peas'],
  ['sashimi', 'Seafood', 130, [136, 22.4, 0.5, 4.6, 0.0, 0.1], 'USDA FDC: Assorted raw tuna/salmon fish fillets'],
  ['scallops', 'Seafood', 140, [111, 20.5, 5.4, 0.8, 0.0, 0.0], 'USDA FDC: Sea scallops, seared/steamed'],
  ['seaweed_salad', 'Salad & Bowl', 110, [70, 1.7, 9.2, 3.1, 2.4, 4.8], 'USDA FNDDS: Wakame seaweed salad with sesame oil dressing'],
  ['shrimp_and_grits', 'Main Course', 260, [146, 9.6, 12.8, 6.2, 0.7, 0.9], 'USDA FNDDS: Sautéed shrimp served over buttered corn grits'],
  ['spaghetti_bolognese', 'Main Course', 300, [142, 7.2, 17.6, 4.6, 1.6, 2.9], 'USDA FNDDS: Spaghetti pasta with ground beef tomato sauce'],
  ['spaghetti_carbonara', 'Main Course', 270, [198, 8.9, 21.4, 8.5, 1.1, 1.2], 'USDA FNDDS: Spaghetti with egg, parmesan & pancetta'],
  ['spring_rolls', 'Appetizer & Side', 120, [216, 5.8, 25.4, 10.1, 2.1, 2.3], 'USDA FNDDS: Crispy fried vegetable/meat spring rolls'],
  ['steak', 'Main Course', 200, [252, 26.4, 0.0, 15.6, 0.0, 0.0], 'USDA FDC: Beef sirloin/ribeye steak, grilled'],
  ['strawberry_shortcake', 'Dessert & Pastry', 140, [238, 3.1, 31.4, 11.4, 1.4, 18.6], 'USDA FDC: Sponge biscuit with strawberries & whipped cream'],
  ['sushi', 'Seafood', 190, [149, 6.2, 26.4, 2.1, 0.9, 3.4], 'USDA FNDDS: Assorted nigiri & maki sushi rolls'],
  ['tacos', 'Main Course', 180, [226, 10.6, 19.8, 11.6, 2.9, 1.4], 'USDA FDC: Seasoned beef/chicken tacos in tortilla with toppings'],
  ['takoyaki', 'Appetizer & Side', 150, [174, 6.9, 19.8, 7.4, 0.9, 2.8], 'USDA FNDDS: Japanese octopus batter balls with takoyaki sauce'],
  ['tiramisu', 'Dessert & Pastry', 125, [283, 4.8, 25.4, 18.2, 0.8, 17.6], 'USDA FNDDS: Espresso-soaked ladyfingers layered with mascarpone'],
  ['tuna_tartare', 'Seafood', 125, [144, 21.2, 1.8, 5.6, 0.4, 0.6], 'USDA FNDDS: Diced raw ahi tuna with sesame oil & avocado'],
  ['waffles', 'Main Course', 140, [291, 7.9, 32.9, 14.1, 1.7, 8.2], 'USDA FDC: Waffles, plain, prepared from recipe'],
];

function buildPresets(defaultGrams: number): { label: string; grams: number }[] {
  const small = Math.max(40, Math.round((defaultGrams * 0.65) / 5) * 5);
  const medium = defaultGrams;
  const large = Math.round((defaultGrams * 1.4) / 5) * 5;
  const sharing = Math.round((defaultGrams * 2.0) / 10) * 10;

  return [
    { label: 'Small', grams: small },
    { label: 'Standard', grams: medium },
    { label: 'Large', grams: large },
    { label: 'Sharing', grams: sharing },
  ];
}

function toNutrientValues(
  tuple: [number, number, number, number, number, number]
): NutrientValues {
  return {
    calories: tuple[0],
    protein: tuple[1],
    carbs: tuple[2],
    fat: tuple[3],
    fibre: tuple[4],
    sugar: tuple[5],
  };
}

export const FOOD101_NUTRITION_MAP: Record<string, FoodNutritionEntry> =
  Object.fromEntries(
    RAW_NUTRITION_ROWS.map(([id, category, defaultGrams, tuple, sourceNote]) => [
      id,
      {
        id,
        name: formatFoodLabel(id),
        category,
        defaultPortionGrams: defaultGrams,
        portionPresets: buildPresets(defaultGrams),
        per100g: toNutrientValues(tuple),
        sourceNote,
      },
    ])
  );

export const FOOD101_NUTRITION_LIST: FoodNutritionEntry[] = Object.values(
  FOOD101_NUTRITION_MAP
);

export function getFoodNutritionEntry(foodId: string): FoodNutritionEntry | null {
  const normalized = foodId.trim().toLowerCase().replace(/\s+/g, '_');
  return FOOD101_NUTRITION_MAP[normalized] ?? null;
}

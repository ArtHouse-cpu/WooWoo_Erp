import type { FoodRecipeIngredient } from "@/services/apiClient";

export const RECIPE_UNITS = [
  "Kilogram (kg)",
  "Gram (g)",
  "Milligram (mg)",
  "Litre (L)",
  "Millilitre (ml)",
  "Piece (pcs)",
  "Dozen",
  "Packet",
  "Bottle",
  "Box",
  "Carton",
  "Pack",
  "Cup",
  "Tablespoon (tbsp)",
  "Teaspoon (tsp)",
  "Plate",
  "Slice",
  "Bundle",
  "Serving",
] as const;

export type RecipeRow = FoodRecipeIngredient & { key: string };

export const newRecipeRow = (): RecipeRow => ({
  key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  itemId: "",
  itemName: "",
  unit: "Gram (g)",
  quantity: 0,
  amount: 0,
});

export const recipeRowsFromFood = (
  rows?: FoodRecipeIngredient[] | null,
): RecipeRow[] =>
  (rows || []).map((row) => ({
    key: `${row.itemId || row.itemName}-${Math.random().toString(36).slice(2, 7)}`,
    itemId: String(row.itemId || ""),
    itemName: String(row.itemName || ""),
    unit: RECIPE_UNITS.includes(row.unit as (typeof RECIPE_UNITS)[number])
      ? row.unit
      : row.unit || "Gram (g)",
    quantity: Number(row.quantity || 0),
    amount: Number(row.amount || 0),
  }));

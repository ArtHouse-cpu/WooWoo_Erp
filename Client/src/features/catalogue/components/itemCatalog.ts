export const ITEM_UNITS = [
  "Kilogram (kg)",
  "Gram (g)",
  "Milligram (mg)",
  "Litre (L)",
  "Millilitre (ml)",
  "Piece (pcs)",
  "Dozen",
  "Packet",
  "Box",
  "Bottle",
  "Carton",
  "Bundle",
  "Pack",
  "Cup",
  "Tablespoon (tbsp)",
  "Teaspoon (tsp)",
  "Slice",
  "Serving",
  "Plate",
] as const;

export const ITEM_UNIT_GROUPS = [
  {
    label: "Weight",
    units: ["Kilogram (kg)", "Gram (g)", "Milligram (mg)"],
  },
  {
    label: "Volume",
    units: ["Litre (L)", "Millilitre (ml)"],
  },
  {
    label: "Quantity",
    units: ["Piece (pcs)", "Dozen", "Packet", "Box", "Bottle", "Carton", "Bundle", "Pack"],
  },
  {
    label: "Kitchen Measurements",
    units: ["Cup", "Tablespoon (tbsp)", "Teaspoon (tsp)", "Slice", "Serving", "Plate"],
  },
] as const;

export const ITEM_CATEGORIES = [
  "Vegetables",
  "Fruits",
  "Dairy Products",
  "Grains & Flour",
  "Spices & Seasonings",
  "Oils & Sauces",
  "Bakery Products",
  "Café & Beverages",
  "Frozen Foods",
  "Meat & Seafood",
  "Dry Fruits & Nuts",
  "Packaging Materials",
  "Cleaning Supplies",
  "Kitchen Supplies",
  "Other",
] as const;

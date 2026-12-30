import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, Loader2, Plus, Search, Trash2 } from "lucide-react";
import {
  handleGetInventoryItems,
  type FoodRecipeItem,
} from "@/services/apiClient";
import {
  RECIPE_UNITS,
  newRecipeRow,
  type RecipeRow,
} from "@/features/catalogue/components/recipeIngredients";

const money = (value: number) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

type Props = {
  rows: RecipeRow[];
  onChange: (rows: RecipeRow[]) => void;
  disabled?: boolean;
  error?: string;
};

function ItemPicker({
  items,
  value,
  disabledIds,
  disabledNames,
  disabled,
  loading,
  onSelect,
}: {
  items: FoodRecipeItem[];
  value: string;
  disabledIds: Set<string>;
  disabledNames: Set<string>;
  disabled?: boolean;
  loading?: boolean;
  onSelect: (item: FoodRecipeItem) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => !q || item.name.toLowerCase().includes(q));
  }, [items, query]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-left text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:opacity-60"
      >
        <span className={value ? "truncate" : "truncate text-slate-400"}>
          {value || "Search ingredient"}
        </span>
        <ChevronDown size={16} className="shrink-0 text-slate-400" />
      </button>
      {open ? (
        <div className="absolute z-20 mt-1 w-full min-w-[220px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="relative border-b border-slate-100">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search inventory items"
              className="h-10 w-full bg-white pl-8 pr-3 text-sm outline-none"
            />
          </div>
          <ul id={listId} className="max-h-52 overflow-y-auto py-1">
            {loading ? (
              <li className="px-3 py-3 text-xs text-slate-500">Loading inventory items…</li>
            ) : filtered.length === 0 ? (
              <li className="px-3 py-3 text-xs text-slate-500">No inventory items found.</li>
            ) : (
              filtered.map((item) => {
                const taken =
                  item.name !== value &&
                  (disabledIds.has(item.id) || disabledNames.has(item.name.toLowerCase()));
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={taken}
                      onClick={() => {
                        onSelect(item);
                        setOpen(false);
                        setQuery("");
                      }}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                    >
                      <span className="truncate">{item.name}</span>
                      {taken ? <span className="text-[10px] uppercase">Added</span> : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export default function RecipeIngredientsEditor({
  rows,
  onChange,
  disabled = false,
  error = "",
}: Props) {
  const [items, setItems] = useState<FoodRecipeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void handleGetInventoryItems(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setItems(Array.isArray(res.items) ? res.items : []);
      })
      .catch((err: { code?: string; response?: { data?: { message?: string } } }) => {
        if (err?.code === "ERR_CANCELED" || controller.signal.aborted) return;
        setItems([]);
        setLoadError(err?.response?.data?.message || "Could not load inventory items.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const selectedIds = useMemo(
    () => new Set(rows.map((row) => row.itemId).filter(Boolean) as string[]),
    [rows],
  );
  const selectedNames = useMemo(
    () => new Set(rows.map((row) => row.itemName.trim().toLowerCase()).filter(Boolean)),
    [rows],
  );

  const totalCost = rows.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
  const namedUnits = [...new Set(rows.filter((row) => row.itemName).map((row) => row.unit))];
  const totalQuantity =
    namedUnits.length === 1
      ? `${rows
          .filter((row) => row.itemName)
          .reduce((sum, row) => sum + (Number(row.quantity) || 0), 0)
          .toLocaleString("en-IN", { maximumFractionDigits: 3 })} ${namedUnits[0]}`
      : namedUnits.length > 1
        ? "Mixed units"
        : "—";

  const updateRow = (key: string, patch: Partial<RecipeRow>) => {
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Recipe Ingredients</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Add the inventory items used to prepare one serving.
          </p>
        </div>
        {loading ? <Loader2 size={16} className="animate-spin text-slate-400" /> : null}
      </div>

      {loadError ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{loadError}</p>
      ) : null}
      {!loading && !loadError && items.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          No inventory items are available yet. Add items first, then come back to build this recipe.
        </p>
      ) : null}

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-700">No ingredients yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add potato, tomato, paneer, or any other inventory item used in this dish.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="hidden gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400 lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_110px_120px_40px]">
            <span>Item name</span>
            <span>Unit</span>
            <span>Quantity</span>
            <span>Amount (₹)</span>
            <span />
          </div>
          {rows.map((row) => (
            <div
              key={row.key}
              className="grid animate-in fade-in slide-in-from-top-1 grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2 duration-200 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_110px_120px_40px] lg:items-center lg:border-0 lg:bg-transparent lg:p-0"
            >
              <ItemPicker
                items={items}
                value={row.itemName}
                disabled={disabled}
                loading={loading}
                disabledIds={selectedIds}
                disabledNames={selectedNames}
                onSelect={(item) => {
                  updateRow(row.key, {
                    itemId: item.id,
                    itemName: item.name,
                    unit: item.unit || row.unit,
                  });
                }}
              />
              <select
                value={row.unit}
                disabled={disabled}
                onChange={(event) => updateRow(row.key, { unit: event.target.value })}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              >
                {(RECIPE_UNITS.includes(row.unit as (typeof RECIPE_UNITS)[number])
                  ? RECIPE_UNITS
                  : [row.unit, ...RECIPE_UNITS]
                ).map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                step="0.001"
                inputMode="decimal"
                value={row.quantity || ""}
                disabled={disabled}
                placeholder="0.250"
                onChange={(event) =>
                  updateRow(row.key, { quantity: Number(event.target.value || 0) })
                }
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  value={row.amount || ""}
                  disabled={disabled}
                  placeholder="0"
                  onChange={(event) =>
                    updateRow(row.key, { amount: Number(event.target.value || 0) })
                  }
                  className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-sm text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>
              <button
                type="button"
                disabled={disabled}
                aria-label={`Remove ${row.itemName || "ingredient"}`}
                onClick={() => onChange(rows.filter((entry) => entry.key !== row.key))}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}

      <button
        type="button"
        disabled={disabled || Boolean(loadError)}
        onClick={() => onChange([...rows, newRecipeRow()])}
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
      >
        <Plus size={16} />
        Add Ingredient
      </button>

      <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-3">
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Total ingredients
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">
            {rows.filter((row) => row.itemName).length}
          </p>
        </div>
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Total quantity
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">{totalQuantity}</p>
        </div>
        <div className="rounded-lg bg-slate-900 px-3 py-2 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
            Total recipe cost
          </p>
          <p className="mt-0.5 text-sm font-semibold">{money(totalCost)}</p>
        </div>
      </div>
    </div>
  );
}

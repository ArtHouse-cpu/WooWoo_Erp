import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, X } from "lucide-react";
import { closeIfConfirmed } from "@/utils/confirmClose";
import type { InventoryItemPayload, InventoryItemRecord } from "@/services/apiClient";
import { ITEM_CATEGORIES, ITEM_UNIT_GROUPS, ITEM_UNITS } from "./itemCatalog";

type Props = {
  open: boolean;
  item?: InventoryItemRecord | null;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: InventoryItemPayload) => void;
};

type MenuBox = {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
};

const fieldClass =
  "h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:opacity-60";

const MENU_MAX_HEIGHT = 220;

export default function ItemFormModal({ open, item, saving, onClose, onSave }: Props) {
  const [name, setName] = useState(item?.name || "");
  const [unit, setUnit] = useState(item?.unit || "Kilogram (kg)");
  const [category, setCategory] = useState(item?.category || "");
  const [categoryQuery, setCategoryQuery] = useState(item?.category || "");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [quantity, setQuantity] = useState(item ? String(item.quantity) : "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [menuBox, setMenuBox] = useState<MenuBox | null>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const filteredCategories = useMemo(() => {
    const query = categoryQuery.trim().toLowerCase();
    const selected = category.trim().toLowerCase();
    const searching = Boolean(query) && query !== selected;
    return ITEM_CATEGORIES.filter((entry) => !searching || entry.toLowerCase().includes(query));
  }, [category, categoryQuery]);

  const updateMenuBox = () => {
    const rect = categoryRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 140 && spaceAbove > spaceBelow;
    setMenuBox({
      top: openUp ? undefined : rect.bottom + 4,
      bottom: openUp ? window.innerHeight - rect.top + 4 : undefined,
      left: rect.left,
      width: rect.width,
      maxHeight: Math.max(120, Math.min(MENU_MAX_HEIGHT, openUp ? spaceAbove : spaceBelow)),
    });
  };

  const openCategoryMenu = () => {
    setCategoryOpen(true);
    updateMenuBox();
  };

  useEffect(() => {
    if (!categoryOpen) return;
    const onReposition = () => updateMenuBox();
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [categoryOpen]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (categoryRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setCategoryOpen(false);
      if (category) setCategoryQuery(category);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [category]);

  if (!open) return null;

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Item name is required.";
    if (!unit) nextErrors.unit = "Unit is required.";
    if (!category) nextErrors.category = "Category is required.";
    const quantityValue = Number(quantity);
    const priceValue = Number(price);
    if (quantity === "" || !Number.isFinite(quantityValue) || quantityValue < 0) {
      nextErrors.quantity = "Quantity must be a valid non-negative number.";
    }
    if (price === "" || !Number.isFinite(priceValue) || priceValue < 0) {
      nextErrors.price = "Price must be a valid non-negative number.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSave({
      name: name.trim(),
      unit,
      category,
      quantity: quantityValue,
      price: priceValue,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target && !saving) void closeIfConfirmed(onClose);
      }}
    >
      <div className="flex max-h-[100dvh] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-xl sm:max-h-[90vh] sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {item ? "Edit Inventory Item" : "Add Inventory Item"}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {item ? "Update stock, unit, and purchase price." : "Add a restaurant or café inventory item."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void closeIfConfirmed(onClose)}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-5 py-4">
          <label className="block text-sm">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Item Name
            </span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={saving}
              placeholder="Potato, Tomato, Paneer"
              className={fieldClass}
            />
            {errors.name ? <p className="mt-1 text-xs text-rose-600">{errors.name}</p> : null}
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block min-w-0 text-sm">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Unit
              </span>
              <select
                value={unit}
                onChange={(event) => setUnit(event.target.value)}
                disabled={saving}
                className={fieldClass}
              >
                {ITEM_UNIT_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.units.map((entry) => (
                      <option key={entry} value={entry}>
                        {entry}
                      </option>
                    ))}
                  </optgroup>
                ))}
                {unit && !ITEM_UNITS.includes(unit as (typeof ITEM_UNITS)[number]) ? (
                  <option value={unit}>{unit}</option>
                ) : null}
              </select>
              {errors.unit ? <p className="mt-1 text-xs text-rose-600">{errors.unit}</p> : null}
            </label>

            <div className="relative min-w-0" ref={categoryRef}>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category
              </span>
              <div className="relative">
                <input
                  value={categoryQuery}
                  onChange={(event) => {
                    setCategoryQuery(event.target.value);
                    setCategory("");
                    openCategoryMenu();
                  }}
                  onFocus={openCategoryMenu}
                  disabled={saving}
                  placeholder="Search category"
                  className={`${fieldClass} pr-8`}
                />
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
              {errors.category ? <p className="mt-1 text-xs text-rose-600">{errors.category}</p> : null}
            </div>

            <label className="block min-w-0 text-sm">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Quantity
              </span>
              <input
                type="number"
                min={0}
                step="0.001"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                disabled={saving}
                placeholder="0.250"
                className={fieldClass}
              />
              {errors.quantity ? <p className="mt-1 text-xs text-rose-600">{errors.quantity}</p> : null}
            </label>

            <label className="block min-w-0 text-sm">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Price (₹)
              </span>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  disabled={saving}
                  placeholder="0"
                  className={`${fieldClass} pl-8`}
                />
              </div>
              {errors.price ? <p className="mt-1 text-xs text-rose-600">{errors.price}</p> : null}
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={() => void closeIfConfirmed(onClose)}
            disabled={saving}
            className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : item ? "Save Changes" : "Save Item"}
          </button>
        </div>
      </div>

      {categoryOpen && menuBox
        ? createPortal(
            <div
              ref={menuRef}
              style={{
                top: menuBox.top,
                bottom: menuBox.bottom,
                left: menuBox.left,
                width: menuBox.width,
                maxHeight: menuBox.maxHeight,
              }}
              className="fixed z-[120] overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-xl"
              onMouseDown={(event) => event.stopPropagation()}
            >
              {filteredCategories.length === 0 ? (
                <p className="px-3 py-2 text-xs text-slate-500">No matching category.</p>
              ) : (
                filteredCategories.map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setCategory(entry);
                      setCategoryQuery(entry);
                      setCategoryOpen(false);
                    }}
                    className={`block w-full px-3 py-2 text-left text-sm ${
                      category === entry ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {entry}
                  </button>
                ))
              )}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
  type MRT_PaginationState,
  type MRT_SortingState,
} from "material-react-table";
import {
  Boxes,
  IndianRupee,
  Layers,
  Loader2,
  Package,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Can from "@/components/rbac/Can";
import { PERMISSIONS } from "@/constants/permissions";
import {
  handleCreateInventoryItem,
  handleDeleteInventoryItem,
  handleGetInventoryItemList,
  handleUpdateInventoryItem,
  type InventoryItemPayload,
  type InventoryItemRecord,
  type InventoryItemsSummary,
} from "@/services/apiClient";
import ItemFormModal from "@/features/catalogue/components/ItemFormModal";
import { ITEM_CATEGORIES, ITEM_UNITS } from "@/features/catalogue/components/itemCatalog";

const emptySummary: InventoryItemsSummary = {
  totalItems: 0,
  totalCategories: 0,
  totalStockQuantity: 0,
  totalInventoryValue: 0,
};

const money = (value: number) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error: unknown, fallback: string) => {
  const err = error as { response?: { data?: { message?: string } } };
  return err?.response?.data?.message || fallback;
};

const SORTABLE = new Set([
  "name",
  "category",
  "unit",
  "quantity",
  "price",
  "totalValue",
  "createdAt",
]);

export default function ItemsListScreen() {
  const [rows, setRows] = useState<InventoryItemRecord[]>([]);
  const [summary, setSummary] = useState<InventoryItemsSummary>(emptySummary);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [unit, setUnit] = useState("All");
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState<MRT_PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<MRT_SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItemRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const sortBy = SORTABLE.has(sorting[0]?.id || "") ? sorting[0].id : "createdAt";
  const sortOrder = sorting[0]?.desc === false ? "asc" : "desc";

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      try {
        const res = await handleGetInventoryItemList(
          {
            search,
            category,
            unit,
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize,
            sortBy,
            sortOrder,
          },
          signal,
        );
        setRows(Array.isArray(res.data) ? res.data : []);
        setSummary(res.summary || emptySummary);
        setTotal(res.pagination?.total || 0);
      } catch (error) {
        if ((error as { code?: string })?.code === "ERR_CANCELED") return;
        toast.error(getErrorMessage(error, "Failed to load inventory items."));
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [search, category, unit, pagination.pageIndex, pagination.pageSize, sortBy, sortOrder],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void load(controller.signal);
    }, search ? 250 : 0);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [load, search]);

  const cards = useMemo(
    () => [
      {
        title: "Total Items",
        value: summary.totalItems.toLocaleString("en-IN"),
        Icon: Package,
        bgClass: "bg-blue-50/80 border-blue-200/80 hover:border-blue-300",
        iconWrapClass: "bg-blue-500 text-white shadow-xs shadow-blue-500/20",
        titleClass: "text-blue-900",
        valueClass: "text-blue-950",
      },
      {
        title: "Total Categories",
        value: summary.totalCategories.toLocaleString("en-IN"),
        Icon: Layers,
        bgClass: "bg-purple-50/80 border-purple-200/80 hover:border-purple-300",
        iconWrapClass: "bg-purple-500 text-white shadow-xs shadow-purple-500/20",
        titleClass: "text-purple-900",
        valueClass: "text-purple-950",
      },
      {
        title: "Total Stock Quantity",
        value: summary.totalStockQuantity.toLocaleString("en-IN", {
          maximumFractionDigits: 3,
        }),
        Icon: Boxes,
        bgClass: "bg-emerald-50/80 border-emerald-200/80 hover:border-emerald-300",
        iconWrapClass: "bg-emerald-500 text-white shadow-xs shadow-emerald-500/20",
        titleClass: "text-emerald-900",
        valueClass: "text-emerald-950",
      },
      {
        title: "Total Inventory Value",
        value: money(summary.totalInventoryValue),
        Icon: IndianRupee,
        bgClass: "bg-amber-50/80 border-amber-200/80 hover:border-amber-300",
        iconWrapClass: "bg-amber-500 text-white shadow-xs shadow-amber-500/20",
        titleClass: "text-amber-900",
        valueClass: "text-amber-950",
      },
    ],
    [summary],
  );

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (item: InventoryItemRecord) => {
    setEditing(item);
    setModalOpen(true);
  };

  const saveItem = async (payload: InventoryItemPayload) => {
    setSaving(true);
    try {
      if (editing?._id) {
        await handleUpdateInventoryItem(editing._id, payload);
        toast.success("Item updated successfully.");
      } else {
        await handleCreateInventoryItem(payload);
        toast.success("Item created successfully.");
      }
      setModalOpen(false);
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save item."));
    } finally {
      setSaving(false);
    }
  };

  const removeItem = useCallback(async (item: InventoryItemRecord) => {
    const result = await Swal.fire({
      title: "Delete item?",
      text: `Remove "${item.name}" from the items list?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      confirmButtonColor: "#111111",
    });
    if (!result.isConfirmed) return;
    try {
      await handleDeleteInventoryItem(item._id);
      toast.success("Item deleted successfully.");
      if (rows.length === 1 && pagination.pageIndex > 0) {
        setPagination((current) => ({
          ...current,
          pageIndex: current.pageIndex - 1,
        }));
      } else {
        await load();
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete item."));
    }
  }, [load, pagination.pageIndex, rows.length]);

  const columns = useMemo<MRT_ColumnDef<InventoryItemRecord>[]>(
    () => [
      {
        id: "rowIndex",
        header: "S.No.",
        size: 70,
        enableSorting: false,
        Cell: ({ row }) => pagination.pageIndex * pagination.pageSize + row.index + 1,
      },
      { accessorKey: "name", header: "Item Name", size: 180 },
      { accessorKey: "category", header: "Category" },
      { accessorKey: "unit", header: "Unit" },
      {
        accessorKey: "quantity",
        header: "Quantity",
        Cell: ({ cell }) =>
          Number(cell.getValue() || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 3,
          }),
      },
      {
        accessorKey: "price",
        header: "Price",
        Cell: ({ cell }) => money(Number(cell.getValue() || 0)),
      },
      {
        accessorKey: "totalValue",
        header: "Total Value",
        Cell: ({ cell }) => money(Number(cell.getValue() || 0)),
      },
      {
        accessorKey: "createdAt",
        header: "Created At",
        Cell: ({ cell }) => formatDate(String(cell.getValue() || "")),
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        Cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Can permission={PERMISSIONS.INVENTORY_MANAGE}>
              <button
                type="button"
                onClick={() => openEdit(row.original)}
                className="cursor-pointer rounded bg-green-100 px-3 py-2 text-sm hover:bg-green-200"
                aria-label={`Edit ${row.original.name}`}
              >
                <Pencil color="green" size={18} />
              </button>
            </Can>
            <Can permission={PERMISSIONS.INVENTORY_MANAGE}>
              <button
                type="button"
                onClick={() => void removeItem(row.original)}
                className="cursor-pointer rounded bg-red-100 px-3 py-2 text-sm hover:bg-red-200"
                aria-label={`Delete ${row.original.name}`}
              >
                <Trash2 color="red" size={18} />
              </button>
            </Can>
          </div>
        ),
      },
    ],
    [pagination.pageIndex, pagination.pageSize, removeItem],
  );

  const table = useMaterialReactTable({
    columns,
    data: rows,
    getRowId: (row) => row._id,
    manualPagination: true,
    manualSorting: true,
    enableGlobalFilter: false,
    enableColumnFilters: false,
    rowCount: total,
    onPaginationChange: setPagination,
    onSortingChange: (updater) => {
      setSorting(updater);
      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
    state: { isLoading: loading, pagination, sorting },
    muiTablePaperProps: {
      elevation: 0,
      style: {
        boxShadow: "none",
        border: "1px solid #e5e7eb",
      },
    },
    muiTableContainerProps: {
      sx: {
        maxWidth: "100%",
        overflowX: "auto",
        WebkitOverflowScrolling: "touch",
      },
    },
    renderEmptyRowsFallback: () => (
      <div className="px-3 py-12 text-center">
        <p className="text-sm font-semibold text-slate-800">No inventory items yet</p>
        <p className="mt-1 text-sm text-slate-500">
          Add potato, tomato, paneer, or any other stock item to get started.
        </p>
      </div>
    ),
  });

  return (
    <div className="min-w-0 p-1">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2 sm:mb-4">
        <div>
          <h1 className="min-w-0 truncate text-base font-semibold sm:text-xl">Items List</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your restaurant and café inventory items.
          </p>
        </div>
        <Can permission={PERMISSIONS.INVENTORY_MANAGE}>
          <button
            type="button"
            onClick={openCreate}
            className="cursor-pointer rounded-lg bg-black px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-gray-900 sm:px-3 sm:py-1.5"
          >
            <span className="sm:hidden">+ Add</span>
            <span className="hidden sm:inline">+ Add New Item</span>
          </button>
        </Can>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        {cards.map((item) => (
          <div
            key={item.title}
            className={`min-w-0 rounded-2xl border p-2.5 shadow-xs transition duration-300 hover:shadow-md sm:p-4 ${item.bgClass}`}
          >
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl shadow-xs sm:h-9 sm:w-9 ${item.iconWrapClass}`}
              >
                <item.Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <span className={`min-w-0 truncate text-xs font-semibold sm:text-sm ${item.titleClass}`}>
                {item.title}
              </span>
            </div>
            <div className={`mt-1.5 truncate text-lg font-bold sm:mt-2.5 sm:text-2xl ${item.valueClass}`}>
              {loading ? <Loader2 size={20} className="animate-spin opacity-50" /> : item.value}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
            placeholder="Search items by name"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setPagination((current) => ({ ...current, pageIndex: 0 }));
          }}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="All">All categories</option>
          {ITEM_CATEGORIES.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
        <select
          value={unit}
          onChange={(event) => {
            setUnit(event.target.value);
            setPagination((current) => ({ ...current, pageIndex: 0 }));
          }}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="All">All units</option>
          {ITEM_UNITS.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
      </div>

      <div className="hidden md:block">
        <MaterialReactTable table={table} />
      </div>

      <div className="block space-y-2.5 md:hidden">
        {loading && rows.length === 0 ? (
          <div className="grid grid-cols-1 gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
            No inventory items found
          </div>
        ) : (
          rows.map((row, index) => (
            <div
              key={row._id}
              className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-400">
                    #{pagination.pageIndex * pagination.pageSize + index + 1}
                  </p>
                  <p className="font-semibold text-slate-900">{row.name}</p>
                  <p className="text-xs text-slate-500">
                    {row.category} · {row.unit}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Can permission={PERMISSIONS.INVENTORY_MANAGE}>
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      className="rounded bg-green-100 p-2"
                      aria-label={`Edit ${row.name}`}
                    >
                      <Pencil color="green" size={16} />
                    </button>
                  </Can>
                  <Can permission={PERMISSIONS.INVENTORY_MANAGE}>
                    <button
                      type="button"
                      onClick={() => void removeItem(row)}
                      className="rounded bg-red-100 p-2"
                      aria-label={`Delete ${row.name}`}
                    >
                      <Trash2 color="red" size={16} />
                    </button>
                  </Can>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-600">
                <p>Qty {Number(row.quantity || 0).toLocaleString("en-IN")}</p>
                <p>{money(row.price)}</p>
                <p className="font-semibold text-slate-900">{money(row.totalValue)}</p>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{formatDate(row.createdAt)}</p>
            </div>
          ))
        )}

        <div className="flex items-center justify-between gap-2 text-sm text-slate-600">
          <button
            type="button"
            disabled={pagination.pageIndex <= 0 || loading}
            onClick={() =>
              setPagination((current) => ({
                ...current,
                pageIndex: Math.max(0, current.pageIndex - 1),
              }))
            }
            className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-50"
          >
            Previous
          </button>
          <span>
            Page {pagination.pageIndex + 1} of {Math.max(1, Math.ceil(total / pagination.pageSize))}
          </span>
          <button
            type="button"
            disabled={
              pagination.pageIndex + 1 >= Math.max(1, Math.ceil(total / pagination.pageSize)) ||
              loading
            }
            onClick={() =>
              setPagination((current) => ({
                ...current,
                pageIndex: current.pageIndex + 1,
              }))
            }
            className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {modalOpen ? (
        <ItemFormModal
          key={editing?._id || "new"}
          open={modalOpen}
          item={editing}
          saving={saving}
          onClose={() => {
            if (!saving) {
              setModalOpen(false);
              setEditing(null);
            }
          }}
          onSave={(payload) => void saveItem(payload)}
        />
      ) : null}
    </div>
  );
}

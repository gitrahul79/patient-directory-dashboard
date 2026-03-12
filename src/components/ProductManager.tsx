"use client";

import { useEffect, useMemo, useState } from "react";
import type { Product, ProductsResponse, ProductStatus } from "@/types/product";

const PAGE_SIZE = 8;

type SortBy = "name" | "price" | "date";

type SortOrder = "asc" | "desc";

interface ApiState {
  data: Product[];
  page: number;
  totalPages: number;
  total: number;
}

export default function ProductManager() {
  const [productsState, setProductsState] = useState<ApiState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortBy>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  // Derive filters for UI options
  const categories = useMemo(() => {
    if (!productsState?.total) return ["All"];
    const set = new Set<string>();
    productsState.data.forEach((p) => set.add(p.category));
    return ["All", ...Array.from(set)];
  }, [productsState]);

  const statuses: { label: string; value: string; tone: "green" | "red" }[] = [
    { label: "All", value: "all", tone: "green" },
    { label: "In Stock", value: "in-stock", tone: "green" },
    { label: "Out of Stock", value: "out-of-stock", tone: "red" },
  ];

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(PAGE_SIZE));
        if (search.trim()) params.set("search", search.trim());
        if (category && category !== "all") params.set("category", category);
        if (status && status !== "all") params.set("status", status);
        params.set("sortBy", sortBy);
        params.set("sortOrder", sortOrder);

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }

        const json = (await res.json()) as ProductsResponse;

        setProductsState({
          data: json.data,
          page: json.page,
          totalPages: json.totalPages,
          total: json.total,
        });
      } catch (err: unknown) {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message || "Unknown error");
      } finally {
        setIsLoading(false);
      }
    }

    fetchProducts();

    return () => controller.abort();
  }, [page, search, category, status, sortBy, sortOrder]);

  // Debounce search input slightly on Enter
  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  }

  function handleResetFilters() {
    setPage(1);
    setSearch("");
    setSearchInput("");
    setCategory("all");
    setStatus("all");
    setSortBy("name");
    setSortOrder("asc");
  }

  const canGoPrev = (productsState?.page ?? 1) > 1;
  const canGoNext =
    productsState && productsState.page < productsState.totalPages;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 font-sans sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl rounded-2xl bg-white shadow-sm">
        {/* Header */}
        <header className="flex items-center justify-between border-b px-6 py-4 sm:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-semibold text-white">
              PM
            </div>
            <span className="text-sm font-semibold text-slate-800 sm:text-base">
              Product Manager
            </span>
          </div>

          <div className="flex items-center gap-3 text-slate-500">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:bg-slate-50"
              aria-label="Search"
            >
              <span className="text-lg">🔍</span>
            </button>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:bg-slate-50"
              aria-label="Refresh"
            >
              <span className="text-lg">⟳</span>
            </button>
          </div>
        </header>

        {/* Search + primary controls */}
        <div className="border-b px-6 py-4 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <span className="text-slate-400">🔍</span>
              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </form>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 sm:text-sm"
              >
                Reset
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 sm:text-sm"
                >
                  <span>Filter</span>
                  <span>▾</span>
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 sm:text-sm"
                >
                  <span>Sort By</span>
                  <span>▾</span>
                </button>
              </div>
            </div>
          </div>

          {/* Category & Status filters */}
          <div className="mt-3 flex flex-wrap gap-2">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value.toLowerCase());
                setPage(1);
              }}
              className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700 shadow-sm hover:bg-slate-50 sm:text-sm"
            >
              {categories.map((c) => (
                <option key={c} value={c.toLowerCase() === "all" ? "all" : c}>
                  {c === "All" ? "Category: All" : c}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700 shadow-sm hover:bg-slate-50 sm:text-sm"
            >
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.value === "all" ? "Status: All" : s.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700 shadow-sm hover:bg-slate-50 sm:text-sm"
            >
              <option value="name">Sort: Name</option>
              <option value="price">Sort: Price</option>
              <option value="date">Sort: Date</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700 shadow-sm hover:bg-slate-50 sm:text-sm"
            >
              <option value="asc">Asc</option>
              <option value="desc">Desc</option>
            </select>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 sm:px-8 sm:py-8">
          {isLoading && (
            <div className="flex min-h-[200px] items-center justify-center text-sm text-slate-500">
              Loading products...
            </div>
          )}

          {error && !isLoading && (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-700">
              <p>Error loading data.</p>
              <p className="text-xs text-red-600/80">{error}</p>
            </div>
          )}

          {!isLoading && !error && productsState && productsState.data.length === 0 && (
            <div className="flex min-h-[200px] items-center justify-center text-sm text-slate-500">
              No products found.
            </div>
          )}

          {!isLoading && !error && productsState && productsState.data.length > 0 && (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {productsState.data.map((product) => (
                  <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="h-40 w-full bg-slate-100 object-cover">
                      {/* Placeholder image area to mirror Figma cards */}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 px-4 pb-4 pt-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {product.name}
                        </h3>
                        <p className="text-sm font-medium text-slate-700">
                          ${product.price}
                        </p>
                        <p className="text-xs text-slate-500">
                          {product.category}
                        </p>
                      </div>

                      <div className="mt-auto flex items-center justify-between">
                        <StatusBadge status={product.status} />
                        <button
                          type="button"
                          className="inline-flex items-center justify-center rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              <div className="mt-6 flex items-center justify-center gap-3 text-xs text-slate-600 sm:mt-8 sm:text-sm">
                <button
                  type="button"
                  onClick={() => canGoPrev && setPage((p) => Math.max(1, p - 1))}
                  disabled={!canGoPrev}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
                >
                  « Prev
                </button>

                {Array.from({ length: productsState.totalPages }, (_, i) => i + 1).map(
                  (p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                        p === productsState.page
                          ? "bg-blue-600 text-white"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => canGoNext && setPage((p) => p + 1)}
                  disabled={!canGoNext}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next »
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface StatusBadgeProps {
  status: ProductStatus;
}

function StatusBadge({ status }: StatusBadgeProps) {
  const isInStock = status === "in-stock";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        isInStock
          ? "bg-emerald-50 text-emerald-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      <span
        className={`mr-1 h-1.5 w-1.5 rounded-full ${
          isInStock ? "bg-emerald-500" : "bg-amber-500"
        }`}
      />
      {isInStock ? "In Stock" : "Out of Stock"}
    </span>
  );
}

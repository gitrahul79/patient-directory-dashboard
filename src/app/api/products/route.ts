import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import type { Product, ProductsResponse, ProductStatus } from "@/types/product";

async function readProducts(): Promise<Product[]> {
  const filePath = path.join(process.cwd(), "src", "data", "MOCK_DATA.json");
  const file = await fs.readFile(filePath, "utf-8");
  const data = JSON.parse(file) as Product[];
  return data;
}

function applySearch(products: Product[], query: string | null): Product[] {
  if (!query) return products;
  const q = query.toLowerCase();
  return products.filter((p) =>
    p.name.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  );
}

function applyFilters(
  products: Product[],
  category: string | null,
  status: string | null
): Product[] {
  return products.filter((p) => {
    const categoryMatch = !category || category === "all" || p.category.toLowerCase() === category.toLowerCase();
    const statusMatch =
      !status ||
      status === "all" ||
      p.status === (status.toLowerCase() as ProductStatus);
    return categoryMatch && statusMatch;
  });
}

function applySorting(
  products: Product[],
  sortBy: string | null,
  sortOrder: string | null
): Product[] {
  const order = sortOrder === "desc" ? -1 : 1;

  if (!sortBy || sortBy === "name") {
    return [...products].sort((a, b) =>
      a.name.localeCompare(b.name) * order
    );
  }

  if (sortBy === "price") {
    return [...products].sort((a, b) => (a.price - b.price) * order);
  }

  if (sortBy === "date") {
    return [...products].sort(
      (a, b) =>
        (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
        order
    );
  }

  return products;
}

function applyPagination(
  products: Product[],
  page: number,
  limit: number
): { data: Product[]; page: number; limit: number; total: number; totalPages: number } {
  const total = products.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * limit;
  const end = start + limit;
  const data = products.slice(start, end);

  return { data, page: currentPage, limit, total, totalPages };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const sortBy = searchParams.get("sortBy"); // name | price | date
    const sortOrder = searchParams.get("sortOrder"); // asc | desc

    const page = pageParam ? parseInt(pageParam, 10) || 1 : 1;
    const limit = limitParam ? parseInt(limitParam, 10) || 8 : 8;

    let products = await readProducts();

    products = applySearch(products, search);
    products = applyFilters(products, category, status);
    products = applySorting(products, sortBy, sortOrder);

    const result: ProductsResponse = applyPagination(products, page, limit);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error in /api/products:", error);
    return NextResponse.json(
      { message: "Failed to load products" },
      { status: 500 }
    );
  }
}

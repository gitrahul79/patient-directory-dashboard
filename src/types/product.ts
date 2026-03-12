export type ProductStatus = "in-stock" | "out-of-stock";

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  status: ProductStatus;
  imageUrl: string;
  createdAt: string; // ISO date string
}

export interface ProductsResponse {
  data: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

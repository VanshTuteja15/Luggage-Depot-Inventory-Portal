// Thin fetch wrapper. Pass the Clerk session token so the backend can
// identify the user + their active organization (location).
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "https://your-app.vercel.app";

type FetchOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token: string | null;
};

async function apiFetch<T>(path: string, { method = "GET", body, token }: FetchOptions): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error ?? `Request failed with status ${res.status}`);
  }

  return res.json();
}

export type Product = {
  id: string;
  sku: string;
  name: string;
  brand?: string;
  category?: string;
  retailPrice: string;
  stock: { id: string; locationId: string; quantity: number; lowStockThreshold: number }[];
};

export type Location = {
  id: string;
  name: string;
  address?: string;
  city?: string;
};

export const api = {
  getProducts: (token: string | null, locationId?: string) =>
    apiFetch<Product[]>(`/api/products${locationId ? `?locationId=${locationId}` : ""}`, {
      token,
    }),

  createProduct: (token: string | null, data: Record<string, unknown>) =>
    apiFetch<Product>("/api/products", { method: "POST", body: data, token }),

  getLocations: (token: string | null) => apiFetch<Location[]>("/api/locations", { token }),

  createLocation: (token: string | null, data: { name: string; address?: string; city?: string }) =>
    apiFetch<Location>("/api/locations", { method: "POST", body: data, token }),

  adjustStock: (
    token: string | null,
    data: {
      productId: string;
      locationId: string;
      type: "received" | "sold" | "transfer_out" | "transfer_in" | "adjustment";
      quantityChange: number;
      relatedLocationId?: string;
      note?: string;
    }
  ) => apiFetch("/api/stock/adjust", { method: "POST", body: data, token }),
};

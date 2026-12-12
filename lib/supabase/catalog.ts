export type StoreCatalog = {
  store: {
    name: string;
    accepting_orders: boolean;
    phone: string | null;
    opening_hours: unknown;
  } | null;
  categories: Array<{ id: string; name: string; sort_order: number }>;
  products: Array<{
    id: string;
    category_id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    product_type: string;
    sort_order: number;
    sizes: Array<{ id: string; size_name: "Média" | "Grande"; price: number }>;
  }>;
  addons: Array<{ id: string; name: string; price: number; sort_order: number }>;
  neighborhoods: Array<{ id: string; name: string; delivery_fee: number }>;
};

export async function fetchStoreCatalog(): Promise<StoreCatalog> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("A conexão pública com o catálogo ainda não foi configurada.");
  }

  const response = await fetch(
    `${url.replace(/\/$/, "")}/functions/v1/store-catalog`,
    {
      method: "GET",
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${publishableKey}`,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar o cardápio. Tente novamente.");
  }

  return (await response.json()) as StoreCatalog;
}

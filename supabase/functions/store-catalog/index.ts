import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceRoleKey) return json({ error: "Catalog service is not configured" }, 503);

  const supabase = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const [settingsResult, categoriesResult, productsResult, sizesResult, addonsResult, neighborhoodsResult] =
    await Promise.all([
      supabase.from("store_settings").select("store_name, accepting_orders, phone, opening_hours").limit(1).maybeSingle(),
      supabase.from("categories").select("id, name, sort_order").eq("active", true).order("sort_order"),
      supabase.from("products").select("id, category_id, name, description, image_url, product_type, sort_order").eq("active", true).order("sort_order"),
      supabase.from("product_sizes").select("id, product_id, size_name, price").eq("active", true),
      supabase.from("addons").select("id, name, price, sort_order").eq("active", true).order("sort_order"),
      supabase.from("neighborhoods").select("id, name, delivery_fee").eq("active", true).order("name"),
    ]);

  const firstError = [
    settingsResult.error, categoriesResult.error, productsResult.error,
    sizesResult.error, addonsResult.error, neighborhoodsResult.error,
  ].find(Boolean);

  if (firstError) {
    console.error("store-catalog query failed", firstError.message);
    return json({ error: "Could not load the store catalog" }, 500);
  }

  const sizesByProduct = new Map<string, Array<{ id: string; size_name: string; price: number }>>();
  for (const size of sizesResult.data ?? []) {
    const current = sizesByProduct.get(size.product_id) ?? [];
    current.push({ id: size.id, size_name: size.size_name, price: Number(size.price) });
    sizesByProduct.set(size.product_id, current);
  }

  return json({
    store: settingsResult.data ? {
      name: settingsResult.data.store_name,
      accepting_orders: settingsResult.data.accepting_orders,
      phone: settingsResult.data.phone,
      opening_hours: settingsResult.data.opening_hours,
    } : null,
    categories: categoriesResult.data ?? [],
    products: (productsResult.data ?? []).map((product) => ({
      ...product, sizes: sizesByProduct.get(product.id) ?? [],
    })),
    addons: (addonsResult.data ?? []).map((addon) => ({ ...addon, price: Number(addon.price) })),
    neighborhoods: (neighborhoodsResult.data ?? []).map((item) => ({
      ...item, delivery_fee: Number(item.delivery_fee),
    })),
  });
});

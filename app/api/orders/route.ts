import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

type ItemInput = { productId: string; sizeName: "Média" | "Grande"; quantity: number };
type Body = {
  customerName: string; phone: string; fulfillmentType: "delivery" | "pickup";
  neighborhoodId?: string; addressLine?: string; addressNumber?: string;
  complement?: string; referencePoint?: string; paymentMethod: "pix" | "cash" | "card";
  notes?: string; items: ItemInput[];
};

const clean = (value: unknown, max = 160) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: NextRequest) {
  let body: Body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Pedido inválido." }, { status: 400 }); }
  const customerName = clean(body.customerName, 100);
  const phone = clean(body.phone, 30);
  if (!customerName || phone.replace(/\D/g, "").length < 10) return NextResponse.json({ error: "Informe nome e telefone válidos." }, { status: 400 });
  if (!["delivery", "pickup"].includes(body.fulfillmentType) || !["pix", "cash", "card"].includes(body.paymentMethod)) return NextResponse.json({ error: "Forma de entrega ou pagamento inválida." }, { status: 400 });
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) return NextResponse.json({ error: "Adicione ao menos um item." }, { status: 400 });
  for (const item of body.items) {
    if (!item.productId || !["Média", "Grande"].includes(item.sizeName) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) return NextResponse.json({ error: "Confira os itens do pedido." }, { status: 400 });
  }
  if (body.fulfillmentType === "delivery" && (!body.neighborhoodId || !clean(body.addressLine, 160))) return NextResponse.json({ error: "Para entrega, informe bairro e endereço." }, { status: 400 });

  try {
    const supabase = getSupabaseAdmin();
    const { data: settings, error: settingsError } = await supabase.from("store_settings").select("accepting_orders").limit(1).single();
    if (settingsError) throw settingsError;
    if (!settings?.accepting_orders) return NextResponse.json({ error: "Os pedidos online ainda não estão liberados. Entre em contato com a pizzaria." }, { status: 403 });

    const ids = [...new Set(body.items.map(i => i.productId))];
    const { data: products, error: productError } = await supabase.from("products").select("id,name,product_sizes(id,size_name,price,active)").in("id", ids).eq("active", true);
    if (productError) throw productError;
    const normalized = body.items.map(item => {
      const product = products?.find(p => p.id === item.productId);
      const size = product?.product_sizes?.find((s: { size_name: string; price: number; active: boolean }) => s.size_name === item.sizeName && s.active);
      if (!product || !size) throw new Error("Um produto ou tamanho não está mais disponível.");
      return { product_id: product.id, product_name_snapshot: product.name, size_name_snapshot: size.size_name, quantity: item.quantity, unit_price: Number(size.price), line_total: Number(size.price) * item.quantity };
    });
    const subtotal = normalized.reduce((sum, item) => sum + item.line_total, 0);
    let neighborhood: { id: string; name: string; delivery_fee: number } | null = null;
    let deliveryFee = 0;
    if (body.fulfillmentType === "delivery") {
      const { data, error } = await supabase.from("neighborhoods").select("id,name,delivery_fee").eq("id", body.neighborhoodId).eq("active", true).single();
      if (error || !data) return NextResponse.json({ error: "Bairro não encontrado ou indisponível." }, { status: 400 });
      neighborhood = data; deliveryFee = Number(data.delivery_fee);
    }
    const digits = phone.replace(/\D/g, "");
    const { data: customer, error: customerError } = await supabase.from("customers").upsert({ name: customerName, phone: digits }, { onConflict: "phone" }).select("id").single();
    if (customerError) throw customerError;
    const total = subtotal + deliveryFee;
    const { data: order, error: orderError } = await supabase.from("orders").insert({
      source: "website", status: "new", fulfillment_type: body.fulfillmentType, customer_id: customer.id,
      customer_name: customerName, customer_phone: digits, neighborhood_id: neighborhood?.id ?? null,
      neighborhood_name_snapshot: neighborhood?.name ?? null, delivery_fee: deliveryFee,
      address_line: body.fulfillmentType === "delivery" ? clean(body.addressLine, 160) : null,
      address_number: body.fulfillmentType === "delivery" ? clean(body.addressNumber, 30) : null,
      address_complement: clean(body.complement, 100) || null, reference_point: clean(body.referencePoint, 160) || null,
      subtotal, total, payment_method: body.paymentMethod, notes: clean(body.notes, 500) || null
    }).select("id,order_number").single();
    if (orderError) throw orderError;
    const { error: itemsError } = await supabase.from("order_items").insert(normalized.map(item => ({ ...item, order_id: order.id })));
    if (itemsError) throw itemsError;
    const { error: printError } = await supabase.from("printer_jobs").insert({ order_id: order.id, job_type: "new_order", status: "queued" });
    if (printError) console.error("Falha ao enfileirar impressão:", printError.message);
    return NextResponse.json({ ok: true, orderNumber: order.order_number, total }, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar pedido:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Não foi possível registrar o pedido." }, { status: 500 });
  }
}

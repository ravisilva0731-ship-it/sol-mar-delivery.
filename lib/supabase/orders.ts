export type PublicOrderItemInput = {
  /** One flavor for a regular pizza, or two flavors for half-and-half. */
  product_ids: string[];
  size_name: "Média" | "Grande";
  quantity: number;
  notes?: string;
};

export type PublicOrderPayload = {
  customer_name: string;
  customer_phone: string;
  fulfillment_type: "delivery" | "pickup";
  payment_method: "pix" | "cash" | "card";
  items: PublicOrderItemInput[];
  neighborhood_id?: string;
  address_line?: string;
  address_number?: string;
  address_complement?: string;
  reference_point?: string;
  cash_received?: number;
  notes?: string;
};

export type CreatedPublicOrder = {
  order_id: string;
  order_number: number;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: "new";
};

export async function createPublicOrder(
  payload: PublicOrderPayload,
): Promise<CreatedPublicOrder> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("A conexão com o serviço de pedidos não está configurada.");
  }

  const response = await fetch(
    `${url.replace(/\/$/, "")}/functions/v1/create-order`,
    {
      method: "POST",
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${publishableKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof body?.error === "string"
        ? body.error
        : "Não foi possível enviar o pedido. Tente novamente.",
    );
  }

  return body.order as CreatedPublicOrder;
}

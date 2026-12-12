"use client";

import { useEffect, useMemo, useState } from "react";
import { createPublicOrder, type PublicOrderPayload } from "../lib/supabase/orders";
import { fetchStoreCatalog, type StoreCatalog } from "../lib/supabase/catalog";

type Product = StoreCatalog["products"][number];
type CartLine = { product: Product; size: "Média" | "Grande"; quantity: number };
type Fulfillment = "delivery" | "pickup";
type Payment = "pix" | "cash" | "card";
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function Home() {
  const [catalog, setCatalog] = useState<StoreCatalog | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, "Média" | "Grande">>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [fulfillment, setFulfillment] = useState<Fulfillment>("delivery");
  const [payment, setPayment] = useState<Payment>("pix");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [neighborhoodId, setNeighborhoodId] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [addressNumber, setAddressNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [referencePoint, setReferencePoint] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [createdOrder, setCreatedOrder] = useState<{ order_number: number; total: number } | null>(null);

  useEffect(() => {
    let active = true;
    fetchStoreCatalog()
      .then((data) => { if (active) { setCatalog(data); setCatalogError(""); } })
      .catch((error: unknown) => { if (active) setCatalogError(error instanceof Error ? error.message : "Não foi possível carregar o cardápio."); })
      .finally(() => { if (active) setLoadingCatalog(false); });
    return () => { active = false; };
  }, []);

  const products = catalog?.products ?? [];
  const categories = catalog?.categories ?? [];
  const neighborhoods = catalog?.neighborhoods ?? [];
  const acceptingOrders = Boolean(catalog?.store?.accepting_orders);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => {
    const price = item.product.sizes.find((size) => size.size_name === item.size)?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);
  const selectedNeighborhood = neighborhoods.find((item) => item.id === neighborhoodId) ?? neighborhoods[0] ?? null;
  const deliveryFee = fulfillment === "delivery" ? Number(selectedNeighborhood?.delivery_fee ?? 0) : 0;
  const total = subtotal + deliveryFee;

  const filtered = useMemo(() => products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category_id === activeCategory;
    const query = search.trim().toLocaleLowerCase("pt-BR");
    const matchesSearch = !query || (product.name + " " + (product.description ?? "")).toLocaleLowerCase("pt-BR").includes(query);
    return matchesCategory && matchesSearch;
  }), [products, activeCategory, search]);

  function add(product: Product) {
    const availableSizes = product.sizes.filter((size) => size.size_name === "Média" || size.size_name === "Grande");
    if (!availableSizes.length) { setFeedback("Este item ainda não possui um tamanho disponível para venda online."); return; }
    const selected = selectedSizes[product.id] ?? availableSizes[0].size_name;
    const size = availableSizes.some((item) => item.size_name === selected) ? selected : availableSizes[0].size_name;
    setCart((current) => {
      const found = current.find((line) => line.product.id === product.id && line.size === size);
      return found
        ? current.map((line) => line === found ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { product, size, quantity: 1 }];
    });
    setFeedback(product.name + " adicionado à sacola.");
    setCartOpen(true);
  }

  function changeQuantity(index: number, delta: number) {
    setCart((current) => current.map((line, i) => i === index ? { ...line, quantity: line.quantity + delta } : line).filter((line) => line.quantity > 0));
  }

  async function submitOrder() {
    setFeedback("");
    if (!catalog || !acceptingOrders) { setFeedback("A loja está fechada para novos pedidos no momento."); return; }
    if (!customerName.trim() || customerPhone.replace(/\\D/g, "").length < 10) { setFeedback("Informe seu nome e um WhatsApp válido."); return; }
    if (fulfillment === "delivery" && (!selectedNeighborhood || !addressLine.trim() || !addressNumber.trim())) { setFeedback("Informe o bairro, a rua e o número para entrega."); return; }
    if (!cart.length) { setFeedback("Adicione pelo menos um produto à sacola."); return; }
    const received = cashReceived.trim() ? Number(cashReceived.replace(",", ".")) : total;
    if (payment === "cash" && (!Number.isFinite(received) || received < total)) { setFeedback("O valor informado para troco precisa ser igual ou maior que o total."); return; }
    const payload: PublicOrderPayload = {
      customer_name: customerName.trim(),
      customer_phone: customerPhone.replace(/\\D/g, ""),
      fulfillment_type: fulfillment,
      payment_method: payment,
      items: cart.map((line) => ({ product_ids: [line.product.id], size_name: line.size, quantity: line.quantity })),
      ...(fulfillment === "delivery" ? {
        neighborhood_id: selectedNeighborhood!.id,
        address_line: addressLine.trim(),
        address_number: addressNumber.trim(),
        address_complement: complement.trim(),
        reference_point: referencePoint.trim(),
      } : {}),
      ...(payment === "cash" ? { cash_received: received } : {}),
      notes: orderNotes.trim(),
    };
    setSubmitting(true);
    try {
      const order = await createPublicOrder(payload);
      setCreatedOrder({ order_number: order.order_number, total: order.total });
      setCart([]);
      setFeedback("");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Não foi possível enviar o pedido. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="food-page">
    <div className="food-topline">🍕 <b>SOL & MAR PIZZARIA</b><span>Seu universo de sabor começa aqui</span></div>
    <header className="food-header">
      <a className="food-logo" href="#"><span className="food-logo-mark">S<span>&</span>M</span><span><b>SOL & MAR</b><small>PIZZARIA</small></span></a>
      <div className="food-header-info"><span>📍 <b>Peça sem sair de casa</b></span><small>Entrega calculada pelo seu bairro</small></div>
      <button className="food-cart-button" onClick={() => setCartOpen(true)}>🛍 <span>Minha sacola</span><b>{totalItems}</b></button>
    </header>

    <section className="food-store-cover">
      <div className="food-cover-image"><div className="food-cover-art">🍕</div></div>
      <div className="food-store-profile">
        <div className="food-store-avatar">S<span>&</span>M</div>
        <div className="food-profile-copy">
          <span className="food-profile-kicker">CARDÁPIO DIGITAL</span>
          <h1>{catalog?.store?.name ?? "Sol & Mar Pizzaria"}</h1>
          <p>Pizza boa é aquela que reúne todo mundo. 🍕</p>
          <div className="food-profile-meta"><span className={acceptingOrders ? "food-store-status is-open" : "food-store-status"}>{acceptingOrders ? "● Recebendo pedidos" : "● Pedidos fechados no momento"}</span><i/><span>🛵 Entrega por bairro</span><i/><span>💳 PIX e pagamento na entrega</span></div>
        </div>
      </div>
    </section>

    <section className="food-promo"><div><span>🍕 SOL & MAR PIZZARIA</span><h2>Uma pizza quentinha<br/>para compartilhar!</h2><p>Escolha seus sabores favoritos no cardápio.</p></div><a href="#cardapio">VER CARDÁPIO <b>→</b></a></section>

    <section className="food-menu" id="cardapio">
      <div className="food-menu-heading"><div><span className="food-eyebrow">PEÇA ONLINE</span><h2>Nosso cardápio</h2><p>Preços e tamanhos carregados diretamente do cadastro da pizzaria.</p></div><div className="food-count">{loadingCatalog ? "Carregando..." : products.length + " produtos"}</div></div>
      <label className="food-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar no cardápio..."/></label>
      <div className="food-categories">
        <button className={activeCategory === "all" ? "active" : ""} onClick={() => setActiveCategory("all")}>🍽️ Todos</button>
        {categories.map((category) => <button key={category.id} className={activeCategory === category.id ? "active" : ""} onClick={() => setActiveCategory(category.id)}>{category.name}</button>)}
      </div>
      <div className="food-section-title"><h3>🍕 Sabores da casa</h3><span>{filtered.length} opções disponíveis</span></div>
      {loadingCatalog ? <div className="food-no-results">Carregando o cardápio atualizado...</div>
        : catalogError ? <div className="food-no-results">{catalogError}</div>
        : filtered.length === 0 ? <div className="food-no-results">Não encontramos produtos nesta categoria.</div>
        : <div className="food-product-grid">{filtered.map((product) => {
          const sizes = product.sizes.filter((size) => size.size_name === "Média" || size.size_name === "Grande");
          const currentSize = selectedSizes[product.id] ?? sizes[0]?.size_name ?? "Grande";
          const currentPrice = sizes.find((size) => size.size_name === currentSize)?.price ?? 0;
          return <article className="food-product" key={product.id}>
            <div className="food-product-photo">{product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy"/> : <div className="food-product-placeholder">🍕</div>}<span className="food-product-tag">SOL & MAR</span></div>
            <div className="food-product-body"><div className="food-product-name"><h4>{product.name}</h4></div><p>{product.description || "Preparado na hora, com ingredientes selecionados."}</p><div className="food-price-from">Preço <b>{money(currentPrice)}</b></div>
              <div className="food-product-buy"><label><small>ESCOLHA O TAMANHO</small><select aria-label={"Tamanho de " + product.name} value={currentSize} onChange={(event) => setSelectedSizes((state) => ({ ...state, [product.id]: event.target.value as "Média" | "Grande" }))}>{sizes.map((size) => <option key={size.id} value={size.size_name}>{size.size_name} — {money(size.price)}</option>)}</select></label><button disabled={!acceptingOrders || !sizes.length} onClick={() => add(product)}><span>+</span> Adicionar</button></div>
            </div>
          </article>;
        })}</div>}
      <p className="food-menu-footnote">Os valores e a disponibilidade são consultados no cadastro atual da Sol & Mar.</p>
    </section>

    <section className="food-bottom-banner"><div><span>SOL & MAR PIZZARIA</span><h2>Seu universo de sabor<br/><em>em cada pedaço.</em></h2></div><a href="#cardapio">ESCOLHER MINHA PIZZA →</a></section>
    <footer className="food-footer"><div className="food-logo"><span className="food-logo-mark">S<span>&</span>M</span><span><b>SOL & MAR</b><small>PIZZARIA</small></span></div><p>Seu universo de sabor começa aqui.</p><small>© {new Date().getFullYear()} Sol & Mar Pizzaria</small></footer>

    {totalItems > 0 && !cartOpen && <button className="food-floating-cart" onClick={() => setCartOpen(true)}>🛍 Ver sacola <b>{totalItems} {totalItems === 1 ? "item" : "itens"}</b><strong>{money(subtotal)}</strong></button>}

    {cartOpen && <div className="food-overlay" onClick={() => setCartOpen(false)}><aside className="food-cart-panel" onClick={(event) => event.stopPropagation()}>
      <div className="food-cart-head"><div><small>SEU PEDIDO</small><h2>Minha sacola 🛍</h2></div><button onClick={() => setCartOpen(false)}>×</button></div>
      {createdOrder ? <div className="food-order-success"><span>✓</span><h3>Pedido recebido!</h3><p>Seu número de pedido é <b>#{createdOrder.order_number}</b>.</p><strong>{money(createdOrder.total)}</strong><button className="food-primary food-checkout" onClick={() => { setCreatedOrder(null); setCartOpen(false); }}>VOLTAR AO CARDÁPIO</button></div>
      : cart.length === 0 ? <div className="food-empty"><span>🛒</span><b>Sua sacola está vazia</b><p>Adicione uma pizza para começar seu pedido.</p></div>
      : <>
        <div className="food-cart-lines">{cart.map((item, index) => {
          const price = item.product.sizes.find((size) => size.size_name === item.size)?.price ?? 0;
          return <div className="food-cart-line" key={item.product.id + item.size}><div><b>{item.product.name}</b><small>{item.size} · {money(price)}</small></div><div className="food-qty"><button onClick={() => changeQuantity(index, -1)}>−</button><b>{item.quantity}</b><button onClick={() => changeQuantity(index, 1)}>+</button></div></div>;
        })}</div>
        <div className="food-checkout-form">
          <h3>Dados para entrega</h3>
          <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Seu nome completo"/>
          <input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="WhatsApp com DDD" inputMode="tel"/>
          <div className="food-choice-row"><button className={fulfillment === "delivery" ? "selected" : ""} onClick={() => setFulfillment("delivery")}>🛵 Entrega</button><button className={fulfillment === "pickup" ? "selected" : ""} onClick={() => setFulfillment("pickup")}>🏠 Retirada</button></div>
          {fulfillment === "delivery" && <>
            <select value={neighborhoodId || selectedNeighborhood?.id || ""} onChange={(event) => setNeighborhoodId(event.target.value)}><option value="">Selecione seu bairro</option>{neighborhoods.map((neighborhood) => <option key={neighborhood.id} value={neighborhood.id}>{neighborhood.name} — {money(neighborhood.delivery_fee)}</option>)}</select>
            <input value={addressLine} onChange={(event) => setAddressLine(event.target.value)} placeholder="Rua / Avenida"/>
            <input value={addressNumber} onChange={(event) => setAddressNumber(event.target.value)} placeholder="Número"/>
            <input value={complement} onChange={(event) => setComplement(event.target.value)} placeholder="Complemento (opcional)"/>
            <input value={referencePoint} onChange={(event) => setReferencePoint(event.target.value)} placeholder="Ponto de referência (opcional)"/>
          </>}
          <h3>Forma de pagamento</h3>
          <div className="food-choice-row"><button className={payment === "pix" ? "selected" : ""} onClick={() => setPayment("pix")}>PIX</button><button className={payment === "cash" ? "selected" : ""} onClick={() => setPayment("cash")}>Dinheiro</button><button className={payment === "card" ? "selected" : ""} onClick={() => setPayment("card")}>Cartão</button></div>
          {payment === "cash" && <input value={cashReceived} onChange={(event) => setCashReceived(event.target.value)} placeholder="Troco para quanto? (opcional)" inputMode="decimal"/>}
          <textarea value={orderNotes} onChange={(event) => setOrderNotes(event.target.value)} placeholder="Observações do pedido (opcional)"/>
        </div>
        <div className="food-total"><span>Subtotal</span><b>{money(subtotal)}</b></div>
        <div className="food-total"><span>Taxa de entrega</span><b>{fulfillment === "delivery" ? money(deliveryFee) : "Grátis"}</b></div>
        <div className="food-total food-grand-total"><span>Total</span><b>{money(total)}</b></div>
        {!acceptingOrders && <div className="food-checkout-note">A loja está temporariamente fechada para novos pedidos. O cardápio está disponível para consulta.</div>}
        {feedback && <p className="food-message" role="alert">{feedback}</p>}
        <button className="food-primary food-checkout" disabled={!acceptingOrders || submitting} onClick={submitOrder}>{submitting ? "ENVIANDO..." : acceptingOrders ? "CONFIRMAR PEDIDO · " + money(total) : "PEDIDOS TEMPORARIAMENTE FECHADOS"}</button>
      </>}
    </aside></div>}
  </main>;
}

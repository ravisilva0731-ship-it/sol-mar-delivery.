"use client";

import { useEffect, useMemo, useState } from "react";
import { createPublicOrder, type PublicOrderPayload } from "../lib/supabase/orders";
import { fetchStoreCatalog, type StoreCatalog } from "../lib/supabase/catalog";

type Product = StoreCatalog["products"][number];
type CartLine = { product: Product; size: "Média" | "Grande"; quantity: number };
type Fulfillment = "delivery" | "pickup";
type Payment = "pix" | "cash" | "card";
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const categoryIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("trad")) return "♨";
  if (n.includes("especial")) return "♙";
  if (n.includes("meio")) return "◷";
  if (n.includes("calzone")) return "⚒";
  if (n.includes("doce")) return "♡";
  if (n.includes("bebida")) return "☕";
  return "✦";
};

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
  const [activeNav, setActiveNav] = useState("inicio");
  const [hoursOpen, setHoursOpen] = useState(false);
  const [adminNotice, setAdminNotice] = useState(false);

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
  const subtotal = cart.reduce((sum, item) => sum + (item.product.sizes.find((size) => size.size_name === item.size)?.price ?? 0) * item.quantity, 0);
  const selectedNeighborhood = neighborhoods.find((item) => item.id === neighborhoodId) ?? neighborhoods[0] ?? null;
  const deliveryFee = fulfillment === "delivery" ? Number(selectedNeighborhood?.delivery_fee ?? 0) : 0;
  const total = subtotal + deliveryFee;

  const filtered = useMemo(() => products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category_id === activeCategory;
    const query = search.trim().toLocaleLowerCase("pt-BR");
    return matchesCategory && (!query || (product.name + " " + (product.description ?? "")).toLocaleLowerCase("pt-BR").includes(query));
  }), [products, activeCategory, search]);

  function add(product: Product) {
    const sizes = product.sizes.filter((size) => size.size_name === "Média" || size.size_name === "Grande");
    if (!sizes.length) { setFeedback("Este item ainda não possui tamanho disponível para venda online."); setCartOpen(true); return; }
    const chosen = selectedSizes[product.id] ?? sizes[0].size_name;
    const size = sizes.some((item) => item.size_name === chosen) ? chosen : sizes[0].size_name;
    setCart((current) => {
      const found = current.find((line) => line.product.id === product.id && line.size === size);
      return found ? current.map((line) => line === found ? { ...line, quantity: line.quantity + 1 } : line) : [...current, { product, size, quantity: 1 }];
    });
    setFeedback("");
    setCartOpen(true);
  }

  function changeQuantity(index: number, delta: number) {
    setCart((current) => current.map((line, i) => i === index ? { ...line, quantity: line.quantity + delta } : line).filter((line) => line.quantity > 0));
  }

  async function submitOrder() {
    setFeedback("");
    if (!catalog || !acceptingOrders) { setFeedback("A loja está fechada para novos pedidos no momento."); return; }
    if (!customerName.trim() || customerPhone.replace(/\D/g, "").length < 10) { setFeedback("Informe seu nome e um WhatsApp válido."); return; }
    if (fulfillment === "delivery" && (!selectedNeighborhood || !addressLine.trim() || !addressNumber.trim())) { setFeedback("Informe bairro, rua e número para entrega."); return; }
    if (!cart.length) { setFeedback("Adicione pelo menos um produto à sacola."); return; }
    const received = cashReceived.trim() ? Number(cashReceived.replace(",", ".")) : total;
    if (payment === "cash" && (!Number.isFinite(received) || received < total)) { setFeedback("O valor para troco precisa ser igual ou maior que o total."); return; }
    const payload: PublicOrderPayload = {
      customer_name: customerName.trim(),
      customer_phone: customerPhone.replace(/\D/g, ""),
      fulfillment_type: fulfillment,
      payment_method: payment,
      items: cart.map((line) => ({ product_ids: [line.product.id], size_name: line.size, quantity: line.quantity })),
      ...(fulfillment === "delivery" ? { neighborhood_id: selectedNeighborhood!.id, address_line: addressLine.trim(), address_number: addressNumber.trim(), address_complement: complement.trim(), reference_point: referencePoint.trim() } : {}),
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
    } finally { setSubmitting(false); }
  }

  function goMenu() {
    setActiveNav("cardapio");
    document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
  }

  return <main className="sm-app">
    <div className="sm-topbar"><span>●</span> SOL & MAR PIZZARIA <i>FORNO A LENHA · ARTESANAL</i></div>
    <header className="sm-header">
      <div className="sm-brand"><span className="sm-brand-mark">S<span>&</span>M</span><div><b>SOL & MAR</b><small>PIZZARIA</small></div></div>
      <div className={acceptingOrders ? "sm-open" : "sm-closed"}><span/> {acceptingOrders ? "Aberto" : "Fechado"}</div>
      <button className="sm-header-cart" onClick={() => setCartOpen(true)} aria-label="Abrir sacola">♧ {totalItems > 0 && <b>{totalItems}</b>}</button>
    </header>

    <section className="sm-hero">
      <div className="sm-hero-copy">
        <span className="sm-kicker">FORNO A LENHA · ARTESANAL</span>
        <h1>CARDÁPIO<br/><em>SOL & MAR</em></h1>
        <p>Sabor e qualidade em cada fatia!</p>
        <div className="sm-hero-actions">
          <button onClick={goMenu}>VER CARDÁPIO <span>→</span></button>
          <a href="https://wa.me/5588994502037" target="_blank" rel="noreferrer">◉ <span>(88) 99450-2037</span></a>
        </div>
      </div>
      <div className="sm-hero-pizza">{products.find((item) => item.image_url)?.image_url ? <img src={products.find((item) => item.image_url)!.image_url!} alt="Pizza artesanal Sol & Mar"/> : <div className="sm-hero-pizza-placeholder">🍕</div>}</div>
    </section>

    <section className="sm-catalog" id="cardapio">
      <label className="sm-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar pizza, calzone ou bebida..."/></label>
      <div className="sm-category-strip">
        <button className={activeCategory === "all" ? "selected" : ""} onClick={() => setActiveCategory("all")}><span>♨</span><small>Todos</small></button>
        {categories.map((category) => <button key={category.id} className={activeCategory === category.id ? "selected" : ""} onClick={() => setActiveCategory(category.id)}><span>{categoryIcon(category.name)}</span><small>{category.name}</small></button>)}
      </div>
      <div className="sm-list-heading"><div><h2>{activeCategory === "all" ? "CARDÁPIO COMPLETO" : categories.find((item) => item.id === activeCategory)?.name.toUpperCase()}</h2><b>( MÉDIA | GRANDE )</b></div><span>◷ Hoje: 18:00 às 23:59</span></div>
      {loadingCatalog ? <div className="sm-empty">Carregando nosso cardápio...</div> : catalogError ? <div className="sm-empty">{catalogError}</div> : filtered.length === 0 ? <div className="sm-empty">Não encontramos produtos nesta categoria.</div> :
        <div className="sm-product-list">{filtered.map((product, index) => {
          const sizes = product.sizes.filter((size) => size.size_name === "Média" || size.size_name === "Grande");
          const medium = sizes.find((size) => size.size_name === "Média");
          const large = sizes.find((size) => size.size_name === "Grande");
          const currentSize = selectedSizes[product.id] ?? (medium ? "Média" : "Grande");
          const image = product.image_url || products.find((item) => item.image_url)?.image_url || "";
          return <article className="sm-product" key={product.id}>
            <div className="sm-product-image">{image ? <img src={image} alt={product.name} loading="lazy"/> : <span>🍕</span>}</div>
            <div className="sm-product-info">
              <h3>{product.name}</h3>
              <p>{product.description || "Ingredientes selecionados e preparo artesanal."}</p>
              <strong>{medium ? money(medium.price) : "—"} <i>|</i> {large ? money(large.price) : "—"}</strong>
              <small>Média | Grande</small>
              <div className="sm-product-actions">
                <select aria-label={"Tamanho de " + product.name} value={currentSize} onChange={(event) => setSelectedSizes((state) => ({ ...state, [product.id]: event.target.value as "Média" | "Grande" }))}>
                  {sizes.map((size) => <option key={size.id} value={size.size_name}>{size.size_name}</option>)}
                </select>
                <button disabled={!sizes.length} onClick={() => add(product)}>+</button>
              </div>
            </div>
          </article>;
        })}</div>}
      <p className="sm-source-note">Preços atualizados diretamente com a pizzaria.</p>
    </section>

    <section className="sm-hours"><div><span>HORÁRIO DE FUNCIONAMENTO</span><h2>Uma pausa para<br/>um sabor especial.</h2><p>Consulte nossos horários antes de fazer seu pedido.</p></div><button onClick={() => setHoursOpen(true)}>VER HORÁRIOS →</button></section>
    <footer className="sm-footer"><span className="sm-brand-mark">S<span>&</span>M</span><div><b>SOL & MAR PIZZARIA</b><small>Seu universo de sabor começa aqui.</small></div><a href="https://wa.me/5588994502037">WhatsApp</a></footer>

    <nav className="sm-bottom-nav">
      <button className={activeNav === "inicio" ? "active" : ""} onClick={() => { setActiveNav("inicio"); window.scrollTo({ top: 0, behavior: "smooth" }); }}><span>⌂</span><small>Início</small></button>
      <button className={activeNav === "cardapio" ? "active" : ""} onClick={goMenu}><span>⚒</span><small>Cardápio</small></button>
      <button className="sm-nav-bag" onClick={() => setCartOpen(true)}><span>▣{totalItems > 0 && <b>{totalItems}</b>}</span><small>Sacola</small></button>
      <button className={activeNav === "horarios" ? "active" : ""} onClick={() => { setActiveNav("horarios"); setHoursOpen(true); }}><span>◷</span><small>Horários</small></button>
      <button onClick={() => setAdminNotice(true)}><span>♙</span><small>Admin</small></button>
    </nav>

    {hoursOpen && <div className="sm-modal-backdrop" onClick={() => setHoursOpen(false)}><section className="sm-modal" onClick={(event) => event.stopPropagation()}><button className="sm-modal-close" onClick={() => setHoursOpen(false)}>×</button><span>FUNCIONAMENTO</span><h2>Horários da Sol & Mar</h2><p>Consulte a disponibilidade pelo WhatsApp antes de realizar seu pedido.</p><button className="sm-primary" onClick={() => window.open("https://wa.me/5588994502037", "_blank")}>FALAR PELO WHATSAPP</button></section></div>}
    {adminNotice && <div className="sm-modal-backdrop" onClick={() => setAdminNotice(false)}><section className="sm-modal" onClick={(event) => event.stopPropagation()}><button className="sm-modal-close" onClick={() => setAdminNotice(false)}>×</button><span>ÁREA RESTRITA</span><h2>Painel administrativo</h2><p>O acesso administrativo será liberado após a conclusão e validação dos módulos internos. Não existe senha de demonstração nesta versão.</p><button className="sm-primary" onClick={() => setAdminNotice(false)}>ENTENDI</button></section></div>}

    {cartOpen && <div className="sm-cart-backdrop" onClick={() => setCartOpen(false)}><aside className="sm-cart" onClick={(event) => event.stopPropagation()}>
      <header className="sm-cart-header"><div><small>SUA ESCOLHA</small><h2>Minha sacola</h2></div><button onClick={() => setCartOpen(false)}>×</button></header>
      {createdOrder ? <div className="sm-order-success"><span>✓</span><h3>Pedido recebido!</h3><p>Número do pedido <b>#{createdOrder.order_number}</b></p><strong>{money(createdOrder.total)}</strong><button className="sm-primary" onClick={() => { setCreatedOrder(null); setCartOpen(false); }}>VOLTAR AO CARDÁPIO</button></div>
      : cart.length === 0 ? <div className="sm-empty">Sua sacola está vazia. Escolha uma pizza para começar.</div>
      : <>
        <div className="sm-cart-items">{cart.map((item, index) => {
          const price = item.product.sizes.find((size) => size.size_name === item.size)?.price ?? 0;
          return <div className="sm-cart-line" key={item.product.id + item.size}><div><b>{item.product.name}</b><small>{item.size} · {money(price)}</small></div><div className="sm-quantity"><button onClick={() => changeQuantity(index, -1)}>−</button><b>{item.quantity}</b><button onClick={() => changeQuantity(index, 1)}>+</button></div></div>;
        })}</div>
        <div className="sm-checkout">
          <h3>Seus dados</h3>
          <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Nome completo"/>
          <input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="WhatsApp com DDD" inputMode="tel"/>
          <div className="sm-choice"><button className={fulfillment === "delivery" ? "selected" : ""} onClick={() => setFulfillment("delivery")}>🛵 Entrega</button><button className={fulfillment === "pickup" ? "selected" : ""} onClick={() => setFulfillment("pickup")}>Retirada</button></div>
          {fulfillment === "delivery" && <><select value={neighborhoodId || selectedNeighborhood?.id || ""} onChange={(event) => setNeighborhoodId(event.target.value)}><option value="">Selecione o bairro</option>{neighborhoods.map((n) => <option key={n.id} value={n.id}>{n.name} — {money(n.delivery_fee)}</option>)}</select><input value={addressLine} onChange={(event) => setAddressLine(event.target.value)} placeholder="Rua / Avenida"/><input value={addressNumber} onChange={(event) => setAddressNumber(event.target.value)} placeholder="Número"/><input value={complement} onChange={(event) => setComplement(event.target.value)} placeholder="Complemento (opcional)"/><input value={referencePoint} onChange={(event) => setReferencePoint(event.target.value)} placeholder="Ponto de referência (opcional)"/></>}
          <h3>Pagamento</h3><div className="sm-choice"><button className={payment === "pix" ? "selected" : ""} onClick={() => setPayment("pix")}>PIX</button><button className={payment === "cash" ? "selected" : ""} onClick={() => setPayment("cash")}>Dinheiro</button><button className={payment === "card" ? "selected" : ""} onClick={() => setPayment("card")}>Cartão</button></div>
          {payment === "cash" && <input value={cashReceived} onChange={(event) => setCashReceived(event.target.value)} placeholder="Troco para quanto?" inputMode="decimal"/>}
          <textarea value={orderNotes} onChange={(event) => setOrderNotes(event.target.value)} placeholder="Observações do pedido (opcional)"/>
        </div>
        <div className="sm-total"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="sm-total"><span>Entrega</span><b>{fulfillment === "delivery" ? money(deliveryFee) : "Grátis"}</b></div><div className="sm-total grand"><span>Total</span><b>{money(total)}</b></div>
        {!acceptingOrders && <p className="sm-closed-note">A loja está fechada para novos pedidos. Você pode consultar o cardápio normalmente.</p>}
        {feedback && <p className="sm-feedback">{feedback}</p>}
        <button className="sm-primary sm-submit" disabled={!acceptingOrders || submitting} onClick={submitOrder}>{submitting ? "ENVIANDO..." : acceptingOrders ? "CONFIRMAR PEDIDO · " + money(total) : "PEDIDOS FECHADOS NO MOMENTO"}</button>
      </>}
    </aside></div>}
  </main>;
}

"use client";

import { useMemo, useState } from "react";

type Product = { id: string; name: string; description: string; prices: { size: string; price: number }[] };
type CartLine = { product: Product; size: string; quantity: number };
const products: Product[] = [
  { id: "sertaneja-requeijao", name: "Sertaneja com requeijão", description: "Uma combinação cremosa e cheia de sabor.", prices: [{size:"Média",price:33},{size:"Grande",price:47}] },
  { id: "sertaneja", name: "Sertaneja", description: "Sabor especial para compartilhar.", prices: [{size:"Média",price:32},{size:"Grande",price:44}] },
  { id: "calabresa", name: "Calabresa", description: "Clássica, saborosa e irresistível.", prices: [{size:"Média",price:29},{size:"Grande",price:40}] },
  { id: "frango-milho", name: "Frango com milho", description: "Frango e milho em uma combinação deliciosa.", prices: [{size:"Média",price:28},{size:"Grande",price:42}] },
  { id: "mista", name: "Mista", description: "Uma mistura de sabores para matar a fome.", prices: [{size:"Grande",price:42}] },
  { id: "portuguesa", name: "Portuguesa", description: "Uma das favoritas da casa.", prices: [{size:"Média",price:30},{size:"Grande",price:42}] },
  { id: "frango-cremoso", name: "Frango cremoso", description: "Cremosidade e muito sabor em cada fatia.", prices: [{size:"Média",price:30},{size:"Grande",price:43}] }
];
const money = (value: number) => value.toLocaleString("pt-BR", { style:"currency", currency:"BRL" });

export default function Home() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selected, setSelected] = useState<Record<string,string>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [message, setMessage] = useState("");
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.product.prices.find(p => p.size === item.size)!.price * item.quantity, 0), [cart]);
  function add(product: Product) {
    const size = selected[product.id] || product.prices[0].size;
    setCart(current => {
      const found = current.find(i => i.product.id === product.id && i.size === size);
      return found ? current.map(i => i === found ? {...i, quantity:i.quantity+1} : i) : [...current,{product,size,quantity:1}];
    });
    setMessage(product.name + " adicionado à sacola.");
    setCartOpen(true);
  }
  function changeQty(index:number, delta:number) {
    setCart(current => current.map((item,i) => i===index ? {...item,quantity:item.quantity+delta} : item).filter(item=>item.quantity>0));
  }
  return <main>
    <div className="topline">FEITO COM CARINHO • ASSADO NA HORA</div>
    <header className="header wrap">
      <a className="brand" href="#"><span className="brand-mark">S<span>&</span>M</span><span><b>SOL & MAR</b><small>PIZZARIA</small></span></a>
      <nav><a href="#cardapio">Cardápio</a><a href="#sobre">A casa</a></nav>
      <button className="cart-button" onClick={()=>setCartOpen(true)}>Sacola <span>{totalItems}</span></button>
    </header>
    <section className="hero wrap">
      <div className="hero-copy"><span className="eyebrow">SUA PIZZA, SEU MOMENTO</span><h1>O sabor que<br/><em>reúne todo mundo.</em></h1><p>Escolha sua pizza favorita e aproveite cada pedaço. A Sol & Mar prepara tudo com carinho para você.</p><a className="primary" href="#cardapio">Ver cardápio <span>↗</span></a><div className="hero-note"><span className="dot"/> Cardápio digital • Peça pelo celular</div></div>
      <div className="hero-art"><div className="sun-disc"/><div className="pizza-plate"><div className="pizza"><i/><i/><i/><i/><i/><i/><i/><i/></div></div><div className="art-tag">SOL & MAR<br/><b>DESDE SEMPRE, COM SABOR.</b></div></div>
    </section>
    <section className="menu-section" id="cardapio"><div className="wrap">
      <div className="section-heading"><div><span className="eyebrow">ESCOLHA A SUA</span><h2>Nosso cardápio<span>.</span></h2></div><p>Receitas para deixar seu dia mais gostoso.</p></div>
      <div className="menu-grid">{products.map(product=><article className="product-card" key={product.id}>
        <div className={"product-art art-"+product.id}><div className="mini-pizza"><span/><span/><span/><span/><span/></div><small>SOL & MAR</small></div>
        <div className="product-info"><h3>{product.name}</h3><p>{product.description}</p><div className="product-bottom"><div className="price-select"><label htmlFor={"size-"+product.id}>Tamanho</label><select id={"size-"+product.id} value={selected[product.id] || product.prices[0].size} onChange={e=>setSelected(s=>({...s,[product.id]:e.target.value}))}>{product.prices.map(p=><option key={p.size} value={p.size}>{p.size} · {money(p.price)}</option>)}</select></div><button className="add-button" onClick={()=>add(product)} aria-label={"Adicionar "+product.name}>+</button></div></div>
      </article>)}</div>
      <p className="menu-footnote">Preços cadastrados conforme informações recebidas. A pizza Mista está disponível somente no tamanho Grande neste cadastro.</p>
    </div></section>
    <section className="about wrap" id="sobre"><div className="about-stamp">S&M</div><div><span className="eyebrow">SOL & MAR PIZZARIA</span><h2>Mais que pizza.<br/><em>Um motivo para reunir.</em></h2><p>Escolha seus sabores, monte sua sacola e acompanhe as próximas novidades da nossa casa.</p></div><div className="about-side">SABOR<br/>QUE FICA<br/><b>NA MEMÓRIA.</b></div></section>
    <footer><div className="wrap footer-inner"><a className="brand footer-brand" href="#"><span className="brand-mark">S<span>&</span>M</span><span><b>SOL & MAR</b><small>PIZZARIA</small></span></a><span>Seu universo de sabor começa aqui.</span><small>© {new Date().getFullYear()} Sol & Mar Pizzaria</small></div></footer>
    {cartOpen && <div className="overlay" onClick={()=>setCartOpen(false)}><aside className="cart-panel" onClick={e=>e.stopPropagation()}><div className="cart-head"><div><span className="eyebrow">SEU PEDIDO</span><h2>Sua sacola</h2></div><button className="close" onClick={()=>setCartOpen(false)}>×</button></div>
      {cart.length===0 ? <div className="empty-cart">Sua sacola está vazia.<br/>Escolha uma pizza para começar.</div> : <><div className="cart-lines">{cart.map((item,index)=><div className="cart-line" key={item.product.id+item.size}><div><b>{item.product.name}</b><small>{item.size} · {money(item.product.prices.find(p=>p.size===item.size)!.price)}</small></div><div className="qty"><button onClick={()=>changeQty(index,-1)}>−</button><span>{item.quantity}</span><button onClick={()=>changeQty(index,1)}>+</button></div></div>)}</div><div className="cart-total"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="checkout-notice">A sacola está pronta. O recebimento de pedidos online ainda está em fase de configuração; a pizzaria precisa liberar essa função antes de finalizar pelo site.</div><button className="primary full" onClick={()=>setMessage("Pedidos online ainda não estão liberados. Entre em contato diretamente com a pizzaria.")}>Continuar <span>→</span></button></>}
      {message && <p className="toast">{message}</p>}
    </aside></div>}
  </main>;
}

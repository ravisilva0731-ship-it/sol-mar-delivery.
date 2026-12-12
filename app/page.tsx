"use client";

import { useMemo, useState } from "react";

type Product = { id: string; name: string; description: string; prices: { size: string; price: number }[]; image: string; tag?: string };
type CartLine = { product: Product; size: string; quantity: number };
const products: Product[] = [
  { id: "sertaneja-requeijao", name: "Sertaneja com requeijão", description: "Uma combinação cremosa e cheia de personalidade.", prices: [{size:"Média",price:33},{size:"Grande",price:47}], image:"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=1000&q=85", tag:"Mais cremosa" },
  { id: "sertaneja", name: "Sertaneja", description: "Sabor especial para compartilhar.", prices: [{size:"Média",price:32},{size:"Grande",price:44}], image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=85" },
  { id: "calabresa", name: "Calabresa", description: "A clássica que nunca decepciona.", prices: [{size:"Média",price:29},{size:"Grande",price:40}], image:"https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=1000&q=85", tag:"Clássica" },
  { id: "frango-milho", name: "Frango com milho", description: "Uma combinação querida, cremosa e saborosa.", prices: [{size:"Média",price:28},{size:"Grande",price:42}], image:"https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=1000&q=85" },
  { id: "mista", name: "Mista", description: "Uma mistura de sabores para matar a fome.", prices: [{size:"Grande",price:42}], image:"https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=1000&q=85" },
  { id: "portuguesa", name: "Portuguesa", description: "Uma das favoritas da casa.", prices: [{size:"Média",price:30},{size:"Grande",price:42}], image:"https://images.unsplash.com/photo-1595708684082-a173bb3a06c5?auto=format&fit=crop&w=1000&q=85" },
  { id: "frango-cremoso", name: "Frango cremoso", description: "Cremosidade e muito sabor em cada pedaço.", prices: [{size:"Média",price:30},{size:"Grande",price:43}], image:"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=85", tag:"Cremosa" }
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
    <div className="announcement">SOL & MAR PIZZARIA <span>•</span> FEITA PARA COMPARTILHAR</div>
    <header className="site-header wrap">
      <a className="brand" href="#" aria-label="Sol e Mar Pizzaria início"><span className="brand-symbol">S<span>&</span>M</span><span className="brand-name">SOL & MAR<small>P I Z Z A R I A</small></span></a>
      <nav className="desktop-nav"><a href="#cardapio">Cardápio</a><a href="#sobre">Nossa casa</a></nav>
      <button className="cart-button" onClick={()=>setCartOpen(true)}><span className="bag-icon">▱</span> Minha sacola <b>{totalItems}</b></button>
    </header>

    <section className="hero wrap">
      <div className="hero-copy">
        <span className="kicker"><i/> UMA BOA PIZZA MUDA A NOITE</span>
        <h1>Seu momento<br/>merece <em>uma pizza</em><br/>de verdade.</h1>
        <p>Escolha seu sabor favorito e aproveite. A Sol & Mar é o ponto de encontro de quem gosta de comer bem.</p>
        <a className="hero-cta" href="#cardapio">ESCOLHER MINHA PIZZA <span>↗</span></a>
        <div className="hero-trust"><span>✦</span> Cardápio digital <b/> Fácil de escolher pelo celular</div>
      </div>
      <div className="hero-photo">
        <img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=90" alt="Pizza artesanal recém-assada" />
        <div className="photo-label"><span>UM PEDAÇO</span><strong>DE FELICIDADE.</strong></div>
        <div className="photo-number">S&M <span>01 / 07</span></div>
      </div>
    </section>

    <section className="menu-section" id="cardapio"><div className="wrap">
      <div className="menu-intro"><div><span className="section-kicker">ESCOLHA COM CALMA. PEÇA COM VONTADE.</span><h2>O nosso <em>cardápio.</em></h2></div><p>Sabores preparados para transformar<br/>qualquer momento em ocasião especial.</p></div>
      <div className="menu-toolbar"><span>AS FAVORITAS DA CASA</span><span>{products.length} SABORES DISPONÍVEIS</span></div>
      <div className="menu-grid">{products.map((product,index)=><article className="product-card" key={product.id}>
        <div className="product-image"><img src={product.image} alt={"Pizza "+product.name} loading="lazy"/>{product.tag && <span className="product-tag">{product.tag}</span>}<span className="product-index">0{index+1}</span></div>
        <div className="product-info"><div className="product-title-row"><h3>{product.name}</h3><span className="product-spark">✳</span></div><p>{product.description}</p><div className="product-actions"><label className="size-picker"><span>TAMANHO</span><select aria-label={"Tamanho da pizza "+product.name} value={selected[product.id] || product.prices[0].size} onChange={e=>setSelected(s=>({...s,[product.id]:e.target.value}))}>{product.prices.map(p=><option key={p.size} value={p.size}>{p.size} · {money(p.price)}</option>)}</select></label><button className="add-button" onClick={()=>add(product)} aria-label={"Adicionar "+product.name+" à sacola"}>＋</button></div></div>
      </article>)}</div>
      <p className="menu-note">Os valores exibidos correspondem aos tamanhos cadastrados. A pizza Mista está disponível somente no tamanho Grande.</p>
    </div></section>

    <section className="about wrap" id="sobre"><div className="about-image"><img src="https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=1000&q=85" alt="Pizza servida à mesa"/></div><div className="about-copy"><span className="section-kicker">A SOL & MAR É ASSIM</span><h2>Feita para reunir.<br/><em>Feita para você.</em></h2><p>Tem coisa melhor do que dividir uma pizza com quem a gente gosta? Escolha seus sabores e faça desse momento mais gostoso.</p><a href="#cardapio">VOLTAR AO CARDÁPIO ↗</a></div></section>
    <footer><div className="wrap footer-inner"><a className="brand footer-brand" href="#"><span className="brand-symbol">S<span>&</span>M</span><span className="brand-name">SOL & MAR<small>P I Z Z A R I A</small></span></a><span>Seu universo de sabor começa aqui.</span><small>© {new Date().getFullYear()} SOL & MAR PIZZARIA</small></div></footer>

    {cartOpen && <div className="overlay" onClick={()=>setCartOpen(false)}><aside className="cart-panel" onClick={e=>e.stopPropagation()}><div className="cart-head"><div><span className="section-kicker">SEU PEDIDO</span><h2>Sua sacola<span>.</span></h2></div><button className="close" onClick={()=>setCartOpen(false)} aria-label="Fechar sacola">×</button></div>
      {cart.length===0 ? <div className="empty-cart"><span>✳</span><strong>Sua sacola está vazia.</strong><p>Escolha uma pizza do cardápio para começar.</p></div> : <><div className="cart-lines">{cart.map((item,index)=><div className="cart-line" key={item.product.id+item.size}><div><b>{item.product.name}</b><small>{item.size} · {money(item.product.prices.find(p=>p.size===item.size)!.price)}</small></div><div className="qty"><button onClick={()=>changeQty(index,-1)}>−</button><span>{item.quantity}</span><button onClick={()=>changeQty(index,1)}>+</button></div></div>)}</div><div className="cart-total"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="checkout-notice">O recebimento de pedidos pelo site ainda está em configuração. Esta sacola é apenas uma prévia e não envia o pedido à pizzaria.</div><button className="hero-cta full" onClick={()=>setMessage("Pedidos online ainda não estão liberados.")}>CONTINUAR <span>→</span></button></>}
      {message && <p className="toast">{message}</p>}
    </aside></div>}
  </main>;
}

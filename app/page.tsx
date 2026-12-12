"use client";

import { useMemo, useState } from "react";

type Product = { id: string; name: string; description: string; prices: { size: string; price: number }[]; image: string; tag?: string };
type CartLine = { product: Product; size: string; quantity: number };
const products: Product[] = [
  { id:"sertaneja-requeijao", name:"Sertaneja com requeijão", description:"Uma combinação cremosa e cheia de personalidade.", prices:[{size:"Média",price:33},{size:"Grande",price:47}], image:"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85", tag:"Destaque" },
  { id:"sertaneja", name:"Sertaneja", description:"Sabor especial para compartilhar.", prices:[{size:"Média",price:32},{size:"Grande",price:44}], image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85" },
  { id:"calabresa", name:"Calabresa", description:"A clássica que nunca decepciona.", prices:[{size:"Média",price:29},{size:"Grande",price:40}], image:"https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85", tag:"Clássica" },
  { id:"frango-milho", name:"Frango com milho", description:"Uma combinação querida e saborosa.", prices:[{size:"Média",price:28},{size:"Grande",price:42}], image:"https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85" },
  { id:"mista", name:"Mista", description:"Uma mistura de sabores para matar a fome.", prices:[{size:"Grande",price:42}], image:"https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=900&q=85" },
  { id:"portuguesa", name:"Portuguesa", description:"Uma das favoritas da casa.", prices:[{size:"Média",price:30},{size:"Grande",price:42}], image:"https://images.unsplash.com/photo-1595708684082-a173bb3a06c5?auto=format&fit=crop&w=900&q=85" },
  { id:"frango-cremoso", name:"Frango cremoso", description:"Cremosidade e muito sabor em cada pedaço.", prices:[{size:"Média",price:30},{size:"Grande",price:43}], image:"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85", tag:"Cremosa" }
];
const money=(v:number)=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

export default function Home(){
 const [cart,setCart]=useState<CartLine[]>([]);
 const [selected,setSelected]=useState<Record<string,string>>({});
 const [cartOpen,setCartOpen]=useState(false);
 const [message,setMessage]=useState("");
 const totalItems=cart.reduce((s,i)=>s+i.quantity,0);
 const subtotal=useMemo(()=>cart.reduce((s,i)=>s+i.product.prices.find(p=>p.size===i.size)!.price*i.quantity,0),[cart]);
 function add(product:Product){const size=selected[product.id]||product.prices[0].size;setCart(current=>{const found=current.find(i=>i.product.id===product.id&&i.size===size);return found?current.map(i=>i===found?{...i,quantity:i.quantity+1}:i):[...current,{product,size,quantity:1}]});setMessage(product.name+" adicionado à sacola.");setCartOpen(true)}
 function changeQty(index:number,delta:number){setCart(current=>current.map((item,i)=>i===index?{...item,quantity:item.quantity+delta}:item).filter(i=>i.quantity>0))}
 return <main className="food-page">
  <div className="food-topline">🍕 <b>SOL & MAR PIZZARIA</b><span>Seu universo de sabor começa aqui</span></div>
  <header className="food-header">
   <a className="food-logo" href="#"><span className="food-logo-mark">S<span>&</span>M</span><span><b>SOL & MAR</b><small>PIZZARIA</small></span></a>
   <div className="food-header-info"><span>📍 <b>Peça sem sair de casa</b></span><small>Confira seu bairro na finalização</small></div>
   <button className="food-cart-button" onClick={()=>setCartOpen(true)}>🛍 <span>Minha sacola</span><b>{totalItems}</b></button>
  </header>
  <section className="food-hero">
   <div className="food-hero-inner">
    <div className="food-hero-copy"><span className="food-pill">🔥 HOJE É DIA DE PIZZA</span><h1>Seu momento<br/>fica melhor com<br/><em>Sol & Mar!</em></h1><p>Escolha sua pizza favorita e prepare-se para uma experiência cheia de sabor.</p><a href="#cardapio" className="food-primary">VER CARDÁPIO <span>→</span></a><div className="food-benefits"><span>✓ Fácil de pedir</span><span>✓ Feita com carinho</span></div></div>
    <div className="food-hero-art"><img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=90" alt="Pizza preparada para compartilhar"/><div className="food-sticker">É hora<br/>de pizza! <span>🍕</span></div></div>
   </div>
  </section>
  <div className="food-store-strip"><div><span className="food-open-dot"/> <b>Sol & Mar Pizzaria</b><small>Cardápio digital</small></div><div className="food-store-facts"><span>🍕 Pizzas</span><span>🛵 Consulte a entrega</span><span>💳 Consulte formas de pagamento</span></div></div>
  <section className="food-menu" id="cardapio">
   <div className="food-menu-heading"><div><span className="food-eyebrow">ESCOLHA SEU SABOR</span><h2>Nosso cardápio <span>🍕</span></h2><p>Tem sempre uma pizza perfeita esperando por você.</p></div><div className="food-count">{products.length} opções no cardápio</div></div>
   <div className="food-categories"><a className="active" href="#pizzas">🍕 Todas as pizzas</a><a href="#pizzas">⭐ Mais pedidas</a><a href="#pizzas">🧀 Cremosas</a></div>
   <div className="food-section-title" id="pizzas"><h3>🍕 Pizzas</h3><span>Escolha o tamanho e adicione à sacola</span></div>
   <div className="food-product-grid">{products.map((product,index)=><article className="food-product" key={product.id}>
    <div className="food-product-photo"><img src={product.image} alt={"Pizza "+product.name} loading="lazy"/>{product.tag&&<span className="food-product-tag">{product.tag}</span>}</div>
    <div className="food-product-body"><div className="food-product-name"><h4>{product.name}</h4><span>★ 5,0</span></div><p>{product.description}</p><div className="food-product-buy"><label><small>TAMANHO E PREÇO</small><select aria-label={"Tamanho da pizza "+product.name} value={selected[product.id]||product.prices[0].size} onChange={e=>setSelected(s=>({...s,[product.id]:e.target.value}))}>{product.prices.map(p=><option key={p.size} value={p.size}>{p.size} — {money(p.price)}</option>)}</select></label><button onClick={()=>add(product)} aria-label={"Adicionar "+product.name}>+ Adicionar</button></div></div>
   </article>)}</div>
   <p className="food-menu-footnote">* Fotos ilustrativas. A pizza Mista está disponível somente no tamanho Grande.</p>
  </section>
  <section className="food-bottom-banner"><div><span>UM BOM MOTIVO PARA REUNIR TODO MUNDO</span><h2>Compartilhe momentos.<br/><em>Compartilhe uma Sol & Mar.</em></h2></div><a href="#cardapio">ESCOLHER MINHA PIZZA →</a></section>
  <footer className="food-footer"><div className="food-logo"><span className="food-logo-mark">S<span>&</span>M</span><span><b>SOL & MAR</b><small>PIZZARIA</small></span></div><p>Seu universo de sabor começa aqui.</p><small>© {new Date().getFullYear()} Sol & Mar Pizzaria</small></footer>
  {cartOpen&&<div className="food-overlay" onClick={()=>setCartOpen(false)}><aside className="food-cart-panel" onClick={e=>e.stopPropagation()}><div className="food-cart-head"><div><small>SEU PEDIDO</small><h2>Minha sacola 🛍</h2></div><button onClick={()=>setCartOpen(false)}>×</button></div>{cart.length===0?<div className="food-empty"><span>🛒</span><b>Sua sacola está vazia</b><p>Adicione uma pizza para começar seu pedido.</p></div>:<><div className="food-cart-lines">{cart.map((item,index)=><div className="food-cart-line" key={item.product.id+item.size}><div><b>{item.product.name}</b><small>{item.size} · {money(item.product.prices.find(p=>p.size===item.size)!.price)}</small></div><div className="food-qty"><button onClick={()=>changeQty(index,-1)}>−</button><b>{item.quantity}</b><button onClick={()=>changeQty(index,1)}>+</button></div></div>)}</div><div className="food-total"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="food-checkout-note">O pedido online ainda está em configuração. Esta sacola é uma prévia e não envia pedidos à pizzaria.</div><button className="food-primary food-checkout" onClick={()=>setMessage("Os pedidos pelo site ainda não estão liberados.")}>CONTINUAR PEDIDO →</button></>}{message&&<p className="food-message">{message}</p>}</aside></div>}
 </main>
}

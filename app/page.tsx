"use client";

import { useMemo, useState } from "react";

type Product = { id: string; name: string; description: string; prices: { size: string; price: number }[]; image: string; tag?: string };
type CartLine = { product: Product; size: string; quantity: number };
const products: Product[] = [
  { id:"sertaneja-requeijao", name:"Sertaneja com requeijão", description:"Uma combinação cremosa e cheia de personalidade.", prices:[{size:"Média",price:33},{size:"Grande",price:47}], image:"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85", tag:"Destaque da casa" },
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
 const [search,setSearch]=useState("");
 const [activeCategory,setActiveCategory]=useState("Todos");
 const totalItems=cart.reduce((s,i)=>s+i.quantity,0);
 const subtotal=useMemo(()=>cart.reduce((s,i)=>s+i.product.prices.find(p=>p.size===i.size)!.price*i.quantity,0),[cart]);
 const filtered=useMemo(()=>products.filter(p=>(activeCategory==="Todos" || (activeCategory==="Cremosas" ? /cremos|requeijão/i.test(p.name) : true)) && (p.name+" "+p.description).toLowerCase().includes(search.toLowerCase())),[activeCategory,search]);
 function add(product:Product){const size=selected[product.id]||product.prices[0].size;setCart(current=>{const found=current.find(i=>i.product.id===product.id&&i.size===size);return found?current.map(i=>i===found?{...i,quantity:i.quantity+1}:i):[...current,{product,size,quantity:1}]});setMessage(product.name+" adicionado à sacola.");setCartOpen(true)}
 function changeQty(index:number,delta:number){setCart(current=>current.map((item,i)=>i===index?{...item,quantity:item.quantity+delta}:item).filter(i=>i.quantity>0))}
 return <main className="food-page">
  <div className="food-topline">🍕 <b>SOL & MAR PIZZARIA</b><span>Seu universo de sabor começa aqui</span></div>
  <header className="food-header">
   <a className="food-logo" href="#"><span className="food-logo-mark">S<span>&</span>M</span><span><b>SOL & MAR</b><small>PIZZARIA</small></span></a>
   <div className="food-header-info"><span>📍 <b>Peça sem sair de casa</b></span><small>Confira seu bairro na finalização</small></div>
   <button className="food-cart-button" onClick={()=>setCartOpen(true)}>🛍 <span>Minha sacola</span><b>{totalItems}</b></button>
  </header>
  <section className="food-store-cover">
   <div className="food-cover-image"><img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1500&q=90" alt="Pizza Sol & Mar"/></div>
   <div className="food-store-profile"><div className="food-store-avatar">S<span>&</span>M</div><div className="food-profile-copy"><span className="food-profile-kicker">CARDÁPIO DIGITAL</span><h1>Sol & Mar Pizzaria</h1><p>Pizza boa é aquela que reúne todo mundo. 🍕</p><div className="food-profile-meta"><span>★ <b>Confira nosso cardápio</b></span><i/> <span>🛵 Entrega por bairro</span><i/> <span>💳 PIX e pagamento na entrega</span></div></div></div>
  </section>
  <section className="food-promo"><div><span>🍕 HOJE COMBINA COM</span><h2>Uma pizza quentinha<br/>para compartilhar!</h2><p>Escolha seu sabor favorito no cardápio.</p></div><a href="#cardapio">VER PIZZAS <b>→</b></a></section>
  <section className="food-menu" id="cardapio">
   <div className="food-menu-heading"><div><span className="food-eyebrow">PEÇA ONLINE</span><h2>Nosso cardápio</h2><p>Escolha sua pizza, selecione o tamanho e adicione ao pedido.</p></div><div className="food-count">{products.length} sabores</div></div>
   <label className="food-search"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar no cardápio..."/></label>
   <div className="food-categories">{["Todos","Pizzas","Cremosas"].map(category=><button key={category} className={activeCategory===category?"active":""} onClick={()=>setActiveCategory(category)}>{category==="Todos"?"🍽️":category==="Pizzas"?"🍕":"🧀"} {category}</button>)}</div>
   <div className="food-section-title"><h3>🍕 Pizzas</h3><span>{filtered.length} opções disponíveis</span></div>
   {filtered.length===0?<div className="food-no-results">Não encontramos esse sabor. Tente outra busca.</div>:<div className="food-product-grid">{filtered.map(product=><article className="food-product" key={product.id}>
    <div className="food-product-photo"><img src={product.image} alt={"Pizza "+product.name} loading="lazy"/>{product.tag&&<span className="food-product-tag">{product.tag}</span>}</div>
    <div className="food-product-body"><div className="food-product-name"><h4>{product.name}</h4></div><p>{product.description}</p><div className="food-price-from">A partir de <b>{money(Math.min(...product.prices.map(p=>p.price)))}</b></div><div className="food-product-buy"><label><small>ESCOLHA O TAMANHO</small><select aria-label={"Tamanho da pizza "+product.name} value={selected[product.id]||product.prices[0].size} onChange={e=>setSelected(s=>({...s,[product.id]:e.target.value}))}>{product.prices.map(p=><option key={p.size} value={p.size}>{p.size} — {money(p.price)}</option>)}</select></label><button onClick={()=>add(product)}><span>+</span> Adicionar</button></div></div>
   </article>)}</div>}
   <p className="food-menu-footnote">* Fotos ilustrativas. A pizza Mista está disponível somente no tamanho Grande.</p>
  </section>
  <section className="food-bottom-banner"><div><span>SOL & MAR PIZZARIA</span><h2>Seu universo de sabor<br/><em>em cada pedaço.</em></h2></div><a href="#cardapio">ESCOLHER MINHA PIZZA →</a></section>
  <footer className="food-footer"><div className="food-logo"><span className="food-logo-mark">S<span>&</span>M</span><span><b>SOL & MAR</b><small>PIZZARIA</small></span></div><p>Seu universo de sabor começa aqui.</p><small>© {new Date().getFullYear()} Sol & Mar Pizzaria</small></footer>
  {totalItems>0&&!cartOpen&&<button className="food-floating-cart" onClick={()=>setCartOpen(true)}>🛍 Ver sacola <b>{totalItems} {totalItems===1?"item":"itens"}</b><strong>{money(subtotal)}</strong></button>}
  {cartOpen&&<div className="food-overlay" onClick={()=>setCartOpen(false)}><aside className="food-cart-panel" onClick={e=>e.stopPropagation()}><div className="food-cart-head"><div><small>SEU PEDIDO</small><h2>Minha sacola 🛍</h2></div><button onClick={()=>setCartOpen(false)}>×</button></div>{cart.length===0?<div className="food-empty"><span>🛒</span><b>Sua sacola está vazia</b><p>Adicione uma pizza para começar seu pedido.</p></div>:<><div className="food-cart-lines">{cart.map((item,index)=><div className="food-cart-line" key={item.product.id+item.size}><div><b>{item.product.name}</b><small>{item.size} · {money(item.product.prices.find(p=>p.size===item.size)!.price)}</small></div><div className="food-qty"><button onClick={()=>changeQty(index,-1)}>−</button><b>{item.quantity}</b><button onClick={()=>changeQty(index,1)}>+</button></div></div>)}</div><div className="food-total"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="food-checkout-note">O recebimento de pedidos online ainda está em configuração. Esta sacola é uma prévia e não envia pedidos à pizzaria.</div><button className="food-primary food-checkout" onClick={()=>setMessage("Os pedidos pelo site ainda não estão liberados.")}>CONTINUAR PEDIDO →</button></>}{message&&<p className="food-message">{message}</p>}</aside></div>}
 </main>
}

"use client";

import { useMemo, useState } from "react";

type Section = "Visão geral" | "Pedidos" | "Cardápio" | "Entregas" | "Clientes" | "Financeiro" | "Equipe" | "Configurações";
const nav: {name:Section; icon:string; group:string}[] = [
  {name:"Visão geral",icon:"▦",group:"OPERAÇÃO"},
  {name:"Pedidos",icon:"▤",group:"OPERAÇÃO"},
  {name:"Cardápio",icon:"♧",group:"GESTÃO"},
  {name:"Entregas",icon:"⌖",group:"GESTÃO"},
  {name:"Clientes",icon:"♙",group:"GESTÃO"},
  {name:"Financeiro",icon:"▥",group:"GESTÃO"},
  {name:"Equipe",icon:"♧",group:"SISTEMA"},
  {name:"Configurações",icon:"⚙",group:"SISTEMA"},
];
const statuses=["Todos","Novos","Confirmados","Em preparo","Prontos","Saiu para entrega"];
const money=(n:number)=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
export default function AdminPage(){
  const [section,setSection]=useState<Section>("Visão geral");
  const [filter,setFilter]=useState("Todos");
  const [query,setQuery]=useState("");
  const [mobileMenu,setMobileMenu]=useState(false);
  const [period,setPeriod]=useState("Hoje");
  const [notice,setNotice]=useState("");
  const groups=["OPERAÇÃO","GESTÃO","SISTEMA"];
  const currentDate=new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"2-digit",month:"long"}).format(new Date());
  const grouped=useMemo(()=>groups.map(g=>({g,items:nav.filter(n=>n.group===g)})),[]);
  const choose=(name:Section)=>{setSection(name);setMobileMenu(false);setNotice("");};
  return <main className="admin-shell">
    <aside className={`admin-sidebar ${mobileMenu?"is-open":""}`}>
      <div className="admin-brand"><div className="admin-mark">S<span>&</span>M</div><div><b>SOL & MAR</b><small>PAINEL DE GESTÃO</small></div></div>
      <div className="store-status"><i/> <span>PAINEL EM CONFIGURAÇÃO</span></div>
      <nav className="admin-nav">{grouped.map(group=><div className="nav-group" key={group.g}><small>{group.g}</small>{group.items.map(item=><button key={item.name} onClick={()=>choose(item.name)} className={section===item.name?"active":""}><span className="nav-icon">{item.icon}</span>{item.name}{item.name==="Pedidos"&&<em>—</em>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">A</div><div><b>Administrador</b><small>Conta principal</small></div><span>⌄</span></div><a href="/">↗ Ver cardápio</a></div>
    </aside>
    {mobileMenu&&<button className="admin-scrim" aria-label="Fechar menu" onClick={()=>setMobileMenu(false)}/>} 
    <section className="admin-main">
      <header className="admin-topbar"><button className="mobile-menu-btn" onClick={()=>setMobileMenu(!mobileMenu)}>☰</button><div className="breadcrumb">Sol & Mar <span>/</span> <b>{section}</b></div><div className="topbar-right"><span className="today-date">{currentDate}</span><div className="top-avatar">A</div></div></header>
      <div className="admin-content">
        <div className="page-heading"><div><div className="eyebrow">SOL & MAR PIZZARIA <span>•</span> CENTRAL DE OPERAÇÕES</div><h1>{section==="Visão geral"?"Bom trabalho!":section}</h1><p>{section==="Visão geral"?"Acompanhe o movimento da pizzaria em um só lugar.":"Gerencie as informações da sua pizzaria em um só lugar."}</p></div><button className="outline-action" onClick={()=>setNotice("A integração de dados ainda será ativada.")}>↻ <span>Atualizar</span></button></div>
        <div className="setup-alert"><span className="alert-icon">i</span><div><b>Configuração inicial</b><p>Esta é a nova interface do painel. Estamos preparando a conexão dos pedidos, usuários e caixa. Nenhuma venda fictícia é exibida aqui.</p></div><span className="alert-tag">MODO DE CONFIGURAÇÃO</span></div>
        {section==="Visão geral"||section==="Pedidos"?<>
          <div className="section-line"><h2>Resumo da operação</h2><select value={period} onChange={e=>setPeriod(e.target.value)}><option>Hoje</option><option>Últimos 7 dias</option><option>Este mês</option></select></div>
          <div className="metric-grid">
            <article className="metric-card"><div className="metric-top"><span>Pedidos recebidos</span><i>▤</i></div><strong>—</strong><small>Aguardando conexão</small></article>
            <article className="metric-card"><div className="metric-top"><span>Vendas do período</span><i>R$</i></div><strong>—</strong><small>Faturamento não conectado</small></article>
            <article className="metric-card"><div className="metric-top"><span>Em preparo</span><i>♨</i></div><strong>—</strong><small>Pedidos em andamento</small></article>
            <article className="metric-card"><div className="metric-top"><span>Ticket médio</span><i>↗</i></div><strong>—</strong><small>Calculado após integração</small></article>
          </div>
          <div className="orders-panel">
            <div className="orders-heading"><div><h2>{section==="Pedidos"?"Central de pedidos":"Pedidos recentes"}</h2><p>Site, WhatsApp e balcão reunidos em uma única tela.</p></div>{section==="Visão geral"&&<button className="text-action" onClick={()=>choose("Pedidos")}>Ver todos os pedidos →</button>}</div>
            <div className="orders-tools"><div className="status-tabs">{statuses.map(s=><button key={s} onClick={()=>setFilter(s)} className={filter===s?"selected":""}>{s}</button>)}</div><label className="search-box">⌕ <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar pedido ou cliente"/></label></div>
            <div className="empty-orders"><div className="empty-icon">▤</div><b>Seus pedidos aparecerão aqui</b><p>Quando conectarmos o sistema de pedidos, você poderá acompanhar cada venda, alterar o status e imprimir a comanda nesta tela.</p><span>AGUARDANDO INTEGRAÇÃO COM O BANCO DE DADOS</span></div>
          </div>
          <div className="bottom-grid"><article className="info-panel"><div className="panel-title"><h3>Atalhos da operação</h3><span>GESTÃO</span></div><div className="shortcut-list"><button onClick={()=>choose("Cardápio")}><i>♧</i><span><b>Cardápio e preços</b><small>Produtos e tamanhos</small></span><em>→</em></button><button onClick={()=>choose("Entregas")}><i>⌖</i><span><b>Taxas de entrega</b><small>Bairros e valores</small></span><em>→</em></button><button onClick={()=>choose("Equipe")}><i>♙</i><span><b>Equipe e acessos</b><small>Administrador e funcionários</small></span><em>→</em></button></div></article><article className="info-panel"><div className="panel-title"><h3>Impressão de comandas</h3><span className="pending-pill">PENDENTE</span></div><div className="printer-empty"><div>▣</div><b>Impressora não configurada</b><p>Vamos identificar o modelo e a conexão da impressora antes de ativar a impressão automática.</p></div></article></div>
        </>:<div className="placeholder-panel"><div className="placeholder-icon">{nav.find(n=>n.name===section)?.icon}</div><h2>{section}</h2><p>Esta área já está prevista no painel da Sol & Mar. A próxima etapa é conectar os dados e liberar as funções com as permissões corretas.</p><button onClick={()=>choose("Visão geral")}>Voltar à visão geral</button></div>}
        {notice&&<div className="inline-notice">{notice}</div>}
        <footer className="admin-footer"><span>© 2026 SOL & MAR PIZZARIA</span><span>SISTEMA PRÓPRIO <i>•</i> VERSÃO INICIAL</span></footer>
      </div>
    </section>
  </main>;
}

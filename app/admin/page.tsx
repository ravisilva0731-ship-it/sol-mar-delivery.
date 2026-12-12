export default function AdminPage() {
  return <main style={{minHeight:"100vh",background:"#f8f7f1",fontFamily:"Arial,sans-serif",padding:"32px 20px",color:"#203b2d"}}>
    <div style={{maxWidth:760,margin:"0 auto"}}>
      <a href="/" style={{color:"#55715d",fontSize:13}}>← Voltar ao cardápio</a>
      <h1 style={{fontFamily:"Georgia,serif",fontSize:38,marginBottom:8}}>Painel Sol & Mar</h1>
      <p style={{color:"#69756a",lineHeight:1.7}}>Área administrativa em construção. O acesso de administrador e funcionários será ativado depois da configuração do Supabase Auth e das permissões individuais.</p>
      <section style={{background:"white",padding:22,border:"1px solid #e4e5dc",borderRadius:8,marginTop:24}}>
        <h2 style={{fontSize:18,marginTop:0}}>Próximas funções</h2>
        <ul style={{lineHeight:2,color:"#59665b"}}><li>Fila de pedidos e atualização de status</li><li>Cadastro de produtos, tamanhos e adicionais</li><li>Taxas de entrega por bairro</li><li>Equipe, permissões e relatórios</li><li>Configuração e histórico de impressão</li></ul>
        <strong style={{fontSize:12,color:"#9a714c"}}>Atenção: este painel ainda não permite login nem operações reais.</strong>
      </section>
    </div>
  </main>;
}

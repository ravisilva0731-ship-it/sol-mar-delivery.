# Sol & Mar Delivery

Sistema próprio de pedidos e gestão da Sol & Mar Pizzaria.

## Estrutura atual
- Cardápio digital responsivo com seleção de tamanhos e sacola.
- Painel administrativo inicial em preparação.
- API de criação de pedidos com validação de produtos, tamanhos, bairro e taxa no servidor.
- Supabase preparado com catálogo, bairros, pedidos, itens, perfis, auditoria e fila de impressão.

## Desenvolvimento
```bash
npm install
npm run dev
```

## Variáveis de ambiente
Configure no servidor/Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (segredo exclusivamente server-side; nunca usar prefixo NEXT_PUBLIC_)

Use `.env.example` como referência. Nunca publique chaves privadas.

## Importante
O recebimento de pedidos online permanece desativado no banco até concluir autenticação, validação operacional e testes. A impressão exige identificar a impressora térmica e instalar um agente local compatível.

# Gastro Bar Zé da Lena

Protótipo navegável de um cardápio digital por QR Code para o Gastro Bar Zé da Lena.

## Fluxo coberto

- Cliente acessa a mesa pelo QR Code.
- Cardapio do cliente organizado em carrosseis por categoria.
- Cliente faz pedido de lanches, porções e bebidas.
- Itens de comida entram na fila da cozinha.
- Itens de bebida entram na fila do caixa.
- Caixa marca bebida como entregue.
- Cozinha altera status do preparo.
- Caixa abre a comanda da mesa e fecha a conta.
- Pré-conta e comandas podem ser impressas pelo navegador no protótipo.

## Como abrir

Abra `index.html` no navegador. Para simular um QR Code de mesa, use:

```text
index.html?mesa=04
```

## Próximo passo técnico

Para virar produto real, o protótipo deve ganhar:

- backend com banco de dados;
- login por perfil: cliente, cozinha, caixa e administrador;
- geração real de QR Code por mesa;
- atualização em tempo real com WebSocket;
- módulo local de impressão para Elgin i9 usando ESC/POS;
- painel administrativo para produtos, mesas, preços e disponibilidade.

Na produção, o navegador do cliente não imprime direto. O servidor recebe o pedido e um serviço local dentro do restaurante envia a comanda para a Elgin i9.

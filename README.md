# Studio Inayane — unhas & agenda 💅

PWA de arquivo único para a Inayane organizar o trabalho de manicure:
clientes com histórico e preferências, serviços com preço e duração que
somam na hora do agendamento, agenda do dia/semana/mês, ganhos por dia,
semana, quinzena e mês (recebido x previsto), WhatsApp com mensagem
pronta e backup em JSON.

- `index.html` — o app inteiro (dados no aparelho, chave `studio-inayane.v1`)
- `manifest.webmanifest` + `icon.svg` — instalação na tela inicial
- `sw.js` — cache offline versionado (`studio-inayane-v1`)
- `test.js` — testes em jsdom (`NODE_PATH=... node test.js`)

Para instalar: abrir o endereço no Chrome do celular → menu →
"Adicionar à tela inicial" / "Instalar app". Baixar o backup toda semana
em Mais → Backup.

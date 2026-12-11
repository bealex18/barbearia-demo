# Site + Painel para Barbearias de Bairro · demonstração comercial

Demonstração B2B para donos de barbearia de bairro (RJ e SP). Pensada para abrir pelo link do WhatsApp, no celular. A barbearia da demo é fictícia: **Cadeira Um**, Méier, Rio de Janeiro.

- **Site do cliente** (`/`): a logo da barbearia no topo (espaço "Sua logo" na demo), o botão "Agendar meu horário" e os próximos horários livres logo no topo; depois serviços (sem preço), equipe com foto de cada profissional, "Modelos de corte" (liso, cacheado, crespo), depoimentos de exemplo e endereço. Serviços: Corte, Barba e Sobrancelha, com múltipla escolha (ex.: Corte + Barba no mesmo horário, duração somada). Agendamento em 3 passos: o WhatsApp do cliente é obrigatório no passo 1 (e reconhece quem já cortou); ao confirmar, abre o WhatsApp com o aviso pronto para o barbeiro.
- **Painel do barbeiro** (`/painel/`): nesta demo (a que vai pelo WhatsApp) o botão **"Ver site do cliente / Painel"** aparece no topo do site, para o barbeiro alternar entre as telas. **Na versão final, ponha `demo.showPanelLink: false` no `js/config.js`**: o site deixa de mostrar o painel e o barbeiro entra digitando `/painel/` (salve nos favoritos do celular). PIN da demo **1234** (ou "Entrar na demo (1 clique)"), resumo do dia, **agenda em tabela** (linhas = horários, colunas = barbeiros com foto), encaixe, concluir/falta/cancelar, clientes sumidos e configurações.

### Visual (v2, "mais simples")

Preto, branco e cinza. O amarelo aparece só nos botões de agendar; o vermelho só no painel, para alerta e "Novo". Fotos em preto e branco. Sem efeitos de rolagem. Decisões em `docs/BRIEF.md`.

O que o produto promete: agendamento pelo celular, cliente reconhecido quando volta, horário marcado é horário atendido (sem fila) e barbeiro que recupera clientes sumidos.

---

## Rodar e testar

Sem build e sem dependências.

```bash
python3 -m http.server 8137
# abra http://localhost:8137/ e http://localhost:8137/painel/
```

No Windows, se `python3` não existir, use `python -m http.server 8137`.

Testes (Node 18 ou mais novo, só `node:test`):

```bash
npm test
```

Os testes cobrem: disponibilidade com sobreposição pela duração inteira, "Qualquer barbeiro" com desempate, `demoToday` em dia aberto e fechado, normalização de WhatsApp, sanitização de `?nome=`/`?bairro=`, `encodeURIComponent` da mensagem comercial, transições de estado, KPIs e histórico, reconhecimento do cliente, `resetDemo`, fallback do storage e guardas de conteúdo (noindex, sem preço, sem termos proibidos, fotos dentro do limite, WhatsApp sem número para clientes fictícios).

### Roteiro para apresentar (2 minutos)

1. No celular, toque em **Agendar meu horário**. No passo 1, toque em "Testar com (21) 99999-0000": aparece "Bem-vindo de volta, João! Seu último serviço foi Corte com Caio. Quer repetir?".
2. Toque em **Repetir Corte**: o serviço vem preenchido, o Caio vem sugerido (dá para trocar) e só aparecem horários em que os 30 minutos cabem inteiros. Continue e toque em **Confirmar agendamento**: o WhatsApp abre com o aviso para o barbeiro (na demo, sem destinatário, porque os barbeiros não têm número cadastrado).
3. Toque em **Painel** no topo (ou abra `/painel/`) e toque em **Entrar na demo (1 clique)**. O horário aparece na tabela com borda vermelha e a etiqueta **NOVO**.
4. Toque no atendimento e em **Concluir atendimento**: o resumo do dia muda na hora e o corte entra no histórico do cliente.
5. Em **Clientes sumidos**, **Chamar no WhatsApp** abre o WhatsApp com a mensagem pronta e sem destinatário.
6. Na tabela, **+ Encaixar** numa célula livre (horários antes das 09:30 simuladas não aceitam encaixe).

### Agenda em tabela (painel)

- Linhas de 30 em 30 minutos, uma coluna por barbeiro (foto, nome e quantos marcados). Um atendimento ocupa as linhas da sua duração (barba de 25 min às 10:00 ocupa só a linha das 10:00).
- A linha "Agora · 09:30 (simulado)" fica marcada em vermelho; o almoço aparece em cinza.
- Cancelado e falta: nome riscado, etiqueta fora do risco, e a célula continua aceitando encaixe.
- Filtro "Todos / Caio / Marcão / Vini". No computador abre em "Todos"; no celular abre num barbeiro só (coluna inteira na tela) e a tabela rola de lado com a coluna de horário fixa.
- Tocar num atendimento abre o detalhe com WhatsApp, histórico e as ações.

Para voltar ao começo: **Reiniciar demo** (rodapé do site ou Configurações do painel).

---

## Personalizar pelo link: `?nome=` e `?bairro=`

```
https://seu-site.netlify.app/?nome=Barbearia%20do%20Jo%C3%A3o&bairro=Tijuca
```

| Parâmetro | Efeito | Limite |
|---|---|---|
| `nome` | Nome da barbearia no site, no painel e na mensagem comercial | 28 caracteres |
| `bairro` | Bairro mostrado no topo (com bairro próprio, a cidade do config some) | 24 caracteres |

- Entra sempre como texto puro (`textContent`), nunca como HTML.
- Caracteres de controle e invisíveis são removidos, espaços repetidos viram um, e o excesso é cortado no fim de uma palavra.
- Vazio ou inválido: usa o valor do `js/config.js`.
- Fica salvo em `sessionStorage` (na aba). Um link novo com parâmetros sobrescreve o anterior (o que faltar volta ao padrão).
- Vai junto nos links entre `/` e `/painel/` (barra de demonstração e "Ver esse agendamento no Painel do Barbeiro").

## Configurar o WhatsApp comercial

Em `js/config.js`:

```js
contact: {
  salesWhatsapp: '5521999999999', // só dígitos, com 55 e DDD
},
```

É o **único número real** do projeto. Ele alimenta o botão **"Quero para minha barbearia"** da barra de demonstração, com mensagem pronta que inclui o nome vindo de `?nome=` (codificada com `encodeURIComponent`). **Hoje está vazio, então o botão fica oculto.** Preencha antes de mandar o link.

Os botões de WhatsApp dos clientes fictícios (painel) e o do rodapé abrem `https://wa.me/?text=...` **sem número**: quem envia escolhe o contato.

## Trocar as fotos

As fotos ficam em `assets/img/` e os créditos em `assets/img/CREDITS.md`.

| Arquivo | Uso | Tamanho |
|---|---|---|
| `logo.svg` | Topo do site: espaço "Sua logo". Troque pela logo da barbearia (SVG, PNG ou WebP quadrado; se mudar o nome, ajuste o `src` no `index.html`) | quadrada, 400×400 ou maior |
| `corte-lateral.webp`, `corte-cacheado.webp`, `corte-crespo.webp` | "Modelos de corte": liso, cacheado e crespo (3, para não poluir) | 600×800 |
| `barbeiro-caio.webp`, `barbeiro-marcao.webp`, `barbeiro-vini.webp` | Foto de cada barbeiro no card da Equipe: recorte com fundo transparente, da cintura até acima da cabeça, todos na mesma escala (mesma largura de cabeça) e cortados na linha da cintura. O card mostra a foto inteira (`object-fit: contain`, apoiada na base). Caminho e `alt` em `barbers[].photo` e `photoAlt` no `js/config.js` | 600×740 |
| `barbeiro-caio-rosto.webp` etc. | Rosto quadrado de cada barbeiro (agendamento e painel), em `barbers[].avatar` | 160×160 |

Para trocar: mantenha o mesmo nome e proporção (ou ajuste `width`/`height` no `index.html`), WebP com até 150 KB, `alt` descritivo. Critério: barbearia simples de bairro, parede lisa ou azulejo, cadeira comum, cliente comum, corte de lado ou de costas. Evite chapéu, tatuagem à mostra, lâmpada decorativa, tijolo aparente e madeira escura. Para manter o visual, converta para preto e branco. Exemplo com ffmpeg:

```bash
ffmpeg -i foto.jpg -vf "scale=600:800:force_original_aspect_ratio=increase,crop=600:800,hue=s=0" -c:v libwebp -quality 72 assets/img/corte-lateral.webp
# barbeiro (PNG transparente): corte do topo da cabeça até a cintura, depois encaixe em 600×740 apoiado na base
ffmpeg -i barbeiro.png -vf "crop=iw:ALTURA:0:TOPO,scale=560:-1,pad=600:740:(600-iw)/2:740-ih:color=0x00000000" -c:v libwebp -quality 80 assets/img/barbeiro-novo.webp
```

---

## Como a demo funciona por dentro

```
index.html, painel/index.html
css/   tokens.css (cores, fontes), base.css (botões, barra de demo, toasts), site.css, painel.css
js/    config.js       configuração central (serviços, barbeiros, expediente, flags, contato)
       utils.js        datas, horários, telefone, sanitização, links do WhatsApp (puro)
       availability.js motor de disponibilidade e demoToday (puro)
       demoSeed.js     cenário de exemplo relativo a demoToday (puro)
       insights.js     histórico, sumidos, aniversariantes, KPIs (puro)
       store.js        LocalDataStore (localStorage + fallback em memória)
       apiStore.js     ApiDataStore: stub com TODOs (não usado)
       branding.js     ?nome= / ?bairro= + sessionStorage (puro)
       ui.js           elementos, ícones SVG, barra de demo, toasts, sincronização
       site.js, painel.js
tests/ node:test, sem dependências
```

- **DataStore**: a interface só fala com `getAppointments`, `createAppointment`, `updateAppointmentStatus`, `getAvailableSlots`, `getClients`, `simulateTimePassageForDemo`, `resetDemo`, `getSettings`, `updateSettings` (mais alguns auxiliares de leitura). Nenhuma tela toca em `localStorage`.
- **Storage**: `localStorage` com `schemaVersion` (versão diferente = reset automático). Se o storage estiver bloqueado, cheio ou em modo anônimo, cai para memória e avisa, sem quebrar a página.
- **Sincronização** entre `/` e `/painel/`: relê os dados em `storage`, `visibilitychange`, `focus` e `pageshow`.
- **Estados**: `marcado`, `atendido`, `cancelado`, `faltou`. Só `atendido` conta como corte concluído; `cancelado` e `faltou` liberam o horário.
- **Disponibilidade**: grade de 30 min, expediente (terça a sábado, 09:00–20:00), almoço 12:00–13:00, agendamentos ativos e duração inteira do serviço (50 min às 09:00 bloqueia 09:00 e 09:30). Tudo é revalidado na hora de salvar. "Qualquer barbeiro" escolhe quem está livre durante toda a duração e tem menos agendamentos ativos no dia; empate fica com o primeiro da lista.

## O que é simulado (e está escrito na tela)

- **demoToday e horário simulado**: "Hoje" é o dia real, ou o próximo dia aberto se o real estiver fechado (com aviso no painel). O "agora" é sempre **09:30** sobre esse dia, para a demo funcionar a qualquer hora. O painel mostra "Horário simulado: 09:30" e a linha "Agora · 09:30 (simulado)".
- **Cenário de exemplo**: agenda do dia (~9 do Caio), um atendido, uma falta e um cancelamento, 3 clientes sumidos e histórico. Tudo com dias relativos, nunca em dias fechados. Num dia novo, o cenário é recriado.
- **Aviso ao barbeiro**: preencha `whatsapp` de cada barbeiro em `js/config.js` (só dígitos com DDI, ex.: `5521999999999`). Ao confirmar, o cliente envia o aviso do próprio WhatsApp. Sem número, o WhatsApp abre sem destinatário. Não há envio automático: isso exigiria um serviço de WhatsApp oficial com servidor.
- **Depoimentos e fotos**: rotulados como "Depoimentos ilustrativos de exemplo" e "Fotos ilustrativas".

## Limites da demo × sistema com backend

a. **Os dados ficam só no aparelho** (`localStorage`). Não sincronizam entre aparelhos: o que o cliente marca no celular dele não aparece no celular do barbeiro.

b. **Lembretes de retorno são por link `wa.me` com envio manual.** Não existe envio automático em segundo plano. Envio automático exigiria a API oficial do WhatsApp Business e um servidor.

c. **Mostrar o histórico só pelo número de telefone** é aceitável numa demo local, mas em produção exigiria verificação por código (OTP) para ninguém ver o histórico de outra pessoa.

d. **O navegador interno do WhatsApp pode não manter `localStorage`/`sessionStorage`** entre aberturas. A demo pode reiniciar e o `?nome=` pode se perder se o link for aberto sem os parâmetros.

e. **Fica de fora desta versão** tudo que depende de backend: login real por barbeiro, banco compartilhado, trava contra dois clientes pegarem o mesmo horário ao mesmo tempo, WhatsApp oficial, notificações. O `js/apiStore.js` marca com `TODO` onde cada coisa entraria.

## Deploy (Netlify)

Publique a pasta como está (`netlify.toml` já define `publish = "."` sem comando de build).

- `<meta name="robots" content="noindex, nofollow">` em todas as páginas e header `X-Robots-Tag: noindex, nofollow` em tudo.
- `/tests/*` responde 404.
- O Netlify não injeta selo no site publicado por padrão. Em links de "deploy preview" pode aparecer uma barra de revisão do Netlify: confira no celular que ela não cobre a barra fixa de agendamento antes de mandar o link (ou mande o link de produção).

## Verificação visual

As capturas em `screenshots/` foram geradas com Playwright usado como ferramenta externa (fora do deploy e fora do `package.json`), em 375px e 1440px: site, nome longo, passos 1 e 2 do agendamento, agendamento aberto por um horário do topo, site rolado (barra de demo recolhida), PIN, painel em tabela, detalhe de um atendimento, agendamento feito no site aparecendo com NOVO no painel, e painel num domingo (aviso de dia fechado, com relógio falso do Playwright). A rodada também confere que nenhum texto "null" ou "undefined" vaza na tela. A mesma rodada checou: nenhuma rolagem horizontal, nenhuma cor marrom ou creme, alvos de toque ≥ 44px no celular, campos com 16px, elementos fixos sem sobreposição e nenhum erro no console.

Checklist manual para conferir no celular de verdade:

- [ ] A barra de demonstração recolhe ao rolar para baixo e volta ao rolar para cima.
- [ ] A barra amarela "Agendar meu horário" fica fixa embaixo e não cobre o rodapé (respeita a área do gesto no iPhone).
- [ ] Não há botão flutuante de WhatsApp no celular.
- [ ] O modal de agendamento rola por dentro e o fundo fica escuro o bastante para ler.
- [ ] Abrindo pelo WhatsApp, os botões "Chamar no WhatsApp" abrem o app com a mensagem pronta e sem contato escolhido.
- [ ] Com `?nome=` comprido, o topo não quebra.

## Créditos

Fotos (Pexels) e fontes (Anton e Inter, OFL) em `assets/img/CREDITS.md`. Barbearia, clientes e depoimentos são fictícios.

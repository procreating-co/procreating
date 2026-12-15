# Site Nicole Kaspary — Guia de operação

Rota: `/clientes/nicolekaspary/lp1` · Privacidade: `/clientes/nicolekaspary/lp1/privacidade`
Todo o conteúdo editável está em **`components/site-nicolekaspary/content.ts`**.

## Alterar textos
Edite as constantes de `content.ts` (`HERO`, `PORTFOLIO_COPY`, `ARTISTA`, `SERVICOS`, `PLANEJAMENTO`, `DEPOIMENTOS_COPY`, `AGENDAMENTO`, `FAQ`, `CREDITO`, `SEO`).
A H1 aprovada ("A expressão máxima da tua beleza.") e a subheadline ("Maquiagem e planejamento de beleza para noivas.") são verificadas por teste (`site.test.ts`). As quebras de linha da H1 (`HERO.h1`) fazem parte da composição em escada do hero.
Regra: pouco texto. Cada bloco tem um título e, no máximo, uma frase.

## Alterar fotografias
1. Exporte em JPG de alta qualidade (lado maior ≥ 2000px; o Next gera AVIF/WebP e tamanhos responsivos).
2. Salve em `public/images/nicolekaspary/site/`.
3. Em `content.ts`:
   - `PORTFOLIO` = as fotografias originais, na ordem da visualização ampliada. A primeira é a que sobe dentro da janela na transição do hero ("Selected Brides.").
   - `PORTFOLIO_SEQUENCIA` = a composição editorial depois da abertura: `{ foto, abre, pos }`, onde `abre` é o índice em `PORTFOLIO` mostrado ao ampliar e `pos` é `close` (detalhe ao lado do texto), `alta` (vertical com espaço negativo), `pano` (panorâmica que sangra até a borda) ou `media` (vertical deslocada).
   - Hoje há só 2 fotografias de noivas; `noiva-pano.jpg` e `noiva-batom-close.jpg` são **recortes das mesmas fotos** (não trabalhos novos). Com novas fotos, substitua os recortes por trabalhos diferentes.
   - `RETRATO` é a foto da Nicole (`pb: true` = exibida em preto e branco).
   - `SERVICOS.itens[].foto` e `PLANEJAMENTO.etapas[].foto` escolhem a fotografia de cada serviço/etapa (hoje reaproveitam as 3 fotos existentes, com enquadramentos diferentes via `foco`).
Somente material real e autorizado da Nicole (fotógrafo e noiva). Nunca as imagens de referência/moodboard, bancos de imagem como "portfólio", IA ou fotos de outras clientes.

## Filme do hero
Único vídeo do site, sem áudio, em loop, P&B. Atual: edição de clipes de casamento da biblioteca **Mixkit** (Stock Video Free License — uso comercial e edição permitidos, sem atribuição obrigatória; ids 40586, 51230, 5226, 5183, 5184), sem cenas de maquiagem de terceiros.
Para trocar por um filme próprio da Nicole: horizontal 1280×720 e vertical 720×1280, H.264 MP4, 10–15 s, ≤ 1,5 MB cada, sem texto queimado; pôster WebP do primeiro quadro. Salve em `public/videos/nicolekaspary/site/` (pasta já liberada no `.gitignore`/`.vercelignore`) e ajuste `HERO_VIDEO`.
O site só baixa UMA orientação, depois do carregamento, nunca em economia de dados/2G ou com movimento reduzido, e pausa o filme fora da tela.

## Configurar o Calendly
1. Na conta da Nicole: criar o evento **"Reunião personalizada — Noivas"** (sugestão: 30 min, antecedência mínima 24h, intervalo 15 min, fuso America/Sao_Paulo, idioma Português).
2. Local: **Google Meet** (requer passo "Conectar Google Agenda" abaixo).
3. Perguntas do convite (Invitee Questions): Nome completo e E-mail (padrão), **WhatsApp** (telefone), **Data prevista do casamento** (texto curto — permite "ainda não definida"), **Cidade do casamento**, **Local da preparação**, **Serviços de interesse** (múltipla escolha), **Como conheceu a Nicole**, **Informações adicionais**. Obrigatórias: nome, e-mail, WhatsApp e data (conforme o plano).
4. Confirmação (Confirmation page → mensagem personalizada):
   > Tua reunião está confirmada.
   > Em breve, vamos conversar sobre teu casamento e começar a entender as possibilidades para tua experiência de beleza.
   > Os detalhes do nosso encontro foram enviados para o teu e-mail.
   > Até breve,
   > Nicole.
5. Copie o link público do evento e defina no Vercel (Settings → Environment Variables, Production e Preview):
   `NEXT_PUBLIC_NICOLE_CALENDLY_URL=https://calendly.com/<usuario>/<evento>` e faça um novo deploy.
Sem a variável, o site mostra "A agenda online está sendo preparada." (nunca horários simulados).
O widget oficial só é baixado quando a noiva clica em agendar. Se o calendário não abrir (ex.: navegador interno do Instagram), após 12s aparece "Abrir a agenda" com o link oficial; o link "Abrir em nova aba" fica sempre visível.

## Conectar Google Agenda e Google Meet
Feito pela própria Nicole no Calendly (fluxo OAuth oficial, sem compartilhar senha): *Calendly → Integrations → Google Calendar → Connect* (marcar "check for conflicts" e "add to calendar"); depois *Integrations → Google Meet → Connect* e escolher Google Meet como local do evento. Verificar com uma reunião de teste criada pela própria Nicole.

## Atualizar serviços e planejamento
`SERVICOS.itens` (3 serviços: título, frase, foto) e `PLANEJAMENTO.etapas` (4 etapas: título, frase, foto) em `content.ts`. As categorias atuais são **preliminares** (não são os pacotes oficiais). Uma frase por item. Não publicar preços (valores apresentados na reunião).

## Adicionar depoimentos
`DEPOIMENTOS` em `content.ts`: `{ nome, texto, foto? }` — somente relatos reais, com autorização escrita (texto, nome e foto). Lista vazia = a seção "Por quem viveu." não aparece. Com mais de um relato, aparecem setas e contador.

## Contatos e analytics
- `CONTATO.instagram`, `CONTATO.whatsapp` (só dígitos, com 55), `CONTATO.email` — links só aparecem quando preenchidos.
- Eventos prontos em `window.dataLayer` (GTM/GA4) e encaminhados a `gtag`/`fbq` se instalados: `portfolio_view`, `portfolio_image_open`, `services_view`, `service_select` (com `service`: 1–3), `planning_step` (com `step`: 1–4, uma vez por etapa), `faq_open`, `booking_cta_click` (com `source`: hero, appointment, deeplink), `calendly_open`, `calendly_date_selected`, `appointment_scheduled` (do evento oficial `calendly.event_scheduled`, origem validada, deduplicado), `whatsapp_click`, `instagram_click`. Nenhum dado pessoal é enviado.
- Para ativar GA4/Meta Pixel: instalar via GTM respeitando consentimento (banner de cookies) e atualizar a política de privacidade.

## Publicação definitiva
1. Preencher fotos, contatos, Calendly e (se houver) depoimentos; validar serviços e FAQ com a Nicole.
2. Política de privacidade: incluir responsável pelo tratamento (nome/CNPJ) e canal de contato; revisão jurídica; remover aviso de versão preliminar.
3. Em `content.ts`, `MARCA.emAprovacao = false` (libera indexação nesta rota).
   Observação: `app/robots.ts` do projeto bloqueia todo o domínio atual; para indexar, o ideal é um **domínio próprio** apontando para esta rota (rewrite) e um robots específico para ele.
4. Domínio próprio: definir `NEXT_PUBLIC_NICOLE_SITE_URL=https://dominio-da-nicole` (canonical, Open Graph e dados estruturados passam a usar esse domínio).

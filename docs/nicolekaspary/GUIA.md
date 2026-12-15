# Site Nicole Kaspary — Guia de operação

Rota: `/clientes/nicolekaspary/lp1` · Privacidade: `/clientes/nicolekaspary/lp1/privacidade`
Todo o conteúdo editável está em **`components/site-nicolekaspary/content.ts`**.

## Alterar textos
Edite as constantes de `content.ts` (`HERO`, `FILOSOFIA`, `PORTFOLIO_COPY`, `ARTISTA`, `EXPERIENCIA`, `SERVICOS`, `PLANEJAMENTO`, `DEPOIMENTOS_COPY`, `FAQ`, `AGENDAMENTO`, `SEO`).
A H1 aprovada ("A expressão máxima da tua beleza.") é verificada por teste (`site.test.ts`).
Títulos monumentais com quebra de linha manual estão em `site.tsx` (`<Lines lines={[...]}/>`).

## Alterar fotografias
1. Exporte em JPG/WEBP de alta qualidade (lado maior ≥ 2000px; o Next gera AVIF/WebP e tamanhos responsivos).
2. Salve em `public/images/nicolekaspary/site/` (ou bucket R2 já liberado em `next.config.mjs`).
3. Em `content.ts`, preencha `src`, `largura`, `altura`, `alt` (descrição real) e, se preciso, `foco` (ex.: `"50% 30%"`).
   - `PORTFOLIO` (7 imagens, a ordem define a composição: 1 retrato 3:4, 2 horizontal 4:3, 3 vertical 4:5, **4 panorâmica full-bleed ~16:9**, 5 quadrada, 6 retrato 2:3, 7 vertical 3:4).
   - `FOTOS.retrato` (Nicole, vertical 4:5), `FOTOS.experiencia` (panorâmica 21:9 no desktop / 4:5 no mobile — enquadre o centro), `FOTOS.planejamento` (4 verticais 4:5), `FOTOS.servicos` (3 verticais 4:5).
Somente material real e autorizado da Nicole. Nada de imagens de outras clientes, bancos de imagem como "portfólio" ou IA.

## Inserir o hero video definitivo
Único vídeo do site, sem áudio, em loop. Especificação:
- **Horizontal**: 1920×1080 (ou 1600×900), H.264 MP4, 8–12s, ≤ 4 MB, sem texto queimado, área inferior mais escura (o título fica embaixo).
- **Vertical**: 1080×1920 (ou 720×1280), mesmo corte pensado para retrato, ≤ 3 MB. **Necessário** para o mobile ter direção própria.
- **Pôster** de cada um (primeiro quadro, JPG ≤ 150 KB).
Salve em `public/videos/nicolekaspary/site/` e `public/images/nicolekaspary/site/`, e preencha `HERO_VIDEO` em `content.ts`.
Lembre de liberar a pasta no `.vercelignore` (vídeos são ignorados por padrão) — ex.: `!public/videos/nicolekaspary/site/` e `!public/videos/nicolekaspary/site/*.mp4`.
O site só baixa UMA orientação, nunca em economia de dados/2G ou com movimento reduzido, e pausa o vídeo fora da tela.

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

## Atualizar serviços
`SERVICOS.itens` em `content.ts` — as 3 categorias atuais são **preliminares** (não são os pacotes oficiais). Troque títulos/textos pelos formatos reais e use `detalhes` para itens confirmados. Não publicar preços (estratégia: valores apresentados na reunião).

## Adicionar depoimentos
`DEPOIMENTOS` em `content.ts`: `{ nome, texto, foto, casamento? }` — somente relatos reais, com autorização escrita para texto e imagem. Com 2+ relatos aparecem setas e contador.
Sem relatos: na fase de aprovação aparece a moldura "Relatos em curadoria"; com `MARCA.emAprovacao = false` a seção é ocultada.

## Contatos e analytics
- `CONTATO.instagram`, `CONTATO.whatsapp` (só dígitos, com 55), `CONTATO.email` — links só aparecem quando preenchidos.
- Eventos prontos em `window.dataLayer` (GTM/GA4) e encaminhados a `gtag`/`fbq` se instalados: `portfolio_view`, `portfolio_image_open`, `services_view`, `faq_open`, `booking_cta_click` (com `source`: hero, header, menu, services, mobile_sticky, appointment, footer), `calendly_open`, `calendly_date_selected`, `appointment_scheduled` (do evento oficial `calendly.event_scheduled`, origem validada, deduplicado), `whatsapp_click`, `instagram_click`. Nenhum dado pessoal é enviado.
- Para ativar GA4/Meta Pixel: instalar via GTM respeitando consentimento (banner de cookies) e atualizar a política de privacidade.

## Publicação definitiva
1. Preencher fotos, contatos, Calendly e (se houver) depoimentos; validar serviços e FAQ com a Nicole.
2. Política de privacidade: incluir responsável pelo tratamento (nome/CNPJ) e canal de contato; revisão jurídica; remover aviso de versão preliminar.
3. Em `content.ts`, `MARCA.emAprovacao = false` (libera indexação nesta rota e oculta molduras pendentes).
   Observação: `app/robots.ts` do projeto bloqueia todo o domínio atual; para indexar, o ideal é um **domínio próprio** apontando para esta rota (rewrite) e um robots específico para ele.
4. Domínio próprio: definir `NEXT_PUBLIC_NICOLE_SITE_URL=https://dominio-da-nicole` (canonical, Open Graph e dados estruturados passam a usar esse domínio).

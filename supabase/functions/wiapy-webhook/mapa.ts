// O que cada checkout, oferta e order bump da Wiapy libera no app.
// IDs lidos no painel em 19/09/2026 (GET api.wiapy.com/producer/checkout).
// É a ÚNICA cópia desta regra: a importação de vendas antigas
// (scripts/membros-importar.cjs) passa pelo próprio webhook para não divergir daqui.

export const CHECKOUT_PRINCIPAL = "6aa05d632868307f2b37768c"; // 100 Projetos de Brincos de Miçanga

// Ofertas do checkout principal, pelo código do link pay.wiapy.com/<código>.
// Só o Essencial (R$ 10) vem sem os bônus; as três do Completo trazem os 6.
export const OFERTA_ESSENCIAL = "_dq9DEG8vkO";
export const OFERTAS_COMPLETO = ["Ej1KaWuawT-x", "I2XmXHKdXFVQ", "Pp1tgWLL7fXt"];

export const ORDERBUMPS: Record<string, string> = {
  "6aa7c0e757a29d52f70fd676": "bolsas",
  "6aa1091618bc1c76a8d4673e": "pulseiras",
  "6aa10991a3b1f406fa5d56b0": "colares",
  "6aa109b418bc1c76a8d46a16": "pingentes",
  "6aa109dd2868307f2b4a501b": "tiaras",
  // 6aa10794b0c1c48195afbb8b = Entrega Expressa no WhatsApp: não é material, não libera nada
};

// Checkouts próprios de cada extra, criados em 19/09/2026 para o botão de desbloquear
// do app (quem não levou no pedido compra por aqui). Um produto por checkout.
export const CHECKOUTS_EXTRAS: Record<string, string> = {
  "6aae26945c2bd84427c13d76": "bolsas",     // pay.wiapy.com/S07v1mMgUXYa
  "6aae26e8cf13c78c723eec6f": "pulseiras",  // pay.wiapy.com/BCc75hXR6-tX
  "6aae26e88ac21a43377a3160": "colares",    // pay.wiapy.com/nYTSCxa58zDa
  "6aae26e85c2bd84427c13fc5": "pingentes",  // pay.wiapy.com/SIB1eqJc1Y7n
  "6aae26e85c2bd84427c13fd1": "tiaras",     // pay.wiapy.com/ZEZ3hI1cKH3R
};

// upsell (R$ 19,90), downsell (R$ 9,90) e o checkout próprio dos vídeos no app
// (pay.wiapy.com/3d3HmeQBQa9S) liberam a mesma coisa
export const CHECKOUTS_VIDEOS = ["6aa1e01db0c1c48195cf0ef8", "6aa1e08aa3b1f406fa7ab24d", "6aae26e9f72e338d159b10c0"];

// O payload documentado não traz a oferta. Procura em qualquer lugar do corpo um dos
// códigos conhecidos; sem achar, decide pelo valor. NA DÚVIDA LIBERA OS BÔNUS: travar
// quem pagou pelo Completo custa mais que dar bônus a quem pagou R$ 10.
function ehEssencial(corpo: any): boolean {
  const txt = JSON.stringify(corpo);
  if (OFERTAS_COMPLETO.some((o) => txt.includes('"' + o + '"'))) return false;
  if (txt.includes('"' + OFERTA_ESSENCIAL + '"')) return true;
  const bumps = (corpo?.checkout?.orderbump || []).reduce((s: number, b: any) => s + (b?.amount || 0), 0);
  const base = (corpo?.payment?.amount || 0) - bumps;
  const parcelado = (corpo?.payment?.installments || 0) > 1;
  return !parcelado && base >= 950 && base <= 1050;
}

// ── Carteiras em Crochê (app crochecomamor), adicionado em 21/10/2026 ──────────
// Checkout "Guia: Carteiras em Crochê". Toda compra libera a apostila ("carteiras");
// as ofertas do Kit Completo liberam também os bônus ("carteiras-bonus").
// Ofertas: Completo R$ 25,90 NwrzHig0R1M · PopUp R$ 16,90 _DPTwLpSDIeU · Back R$ 8,90 jjT2H7gPd6yo
// (as 3 são Completo) e Básico R$ 10 4EMRCFZpYH4l.
export const CHECKOUT_CARTEIRAS = "6ad7276d23173d7224230eed";
export const CARTEIRAS_BASICO = "4EMRCFZpYH4l";
export const CARTEIRAS_COMPLETO = ["NwrzHig0R1M", "_DPTwLpSDIeU", "jjT2H7gPd6yo"];
// order bumps do checkout das carteiras: outros produtos, com entrega própria na Wiapy.
// Ficam gravados para um dia entrarem no app (o app das carteiras ainda não mostra).
export const CARTEIRAS_BUMPS: Record<string, string> = {
  "6aaa7a158ac21a43370b01da": "carteiras-bump-bolsas",   // +50 Projetos de Bolsas em Crochê (R$ 7,90)
  "6ad726845a1f8daee6655b0c": "carteiras-bump-cozinha",  // Guia: Kit Cozinha em Crochê (R$ 9,90)
  // 6aa10794b0c1c48195afbb8b = Entrega Expressa no WhatsApp: não libera nada
};
// O webhook real NÃO traz a oferta (só a importação de vendas antigas traz payment.offer).
// Sem o código, decide pelo valor sem os bumps: R$ 10 à vista = Básico; o resto é Completo
// (o Back de R$ 8,90 é Completo). Na dúvida, libera os bônus.
function carteirasBasico(corpo: any): boolean {
  const txt = JSON.stringify(corpo);
  if (CARTEIRAS_COMPLETO.some((o) => txt.includes('"' + o + '"'))) return false;
  if (txt.includes('"' + CARTEIRAS_BASICO + '"')) return true;
  const bumps = (corpo?.checkout?.orderbump || []).reduce((s: number, b: any) => s + (b?.amount || 0), 0);
  const base = (corpo?.payment?.amount || 0) - bumps;
  const parcelado = (corpo?.payment?.installments || 0) > 1;
  return !parcelado && base >= 950 && base <= 1050;
}

// ── Guias de Contas (app guias-membros, guiasdecontas.vercel.app), publicado em 29/10/2026 ──
// Checkout "Guias de Contas" (produto 6aded3744086d5e44d3a27b3, 100 Projetos de Guias de Contas).
// Plano único: as duas ofertas (R$ 17,90 0y51jtcpQcxt e Back Redirect R$ 9,90 pSTsOBtu_xr)
// gravam "guias", que abre a apostila e os 4 bônus no app.
export const CHECKOUT_GUIAS = "6aded3e92c5feb79f3bbdbed";
// 13/11/2026: a página passou a ter 2 planos. Este checkout (6aded3e9…) virou o Plano Completo
// (oferta R$ 27,90; as ofertas antigas continuam valendo e também gravam "guias" = apostila + bônus).
// O Plano Básico R$ 17,90 tem checkout próprio e grava "guias-basico" = só a apostila (sem bônus).
// Os order bumps são os mesmos nos dois (se o checkout novo tiver IDs de bump novos, entram em GUIAS_BUMPS).
export const CHECKOUT_GUIAS_BASICO = "6af696052cbc3c95961987c9"; // R$ 17,90 pay.wiapy.com/ZxfIFs8C9drW (produto 6af69590…); Completo R$ 27,90 = pay.wiapy.com/CmhRU89EEFx
// Order bumps do checkout das Guias: cada um libera SÓ o seu material (decisão do Heitor em 29/10;
// de 26 a 29/10 o app liberava os 4 para toda compra). IDs criados pelo Cadastrador em 26/10.
// O webhook manda em checkout.orderbump[] o ID do BUMP; o ID do
// PRODUTO entra também por garantia (o mesmo item não é gravado duas vezes). O combo nativo de 25%
// não tem ID próprio: manda os 4 IDs de bump, e cada um grava o seu item.
export const GUIAS_BUMPS: Record<string, string[]> = {
  "6adf563100e69ea82896476e": ["guias-bump-orixas"],      // Guia dos Orixás e Entidades Ilustrado (bump)
  "6adf55153554286382d528d4": ["guias-bump-orixas"],      //   produto
  "6adf55ee358ede6a7cf59678": ["guias-bump-fundamentos"], // Fundamentos e Consagração das Guias (bump)
  "6adf54c830de42882bf8301b": ["guias-bump-fundamentos"], //   produto
  "6adf56043554286382d55a37": ["guias-bump-oracoes"],     // 50 Orações e Preces de Umbanda (bump)
  "6adf54e230de42882bf8352d": ["guias-bump-oracoes"],     //   produto
  "6adf561a00e69ea828964341": ["guias-bump-dicionario"],  // Dicionário da Umbanda - 100 Termos Explicados (bump)
  "6adf54fc00e69ea8289610a7": ["guias-bump-dicionario"],  //   produto
};

// Upsell (R$ 19,90) e downsell (R$ 9,90) do funil: 30 Projetos de Guias Trançadas
export const CHECKOUTS_GUIAS_TRANCADAS = ["6ae016923554286382f57838", "6ae017c4358ede6a7c1742b8"];
// Checkouts próprios do app (botão de desbloquear): bumps pelo dobro do preço do checkout e
// as Trançadas a R$ 19,90. Um produto por checkout. Criados pelo Cadastrador em 29/10.
export const CHECKOUTS_GUIAS_APP: Record<string, string> = {
  "6ae2dc246e359ce02d03bd4c": "guias-bump-orixas",      // R$ 9,80  pay.wiapy.com/GDkiYQEXdMrF
  "6ae2dc2e5acbb1d6d492e140": "guias-bump-fundamentos", // R$ 11,80 pay.wiapy.com/8T_yaW5MKiYN
  "6ae2dc306065182966a51953": "guias-bump-oracoes",     // R$ 11,80 pay.wiapy.com/0MGbaJCrPONH
  "6ae2dc325acbb1d6d492e29b": "guias-bump-dicionario",  // R$ 9,80  pay.wiapy.com/PrGYLw9V__N6
  "6ae2dc346065182966a51aa7": "guias-trancadas",        // R$ 19,90 pay.wiapy.com/dS_60U3AxbhH
};

// ── HIDRODIAG (app hidrodiag-membros), adicionado em 01/11/2026 ──────────────
// Plano único de R$ 17,90 desde 01/11/2026 (120 fichas + 4 bônus). Checkout principal 6ae57ac4…:
// R$ 17,90 YgwbY8V64Ly1 e Back Redirect R$ 9,90 rGZJgMY8Jzr. As ofertas do tempo dos 2 planos
// (Completo R$ 37 rK16EAFPIItC, PopUp R$ 24,90 lvSRzCsllM8) e o checkout 6ae57ae1… do Cadastrador
// saíram da página. Toda compra grava "hidrodiag" (fichas, PDF) e "hidrodiag-completo" (bônus).
// O order bump é a Entrega Expressa no WhatsApp: não libera nada.
export const CHECKOUTS_HIDRODIAG = ["6ae57ac42da3da6ee2a99130", "6ae57ae1c2ac364fc51eee05"];

// ── 100 Pulseiras de Miçanga no Tear (no mesmo app clubedajuh), adicionado em 28/11/2026 ──
// Quiz pulseirasdemicangas.vercel.app → checkout R$ 27 pay.wiapy.com/uEcpk9xgJR.
// Toda compra grava "tear" (o 2º produto principal do app) e "bonus" (os bônus da miçanga,
// que cobrem os prometidos no quiz). Bumps iguais aos do checkout dos brincos:
// WhatsApp (não libera nada), bolsas, brincos (bump novo, libera o "principal") e colares.
export const CHECKOUT_TEAR = "6b03cff0ba649e6c361190ef"; // ex-Vovocao reaproveitado (28/11); o 6b0ae0ba ficou sem e-mail verificado
export const TEAR_BUMPS: Record<string, string> = {
  "6aa7c0e757a29d52f70fd676": "bolsas",     // +50 Projetos de Bolsas de Miçanga (R$ 7,90)
  "6b0ae0b4262e40853645ea05": "principal",  // +100 Projetos de Brincos de Miçanga (R$ 5,90)
  "6aa10991a3b1f406fa5d56b0": "colares",    // +50 Projetos de Colares de Miçanga (R$ 5,90)
  // 6aa10794b0c1c48195afbb8b = Entrega Expressa no WhatsApp: não libera nada
};

export function itensDoPagamento(corpo: any): { item: string; origem: string }[] {
  const ck = corpo?.checkout?.id || corpo?.checkout?._id;
  const out: { item: string; origem: string }[] = [];
  if (ck === CHECKOUT_TEAR) {
    out.push({ item: "tear", origem: ck }, { item: "bonus", origem: ck });
    // "leve todos" também vem com os bumps listados em orderbump[]
    const vistos = new Set<string>();
    for (const b of corpo?.checkout?.orderbump || []) {
      const id = b?.id || b?._id || b;
      const item = TEAR_BUMPS[id];
      if (!item || vistos.has(item)) continue;
      vistos.add(item);
      out.push({ item, origem: id });
    }
    return out;
  }
  if (CHECKOUTS_HIDRODIAG.includes(ck)) {
    return [{ item: "hidrodiag", origem: ck }, { item: "hidrodiag-completo", origem: ck }];
  }
  if (ck === CHECKOUT_GUIAS || (CHECKOUT_GUIAS_BASICO && ck === CHECKOUT_GUIAS_BASICO)) {
    out.push({ item: ck === CHECKOUT_GUIAS ? "guias" : "guias-basico", origem: ck });
    // "leve todos" (payment.orderbump_all) também vem com os bumps listados em orderbump[]
    const vistos = new Set<string>();
    for (const b of corpo?.checkout?.orderbump || []) {
      const id = b?.id || b?._id || b;
      for (const item of GUIAS_BUMPS[id] || []) {
        if (vistos.has(item)) continue;
        vistos.add(item);
        out.push({ item, origem: id });
      }
    }
    return out;
  }
  if (CHECKOUTS_GUIAS_TRANCADAS.includes(ck)) return [{ item: "guias-trancadas", origem: ck }];
  if (CHECKOUTS_GUIAS_APP[ck]) return [{ item: CHECKOUTS_GUIAS_APP[ck], origem: ck }];
  if (ck === CHECKOUT_CARTEIRAS) {
    out.push({ item: "carteiras", origem: ck });
    if (!carteirasBasico(corpo)) out.push({ item: "carteiras-bonus", origem: ck });
    for (const b of corpo?.checkout?.orderbump || []) {
      const id = b?.id || b?._id || b;
      if (CARTEIRAS_BUMPS[id]) out.push({ item: CARTEIRAS_BUMPS[id], origem: id });
    }
    return out;
  }
  if (ck === CHECKOUT_PRINCIPAL) {
    out.push({ item: "principal", origem: ck });
    if (!ehEssencial(corpo)) out.push({ item: "bonus", origem: ck });
    for (const b of corpo?.checkout?.orderbump || []) {
      const id = b?.id || b?._id || b;
      if (ORDERBUMPS[id]) out.push({ item: ORDERBUMPS[id], origem: id });
    }
  } else if (CHECKOUTS_VIDEOS.includes(ck)) {
    out.push({ item: "videos", origem: ck });
  } else if (CHECKOUTS_EXTRAS[ck]) {
    out.push({ item: CHECKOUTS_EXTRAS[ck], origem: ck });
  } else if (ORDERBUMPS[ck]) {
    // o order bump comprado sozinho, pelo link avulso (era o botão do app antes dos
    // checkouts próprios; fica para quem ainda tiver o link antigo)
    out.push({ item: ORDERBUMPS[ck], origem: ck });
  }
  return out;
}

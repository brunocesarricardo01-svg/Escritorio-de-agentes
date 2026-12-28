// Leitura de contas a pagar para o escritório. PUBLICADA em 28/12/2026 (versão 25 da Central).
// Para mexer de novo, parta de uma cópia recém-baixada do Google (clasp pull), nunca da cópia antiga do computador.
//
// 1) Em doGet, dentro de "if (p.formato === 'json') {", antes de "return apiResumoLojas_();":
//
//    if (p.modo === 'pagar') {
//      const ha = CFG.getProperty('ADMIN_TOKEN_HASH');
//      if (!ha || !p.token2 || !iguaisConst_(sha256hex_(p.token2), ha)) {
//        return ContentService.createTextOutput(JSON.stringify({ ok: false, erro: 'não autorizado (pagar)' })).setMimeType(ContentService.MimeType.JSON);
//      }
//      return apiPagarLojas_();
//    }
//
// 2) Esta função, junto das outras de leitura. Só contas em aberto; nada é gravado.
function apiPagarLojas_() {
  const contas = lerCol_('contas').map(function (x) { return x.data; })
    .filter(function (c) { return c && !c.pago && /^\d{4}-\d{2}-\d{2}$/.test(c.venc || ''); })
    .map(function (c) { return { loja: c.loja, venc: c.venc, fav: String(c.fav || '').slice(0, 40), valor: +c.valor || 0 }; })
    .sort(function (a, b) { return a.venc.localeCompare(b.venc); });
  return ContentService.createTextOutput(JSON.stringify({ ok: true, contas: contas }))
    .setMimeType(ContentService.MimeType.JSON);
}

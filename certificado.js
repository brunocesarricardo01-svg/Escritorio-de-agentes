/* ===========================================================
   certificado.js — roda à parte, chamado por empresas.js com
   --openssl-legacy-provider: muitos certificados A1 ainda usam a
   criptografia antiga (RC2), que o Node recusa sem essa opção.
   Assim a opção vale só aqui, e não no escritório inteiro.

   Entra pela entrada padrão: { pfx (base64), senha, corpo? }
   Sem corpo, só confere se o certificado abre. Com corpo, envia à Sefaz.
   =========================================================== */
const tls = require('tls');
const https = require('https');

const sair = r => process.stdout.write(JSON.stringify(r), () => process.exit(0));

let entrada = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', d => entrada += d);
process.stdin.on('end', () => {
  try {
    const { pfx, senha, corpo } = JSON.parse(entrada);
    const dados = Buffer.from(pfx, 'base64');
    tls.createSecureContext({ pfx: dados, passphrase: senha });
    if (!corpo) return sair({ ok: true });

    const ca = tls.getCACertificates ? [...tls.rootCertificates, ...tls.getCACertificates('system')] : undefined;
    const req = https.request({
      host: 'www1.nfe.fazenda.gov.br', path: '/NFeDistribuicaoDFe/NFeDistribuicaoDFe.asmx', method: 'POST',
      pfx: dados, passphrase: senha, ca, timeout: 60000,
      headers: {
        'Content-Type': 'application/soap+xml; charset=utf-8; action="http://www.portalfiscal.inf.br/nfe/wsdl/NFeDistribuicaoDFe/nfeDistDFeInteresse"',
        'Content-Length': Buffer.byteLength(corpo)
      }
    }, res => {
      let s = '';
      res.setEncoding('utf8');
      res.on('data', d => { s += d; if (s.length > 3e7) req.destroy(); });
      res.on('end', () => sair(res.statusCode === 200 ? { ok: true, resposta: s }
        : { ok: false, erro: 'a Sefaz respondeu HTTP ' + res.statusCode }));
    });
    req.on('timeout', () => req.destroy(new Error('a Sefaz demorou demais')));
    req.on('error', e => sair({ ok: false, erro: e.message }));
    req.end(corpo);
  } catch (e) { sair({ ok: false, erro: e.message }); }
});

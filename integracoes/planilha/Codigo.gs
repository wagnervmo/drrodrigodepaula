/**
 * Recebe os formulários do site do Dr. Rodrigo de Paula e grava na aba "Leads".
 *
 * Como usar: veja o arquivo LEIA-ME.md desta mesma pasta.
 * Cole este código inteiro no Apps Script da planilha (Extensões > Apps Script).
 *
 * Dados sensíveis (LGPD): as respostas falam de procedimentos estéticos.
 * Mantenha a planilha restrita à equipe e não ligue ela a ferramentas de anúncio.
 */

// ---------------------------------------------------------------------
// CONFIGURAÇÃO
// ---------------------------------------------------------------------

// Token opcional para dificultar envios falsos. Se preencher aqui, preencha
// O MESMO texto em PLANILHA_TOKEN no arquivo assets/js/form.js do site.
// Deixe '' (vazio) para não usar.
var TOKEN = '';

var NOME_DA_ABA = 'Leads';
var TAMANHO_MAXIMO = 10000; // caracteres do pedido inteiro

var COLUNAS = [
  ['recebido_em',              'Data/hora'],
  ['nome',                     'Nome'],
  ['email',                    'E-mail'],
  ['whatsapp',                 'WhatsApp'],
  ['cidade',                   'Cidade'],
  ['cf_incomodo',              'O que mais incomoda'],
  ['cf_procedimento_anterior', 'Procedimento anterior'],
  ['cf_prazo_cirurgia',        'Prazo da cirurgia'],
  ['cf_deslocamento',          'Deslocamento'],
  ['utm_source',               'utm_source'],
  ['utm_medium',               'utm_medium'],
  ['utm_campaign',             'utm_campaign'],
  ['utm_content',              'utm_content'],
  ['utm_term',                 'utm_term'],
  ['pagina',                   'Página de origem']
];

// ---------------------------------------------------------------------
// NÃO PRECISA MEXER DAQUI PARA BAIXO
// ---------------------------------------------------------------------

function doGet() {
  return resposta_({ ok: true, mensagem: 'Recebedor de formulários ativo.' });
}

function doPost(e) {
  var corpo = (e && e.postData && e.postData.contents) || '';
  if (!corpo || corpo.length > TAMANHO_MAXIMO) {
    return resposta_({ ok: false, erro: 'tamanho' });
  }

  var dados;
  try {
    dados = JSON.parse(corpo);
  } catch (err) {
    return resposta_({ ok: false, erro: 'json' });
  }
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
    return resposta_({ ok: false, erro: 'json' });
  }

  // Armadilha para robôs: se o campo escondido veio preenchido, finge que deu certo e ignora.
  if (texto_(dados.empresa, 200)) {
    return resposta_({ ok: true });
  }

  if (TOKEN && dados.token !== TOKEN) {
    return resposta_({ ok: false, erro: 'token' });
  }

  var erro = valida_(dados);
  if (erro) {
    return resposta_({ ok: false, erro: erro });
  }

  var linha = COLUNAS.map(function (c) {
    if (c[0] === 'recebido_em') return new Date();
    if (c[0] === 'whatsapp') return "'" + soDigitos_(dados.whatsapp); // mantém como texto
    return protege_(texto_(dados[c[0]], c[0] === 'pagina' ? 500 : 250));
  });

  var trava = LockService.getScriptLock();
  try {
    trava.waitLock(20000);
  } catch (err) {
    return resposta_({ ok: false, erro: 'ocupado' });
  }
  try {
    aba_().appendRow(linha);
  } finally {
    trava.releaseLock();
  }
  return resposta_({ ok: true });
}

function valida_(d) {
  if (d.lgpd !== true) return 'lgpd';
  if (!texto_(d.nome, 250)) return 'nome';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(texto_(d.email, 250))) return 'email';
  var zap = soDigitos_(d.whatsapp);
  if (zap.length < 10 || zap.length > 15) return 'whatsapp';
  return '';
}

function aba_() {
  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  var aba = planilha.getSheetByName(NOME_DA_ABA);
  if (!aba) {
    aba = planilha.insertSheet(NOME_DA_ABA);
  }
  if (aba.getLastRow() === 0) {
    aba.appendRow(COLUNAS.map(function (c) { return c[1]; }));
    aba.setFrozenRows(1);
  }
  return aba;
}

function texto_(v, max) {
  if (v === null || v === undefined) return '';
  return String(v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);
}

function soDigitos_(v) {
  return texto_(v, 40).replace(/\D/g, '');
}

// Impede que um texto vire fórmula na planilha (ex.: começar com "=").
function protege_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function resposta_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

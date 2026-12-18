/* Detalhe do produto: mostra os dados e os lotes de um produto já cadastrado.
   Abra com ?produto=unidade, ?produto=caixa ou ?produto=granel. */

// ---------------------------------------------------------------
// Dados de exemplo (com back-end, troque pelo retorno da API)
//  - unidade: quantidade em unidades
//  - caixa:   quantidade dos lotes em CAIXAS; preço do lote é o da caixa
//  - granel:  quantidade em kg
// ---------------------------------------------------------------
const PRODUTOS = {
  unidade: {
    formato: 'unidade',
    nome: 'Biscoito Recheado Chocolate 130 g',
    marca: 'Biscoitos Delícia',
    fornecedor: 'Distribuidora Alimentos Central',
    categoria: 'Biscoitos e doces',
    foto: { simbolo: 'biscoito', fundo: 'linear-gradient(145deg, #eadfd3, #cdbba8)' },
    codigo: { rotulo: 'Código (EAN)', valor: '7898912345678', dica: 'Código de barras lido e identificado', relerCodigo: true },
    local: 'Prateleira A2',
    precoPadrao: 3.8,
    aviso: 30,
    descricao: 'Biscoito recheado sabor chocolate, crocante por fora com recheio cremoso. Pacote fechado de 130g, ideal para lanches rápidos e consumo individual. Conservar em local seco, fresco e arejado.',
    lotes: [
      { codigo: 'L-2409-01', qtd: 6,  validade: '2026-12-24', preco: 2.9 },
      { codigo: 'L-2410-01', qtd: 8,  validade: '2027-01-02', preco: 3.3 },
      { codigo: 'L-2410-02', qtd: 10, validade: '2027-10-15', preco: 3.8 }
    ]
  },
  caixa: {
    formato: 'caixa',
    porCaixa: 12,
    nome: 'Mel de Laranjeira 300 g (Caixa c/ 12)',
    marca: 'Temperos de Mel',
    fornecedor: 'Apicultura Sol Nascente',
    categoria: 'Mel e derivados',
    foto: { simbolo: 'caixa-mel', fundo: 'linear-gradient(145deg, #f1e3cc, #d9bd96)' },
    codigo: { rotulo: 'Código (EAN / DUN)', valor: '17898912345675', dica: 'Código de barras da caixa (DUN-14) identificado', relerCodigo: true },
    local: 'Prateleira B1',
    precoPadrao: 346.8,
    aviso: 30,
    descricao: 'Caixa fechada com 12 potes de mel de laranjeira de 300 g cada. Embalagem de atacado reforçada com separadores internos. Conservar em local seco, fresco e protegido da luz.',
    lotes: [
      { codigo: 'L-2409-01', qtd: 1, validade: '2026-12-24', preco: 294.0 },
      { codigo: 'L-2410-01', qtd: 1, validade: '2027-01-05', preco: 346.8 },
      { codigo: 'L-2410-02', qtd: 2, validade: '2027-10-15', preco: 346.8 }
    ]
  },
  granel: {
    formato: 'granel',
    medida: 'kg',
    nome: 'Castanha-do-Pará Inteira (a granel)',
    marca: 'Naturais da Terra',
    fornecedor: 'Distribuidora Amazônia Natural',
    categoria: 'Granel',
    foto: { simbolo: 'castanha', fundo: 'linear-gradient(145deg, #c58a5c, #8a5430)' },
    codigo: { rotulo: 'Código (EAN / Interno)', valor: 'GR-001', dica: 'Código interno gerado para produto a granel (sem EAN)', relerCodigo: false },
    local: 'Pote 14 / Gôndola central',
    precoPadrao: 89.9,
    aviso: 15,
    descricao: 'Castanhas-do-pará inteiras, safra nova, selecionadas. Armazenar em recipiente hermético, em local fresco e seco.',
    lotes: [
      { codigo: 'L-GRO377', qtd: 3,   validade: '2026-12-24', preco: 62.9 },
      { codigo: 'L-GRO391', qtd: 4,   validade: '2027-01-02', preco: 69.9 },
      { codigo: 'L-GRO425', qtd: 8.5, validade: '2027-09-10', preco: 89.9 }
    ]
  }
};

const produto = PRODUTOS[new URLSearchParams(location.search).get('produto')] || PRODUTOS.unidade;
produto.lotes.forEach((l, i) => { l.id = i + 1; });
document.title = produto.nome + ' · Temperos de Mel';

// ---------------------------------------------------------------
// Formatação e cálculos
// ---------------------------------------------------------------
const fmtNumero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
const fmtMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const numero = (n) => fmtNumero.format(n);
const moeda = (n) => fmtMoeda.format(n); // mantém o espaço sem quebra entre R$ e o valor
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ehCaixa = produto.formato === 'caixa';
const ehGranel = produto.formato === 'granel';

// Quantidade na unidade-base do estoque (un. ou kg)
const qtdBase = (l) => (ehCaixa ? l.qtd * produto.porCaixa : l.qtd);
const totalBase = () => produto.lotes.reduce((soma, l) => soma + qtdBase(l), 0);
const textoBase = (n) => numero(n) + ' ' + (ehGranel ? produto.medida : 'un.');

function diasAte(iso) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Math.round((new Date(iso + 'T00:00:00') - hoje) / 86400000);
}

function situacao(iso) {
  const d = diasAte(iso);
  let texto;
  if (d < 0) texto = 'Vencido há ' + (-d) + (d === -1 ? ' dia' : ' dias');
  else if (d === 0) texto = 'Vence hoje';
  else if (d <= 60) texto = 'Vence em ' + d + (d === 1 ? ' dia' : ' dias');
  else {
    const m = Math.round(d / 30.44);
    texto = 'Vence em ' + m + (m === 1 ? ' mês' : ' meses');
  }
  const classe = d <= 7 ? 'critico' : d <= 30 ? 'atencao' : 'seguro';
  return { texto, classe };
}

const dataBR = (iso) => iso.split('-').reverse().join('/');

function dataISO(br) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((br || '').trim());
  if (!m) return null;
  const [, d, mes, a] = m;
  const data = new Date(+a, +mes - 1, +d);
  const valida = data.getFullYear() === +a && data.getMonth() === +mes - 1 && data.getDate() === +d;
  return valida ? a + '-' + mes + '-' + d : null;
}

function lerPreco(texto) {
  let t = String(texto).replace(/[^\d,.-]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : NaN;
}

const lotesOrdenados = () => [...produto.lotes].sort((a, b) => a.validade.localeCompare(b.validade));

// ---------------------------------------------------------------
// Montagem da tela
// ---------------------------------------------------------------
const icone = (id) => '<svg><use href="#' + id + '"/></svg>';
const iconeG = (id) => '<svg class="icone"><use href="#' + id + '"/></svg>';

function campo(icon, rotulo, valor, extra) {
  return '<div class="campo ' + (extra || '') + '"><span class="rotulo">' + icone(icon) + rotulo +
    '</span><span class="valor">' + esc(valor) + '</span></div>';
}

function secaoBasica() {
  return '<section class="secao"><h2>Informações básicas</h2>' +
    '<div class="linha-foto">' +
      '<div class="foto-produto" style="background:' + produto.foto.fundo + '">' +
        '<svg aria-hidden="true"><use href="#' + produto.foto.simbolo + '"/></svg></div>' +
      '<span><span class="nome-foto">Foto do produto</span>' +
        '<span class="selo-ativo">' + iconeG('i-check') + 'Ativo no sistema</span></span>' +
    '</div>' +
    '<div style="margin-top:14px">' + campo('i-etiqueta', 'Nome do produto', produto.nome, 'campo-largo') + '</div>' +
    '<div class="grade-campos">' +
      campo('i-sacola', 'Marca', produto.marca) +
      campo('i-caminhao', 'Fornecedor', produto.fornecedor) +
    '</div>' +
    '<span class="subrotulo">Categoria</span>' +
    '<div class="chips"><span class="chip selecionado">' + esc(produto.categoria) + '</span></div>' +
  '</section>';
}

function secaoCodigo() {
  const c = produto.codigo;
  const botao = c.relerCodigo
    ? '<a href="escanear.html" class="btn-lapis" aria-label="Ler o código de barras novamente">' + iconeG('i-scan') + '</a>'
    : '';
  return '<section class="secao"><h2>Código de barras</h2>' +
    '<div class="campo campo-largo campo-codigo"><div class="corpo">' +
      '<span class="rotulo">' + icone('i-leitura') + esc(c.rotulo) + '</span>' +
      '<span class="valor">' + esc(c.valor) + '</span></div>' + botao + '</div>' +
    '<p class="dica">' + esc(c.dica) + '</p></section>';
}

function secaoEstoque() {
  const total = totalBase();
  const caixas = produto.lotes.reduce((s, l) => s + l.qtd, 0);
  const composicao = ehCaixa
    ? '<span class="composicao">' + numero(caixas) + (caixas === 1 ? ' caixa' : ' caixas') + ' × ' + produto.porCaixa + ' un.</span>'
    : '';

  // Distribuição por faixa de validade (em quantidade)
  const faixas = { critico: 0, atencao: 0, seguro: 0 };
  produto.lotes.forEach((l) => { faixas[situacao(l.validade).classe] += qtdBase(l); });
  const barra = total > 0
    ? '<div class="barra-validade" role="img" aria-label="' +
        textoBase(faixas.critico) + ' vencem em até 7 dias; ' + textoBase(faixas.atencao) +
        ' de 8 a 30 dias; ' + textoBase(faixas.seguro) + ' com mais de 30 dias">' +
        ['critico', 'atencao', 'seguro'].filter((k) => faixas[k] > 0)
          .map((k) => '<span class="faixa ' + k + '" style="flex-grow:' + faixas[k] + '"></span>').join('') +
      '</div>'
    : '';

  return '<section class="secao"><h2>Estoque</h2>' +
    '<div class="estoque-resumo">' +
      '<div class="estoque-total"><span class="rotulo-total">Total em estoque</span>' +
        '<strong class="numero">' + textoBase(total) + '</strong>' + composicao + '</div>' +
      campo('i-pin', 'Local', produto.local) +
    '</div>' + barra +
    '<ul class="legenda"><li><i class="ponto critico"></i>Vence em até 7 dias</li>' +
      '<li><i class="ponto atencao"></i>8 a 30 dias</li>' +
      '<li><i class="ponto seguro"></i>Mais de 30 dias</li></ul>' +
  '</section>';
}

function secaoPrecos() {
  const p = produto.precoPadrao;
  if (ehCaixa) {
    return '<section class="secao"><h2>Preços</h2><div class="grade-campos" style="margin-top:0">' +
      campo('i-carrinho', 'Preço de 1 caixa', moeda(p)) +
      campo('i-carrinho', 'Preço por unidade', moeda(p / produto.porCaixa)) +
    '</div><p class="dica">Preço padrão de venda. Cada caixa fechada tem ' + produto.porCaixa +
    ' un. e pode ser vendida inteira ou por unidade. Cada lote pode ter um preço diferente, se você quiser.</p></section>';
  }
  const un = ehGranel ? produto.medida : 'un.';
  return '<section class="secao"><h2>Preços</h2>' +
    campo('i-carrinho', 'Preço de venda padrão (' + un + ')', moeda(p), 'campo-largo') +
    '<p class="dica">Preço cobrado por ' + (ehGranel ? 'quilo' : 'unidade') +
    '. Cada lote pode ter um preço diferente, se você quiser.</p></section>';
}

function dadoLote(rotulo, valor, antigo) {
  return '<div class="campo"><span class="rotulo">' + rotulo + '</span><span class="valor">' + valor + '</span>' +
    (antigo ? '<s class="preco-antigo">' + antigo + '</s>' : '') + '</div>';
}

function cartaoLote(l) {
  const s = situacao(l.validade);
  const promo = l.preco < produto.precoPadrao - 0.004;
  let dados;

  if (ehCaixa) {
    const n = l.qtd;
    dados = '<div class="lote-dados dois">' +
      dadoLote('Quantidade', n + ' cx. = ' + n * produto.porCaixa + ' un.') +
      dadoLote('Validade', dataBR(l.validade)) +
      dadoLote('Preço de 1 caixa', moeda(l.preco), promo ? moeda(produto.precoPadrao) : '') +
      dadoLote('Preço por unidade', moeda(l.preco / produto.porCaixa), promo ? moeda(produto.precoPadrao / produto.porCaixa) : '') +
    '</div>';
  } else {
    const un = ehGranel ? produto.medida : 'un.';
    dados = '<div class="lote-dados tres">' +
      dadoLote('Quantidade', numero(l.qtd) + ' ' + un) +
      dadoLote('Validade', dataBR(l.validade)) +
      dadoLote('Preço/' + un, moeda(l.preco), promo ? moeda(produto.precoPadrao) : '') +
    '</div>';
  }

  return '<article class="lote ' + s.classe + '">' +
    '<header class="lote-topo"><h3>' + esc(l.codigo) + '</h3><span class="lote-status">' + s.texto + '</span></header>' +
    dados +
    '<button type="button" class="btn-lote" data-editar-lote="' + l.id + '">Editar lote ou preço</button>' +
  '</article>';
}

function secaoLotes() {
  return '<section class="secao"><h2>Lotes e validades</h2>' +
    '<p class="sub-lotes">O lote que vence primeiro aparece no topo e deve ser vendido antes.</p>' +
    '<div class="lista-lotes">' + lotesOrdenados().map(cartaoLote).join('') + '</div>' +
    '<button type="button" class="btn-reposicao" id="adicionar-reposicao" aria-haspopup="dialog">' +
      iconeG('i-mais') + 'Adicionar reposição</button>' +
    campo('i-sino', 'Avisar antes de vencer', produto.aviso + ' dias', 'campo-largo campo-aviso') +
  '</section>';
}

function secaoObservacoes() {
  return '<section class="secao"><h2>Observações</h2>' +
    campo('i-doc', 'Descrição', produto.descricao, 'campo-largo') + '</section>';
}

const detalhe = document.getElementById('detalhe');

function desenhar() {
  detalhe.innerHTML = secaoBasica() + secaoCodigo() + secaoEstoque() + secaoPrecos() + secaoLotes() + secaoObservacoes();
}

function avisar(mensagem) {
  if (window.EstoqueModal && typeof EstoqueModal.avisar === 'function') EstoqueModal.avisar(mensagem);
}

// ---------------------------------------------------------------
// Editar lote ou preço
// ---------------------------------------------------------------
const modalLote = document.getElementById('modal-lote');
const formLote = document.getElementById('form-lote');
const campoPreco = document.getElementById('lote-preco');
const campoValidade = document.getElementById('lote-validade');
const erroLote = document.getElementById('lote-erro');
const equivale = document.getElementById('lote-equivale');
let loteEditando = null;

function mostrarEquivalencia() {
  if (!ehCaixa) return;
  const v = lerPreco(campoPreco.value);
  equivale.hidden = !(v > 0);
  if (v > 0) equivale.textContent = 'Equivale a ' + moeda(v / produto.porCaixa) + ' por unidade.';
}

function abrirEdicao(id) {
  loteEditando = produto.lotes.find((l) => l.id === id);
  if (!loteEditando) return;
  const un = ehGranel ? produto.medida : 'un.';
  document.getElementById('lote-sub').textContent = loteEditando.codigo + ' · ' + produto.nome;
  document.getElementById('lote-rotulo-preco').textContent = ehCaixa ? 'Preço de 1 caixa' : 'Preço por ' + (ehGranel ? 'kg' : 'unidade (' + un + ')');
  campoPreco.value = moeda(loteEditando.preco);
  campoValidade.value = dataBR(loteEditando.validade);
  erroLote.hidden = true;
  mostrarEquivalencia();
  modalLote.showModal();
}

campoPreco.addEventListener('input', mostrarEquivalencia);

campoValidade.addEventListener('input', () => {
  const d = campoValidade.value.replace(/\D/g, '').slice(0, 8);
  campoValidade.value = d.replace(/^(\d{2})(\d)/, '$1/$2').replace(/^(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
});

document.getElementById('lote-padrao').addEventListener('click', () => {
  campoPreco.value = moeda(produto.precoPadrao);
  mostrarEquivalencia();
});

document.getElementById('lote-cancelar').addEventListener('click', () => modalLote.close());
modalLote.addEventListener('click', (e) => { if (e.target === modalLote) modalLote.close(); });

formLote.addEventListener('submit', (e) => {
  e.preventDefault();
  const preco = lerPreco(campoPreco.value);
  const validade = dataISO(campoValidade.value);

  if (!(preco > 0)) { erroLote.textContent = 'Informe um preço válido, maior que zero.'; erroLote.hidden = false; campoPreco.focus(); return; }
  if (!validade) { erroLote.textContent = 'Informe a validade no formato dd/mm/aaaa.'; erroLote.hidden = false; campoValidade.focus(); return; }

  // Com back-end, envie a alteração para a API aqui
  loteEditando.preco = preco;
  loteEditando.validade = validade;
  modalLote.close();
  desenhar();
  avisar('Lote ' + loteEditando.codigo + ' atualizado.');
});

// ---------------------------------------------------------------
// Adicionar reposição (usa o modal "Adicionar ao estoque")
// ---------------------------------------------------------------
function adicionarReposicao() {
  if (!window.EstoqueModal) return;
  const antes = totalBase();

  EstoqueModal.abrir({
    nome: produto.nome,
    atual: antes,
    preco: ehCaixa ? produto.precoPadrao / produto.porCaixa : produto.precoPadrao,
    lote: lotesOrdenados()[0] ? lotesOrdenados()[0].codigo : '',
    aoConfirmar(r) {
      const adicionado = r.novoEstoque - antes;
      const validade = dataISO(r.validade);
      if (!(adicionado > 0) || !validade) return;

      const precoUn = r.preco > 0 ? r.preco : (ehCaixa ? produto.precoPadrao / produto.porCaixa : produto.precoPadrao);
      const precoLote = ehCaixa ? precoUn * produto.porCaixa : precoUn;

      produto.lotes.push({
        id: Math.max(0, ...produto.lotes.map((l) => l.id)) + 1,
        codigo: r.lote || 'L-' + (produto.lotes.length + 1),
        qtd: ehCaixa ? adicionado / produto.porCaixa : adicionado,
        validade,
        preco: precoLote
      });
      if (r.preco > 0) produto.precoPadrao = precoLote;

      desenhar();
      avisar('Reposição adicionada: ' + textoBase(adicionado));
    }
  });
}

// ---------------------------------------------------------------
// Eventos da tela
// ---------------------------------------------------------------
detalhe.addEventListener('click', (e) => {
  const editar = e.target.closest('[data-editar-lote]');
  if (editar) return abrirEdicao(+editar.dataset.editarLote);
  if (e.target.closest('#adicionar-reposicao')) adicionarReposicao();
});

desenhar();

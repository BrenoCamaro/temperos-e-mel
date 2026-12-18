/* Modal de entrada de estoque, compartilhado por detalhe-produto.html ("Adicionar ao estoque")
   e sem-estoque.html ("Repor produto").
   O HTML do modal (dialog#modal-estoque) fica em cada página, porque os textos mudam;
   o comportamento fica aqui.

   Uso:
     EstoqueModal.abrir({
       nome: 'Mel de Laranjeira 300 g',
       atual: 0,                 // estoque atual, em unidades
       preco: 26.5,              // último preço de venda
       lote: '0288',             // lote sugerido
       formato: 'unidade',       // opcional: unidade | caixa | granel
       unidadesPorCaixa: 12,     // opcional
       aoConfirmar: (r) => { ... }  // r: { adicionado, novoEstoque, lote, validade, preco, formato }
     });
*/
const EstoqueModal = (() => {
  const medidas = {
    kg: { rotulo: 'kg', passo: 0.25, casas: 2, padrao: 1 },
    g:  { rotulo: 'g',  passo: 50,   casas: 0, padrao: 500 },
    l:  { rotulo: 'L',  passo: 0.25, casas: 2, padrao: 1 },
    ml: { rotulo: 'mL', passo: 50,   casas: 0, padrao: 500 }
  };

  const $ = (id) => document.getElementById(id);
  const modal = $('modal-estoque');
  const form = $('form-estoque');
  const campoQtd = $('qtd');
  const campoUpc = $('upc');
  const campoPeso = $('peso');
  const campoMedida = $('medida');
  const campoLote = $('lote');
  const campoValidade = $('validade');
  const campoPreco = $('preco');
  const MAX_QTD = 9999;

  const estado = { formato: 'unidade', qtd: 1, upc: 12, peso: 1 };
  let produto = { atual: 0, preco: 0 };
  let aoConfirmar = null;

  const numero = (n, casas = 0) =>
    n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  const moeda = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const plural = (n, singular, pluralTxt) => (n === 1 ? singular : pluralTxt);
  const soDigitos = (txt) => txt.replace(/\D/g, '');

  function dataValida(texto) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
    if (!m) return false;
    const [d, mes, a] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const data = new Date(a, mes - 1, d);
    return data.getFullYear() === a && data.getMonth() === mes - 1 && data.getDate() === d;
  }

  function atualizar() {
    const f = estado.formato;
    const medida = medidas[campoMedida.value];

    $('bloco-caixa').hidden = f !== 'caixa';
    $('bloco-peso').hidden = f !== 'granel';
    $('qtd-unidade').textContent = f === 'caixa' ? 'cx.' : 'un.';

    // Não sobrescreve o campo que a pessoa está digitando
    if (document.activeElement !== campoQtd) campoQtd.value = estado.qtd || '';
    if (document.activeElement !== campoUpc) campoUpc.value = estado.upc || '';
    if (document.activeElement !== campoPeso) campoPeso.value = numero(estado.peso, medida.casas);

    $('qtd-menos').disabled = estado.qtd <= 1;
    $('upc-menos').disabled = estado.upc <= 1;
    $('peso-menos').disabled = estado.peso - medida.passo < medida.passo / 2;

    const sufixo = f === 'caixa' ? 'cx' : 'un';
    document.querySelectorAll('#atalhos .atalho').forEach((b) => {
      b.textContent = '+' + b.dataset.soma + ' ' + sufixo;
    });

    const conta = $('conta');
    if (f === 'caixa') {
      conta.hidden = false;
      conta.innerHTML = `${estado.qtd} ${plural(estado.qtd, 'caixa', 'caixas')} × ${estado.upc} un. = <strong>+${numero(estado.qtd * estado.upc)} unidades</strong>`;
    } else if (f === 'granel') {
      conta.hidden = false;
      conta.innerHTML = `${estado.qtd} un. × ${numero(estado.peso, medida.casas)} ${medida.rotulo} = <strong>+${numero(estado.qtd * estado.peso, medida.casas)} ${medida.rotulo}</strong>`;
    } else {
      conta.hidden = true;
    }

    const adicionado = f === 'caixa' ? estado.qtd * estado.upc : estado.qtd;
    const detalhe = f === 'caixa'
      ? `${estado.qtd} ${plural(estado.qtd, 'caixa', 'caixas')}`
      : `${estado.qtd} ${plural(estado.qtd, 'unidade', 'unidades')}`;
    $('novo-estoque').innerHTML =
      `Novo estoque: <strong>${numero(produto.atual + adicionado)} un. (+${detalhe})</strong>`;

    $('ultimo-preco').textContent =
      `Último preço: ${moeda(produto.preco)} (por ${f === 'granel' ? medida.rotulo : 'unidade'})`;

    $('confirmar-estoque').disabled = !(estado.qtd >= 1 && (f !== 'caixa' || estado.upc >= 1));
  }

  function definirQtd(valor) {
    estado.qtd = Math.max(0, Math.min(MAX_QTD, valor));
    atualizar();
  }

  function abrir(opcoes) {
    produto = {
      nome: opcoes.nome || '',
      atual: opcoes.atual || 0,
      preco: opcoes.preco || 0,
      formato: opcoes.formato || 'unidade',
      unidadesPorCaixa: opcoes.unidadesPorCaixa || 12
    };
    aoConfirmar = opcoes.aoConfirmar || null;

    estado.formato = produto.formato;
    estado.qtd = 1;
    estado.upc = produto.unidadesPorCaixa;
    campoMedida.value = 'kg';
    estado.peso = medidas.kg.padrao;

    document.querySelector(`input[name="entrada"][value="${estado.formato}"]`).checked = true;
    $('estoque-produto').textContent = produto.nome;
    $('estoque-atual').textContent = `Estoque atual: ${numero(produto.atual)} un.`;
    $('estoque-atual').classList.toggle('zerado', produto.atual === 0);
    campoLote.value = opcoes.lote || '';
    campoValidade.value = '';
    campoPreco.value = produto.preco > 0 ? moeda(produto.preco) : '';
    $('caixa-validade').classList.remove('invalido');
    $('erro-validade').hidden = true;

    atualizar();
    modal.showModal();
  }

  // Fechar
  modal.querySelector('[data-fechar]').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });

  // Tipo de entrada
  document.querySelectorAll('input[name="entrada"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      estado.formato = radio.value;
      atualizar();
    });
  });

  // Quantidade recebida
  $('qtd-menos').addEventListener('click', () => definirQtd(estado.qtd - 1));
  $('qtd-mais').addEventListener('click', () => definirQtd(estado.qtd + 1));
  campoQtd.addEventListener('input', () => {
    campoQtd.value = soDigitos(campoQtd.value);
    definirQtd(Number(campoQtd.value) || 0);
  });
  campoQtd.addEventListener('blur', atualizar);
  campoQtd.addEventListener('focus', () => campoQtd.select());

  document.querySelectorAll('#atalhos .atalho').forEach((botao) => {
    botao.addEventListener('click', () => definirQtd(estado.qtd + Number(botao.dataset.soma)));
  });

  // Unidades por caixa
  $('upc-menos').addEventListener('click', () => { estado.upc = Math.max(1, estado.upc - 1); atualizar(); });
  $('upc-mais').addEventListener('click', () => { estado.upc = Math.min(999, estado.upc + 1); atualizar(); });
  campoUpc.addEventListener('input', () => {
    campoUpc.value = soDigitos(campoUpc.value);
    estado.upc = Number(campoUpc.value) || 0;
    atualizar();
  });
  campoUpc.addEventListener('blur', () => { estado.upc = Math.max(1, estado.upc); atualizar(); });
  campoUpc.addEventListener('focus', () => campoUpc.select());

  // Peso (granel)
  function mudarPeso(delta) {
    const m = medidas[campoMedida.value];
    const novo = Math.round((estado.peso + delta) * 100) / 100;
    estado.peso = Math.max(m.passo, novo);
    atualizar();
  }
  $('peso-menos').addEventListener('click', () => mudarPeso(-medidas[campoMedida.value].passo));
  $('peso-mais').addEventListener('click', () => mudarPeso(medidas[campoMedida.value].passo));
  campoPeso.addEventListener('input', () => {
    const n = parseFloat(campoPeso.value.replace(/\./g, '').replace(',', '.'));
    if (n > 0) { estado.peso = n; atualizar(); }
  });
  campoPeso.addEventListener('blur', () => {
    campoPeso.value = numero(estado.peso, medidas[campoMedida.value].casas);
  });
  campoPeso.addEventListener('focus', () => campoPeso.select());
  campoMedida.addEventListener('change', () => {
    estado.peso = medidas[campoMedida.value].padrao;
    atualizar();
  });

  // Máscaras: validade e preço
  campoValidade.addEventListener('input', () => {
    const d = soDigitos(campoValidade.value).slice(0, 8);
    campoValidade.value = d.replace(/^(\d{2})(\d)/, '$1/$2').replace(/^(\d{2}\/\d{2})(\d)/, '$1/$2');
    $('caixa-validade').classList.remove('invalido');
    $('erro-validade').hidden = true;
  });

  campoPreco.addEventListener('input', () => {
    const d = soDigitos(campoPreco.value);
    campoPreco.value = d ? moeda(Number(d) / 100) : '';
  });
  campoPreco.addEventListener('focus', () => campoPreco.select());

  // Aviso depois de confirmar
  let temporizador;
  function avisar(texto) {
    const aviso = $('aviso-estoque');
    aviso.textContent = texto;
    aviso.classList.add('visivel');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => aviso.classList.remove('visivel'), 3200);
  }

  // Confirmar
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!dataValida(campoValidade.value)) {
      $('caixa-validade').classList.add('invalido');
      $('erro-validade').hidden = false;
      campoValidade.focus();
      return;
    }

    const adicionado = estado.formato === 'caixa' ? estado.qtd * estado.upc : estado.qtd;
    const resultado = {
      adicionado,
      novoEstoque: produto.atual + adicionado,
      lote: campoLote.value.trim(),
      validade: campoValidade.value,
      preco: Number(soDigitos(campoPreco.value)) / 100,
      formato: estado.formato
    };

    modal.close();
    if (aoConfirmar) aoConfirmar(resultado);
  });

  return { abrir, avisar, numero, moeda };
})();

// Põe na página "Portfolio" a abertura, a chuva e a landing completa, iguais ao site.
// Só apaga e refaz os quadros desta versão; o resto da página não muda.
// As seções, os textos e a chuva vêm do site: extrair.mjs lê a página e imagens.py junta tudo aqui.
const DADOS = /* DADOS */ null
const PAGINA = 'Portfolio'
const MARCA = 'abertura-v2'
const FAM = 'Inter Tight'
const W = 1440
const H = 900
const L = 60
const LUZ = 230
const C = {
  noite: '#0A0A0C',
  azul: '#1F5FC8',
  azulMedio: '#3B80E8',
  azulClaro: '#8FBDFB',
  branco: '#FFFFFF',
  fio: '#96A5C3',
  cinza: '#808080',
}
const rgb = (h) => ({
  r: parseInt(h.slice(1, 3), 16) / 255,
  g: parseInt(h.slice(3, 5), 16) / 255,
  b: parseInt(h.slice(5, 7), 16) / 255,
})
const tinta = (c, o = 1) => [{ type: 'SOLID', color: rgb(C[c]), opacity: o }]
const cor = (c, a) => ({ ...rgb(C[c]), a })

function texto(str, tam, estilo, o = {}) {
  const t = figma.createText()
  t.fontName = { family: FAM, style: estilo }
  t.fontSize = tam
  t.lineHeight = { unit: 'PERCENT', value: o.linha || 130 }
  t.letterSpacing = { unit: 'PERCENT', value: o.espaco || 0 }
  t.characters = str
  t.fills = tinta(o.cor || 'branco')
  return t
}
const mudar = (trigger, destino, dur) => ({
  trigger,
  actions: [
    {
      type: 'NODE',
      destinationId: destino.id,
      navigation: 'CHANGE_TO',
      transition: dur
        ? { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: dur }
        : null,
    },
  ],
})
const depois = (s) => ({ type: 'AFTER_TIMEOUT', timeout: s })

function variantes(pg, nome, lista) {
  const set = figma.combineAsVariants(lista, pg)
  set.name = nome
  set.layoutMode = 'HORIZONTAL'
  set.layoutWrap = 'WRAP'
  set.itemSpacing = set.counterAxisSpacing = 80
  set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 80
  set.resize(W, set.height)
  set.fills = tinta('noite')
  return set
}

// Luz: acende rápido onde o mouse entra e leva 0,8 s para sumir. É isso que forma o rastro.
async function criarLuz(pg) {
  const nomes = [
    'Apagada',
    'Acesa',
    'Passando',
    ...Array.from({ length: 8 }, (_, i) => `Espera ${i + 1}`),
  ]
  const v = {}
  for (const n of nomes) {
    const c = figma.createComponent()
    c.name = 'Estado=' + n
    c.resize(L, L)
    c.clipsContent = false
    c.fills = tinta('azul', 0.001)
    const e = figma.createEllipse()
    e.name = 'Luz'
    e.resize(LUZ, LUZ * 0.78)
    e.x = (L - e.width) / 2
    e.y = (L - e.height) / 2
    e.fills = [
      {
        type: 'GRADIENT_RADIAL',
        gradientTransform: [
          [1, 0, 0],
          [0, 1, 0],
        ],
        gradientStops: [
          { position: 0, color: cor('azulMedio', 1) },
          { position: 0.3, color: cor('azulMedio', 0.8) },
          { position: 0.6, color: cor('azul', 0.35) },
          { position: 1, color: cor('azul', 0) },
        ],
      },
    ]
    e.opacity = n === 'Acesa' || n === 'Passando' ? 1 : 0
    c.appendChild(e)
    pg.appendChild(c)
    v[n] = c
  }
  const set = variantes(pg, 'Abertura nova / Luz', Object.values(v))
  const entra = mudar({ type: 'MOUSE_ENTER', delay: 0 }, v.Acesa, 0.12)
  await v.Apagada.setReactionsAsync([entra])
  await v.Acesa.setReactionsAsync([mudar({ type: 'MOUSE_LEAVE', delay: 0 }, v.Apagada, 0.8)])
  await v.Passando.setReactionsAsync([mudar(depois(0.05), v.Apagada, 1), entra])
  for (let i = 1; i <= 8; i++)
    await v[`Espera ${i}`].setReactionsAsync([
      mudar(depois(0.15 + i * 0.08), v.Passando, 0.18),
      entra,
    ])
  return { set, v }
}

const NOME = 288
const PROFUNDIDADE = 8

// "Rafael Porto" no centro. O "r" fica a 8 px do "t", como no site (o Figma soma o ajuste da fonte).
function criarNome(f) {
  const t = texto('Rafael Porto', NOME, 'Medium', { linha: 95, espaco: -6 })
  t.setRangeLetterSpacing(9, 10, { unit: 'PERCENT', value: -0.4 })
  f.appendChild(t)
  t.x = 40 - NOME * 0.06
  t.y = (H - t.height) / 2
  return t
}

function quadro(pg, nome, fundo) {
  const f = figma.createFrame()
  f.name = nome
  f.resize(W, H)
  f.fills = tinta(fundo)
  f.clipsContent = true
  pg.appendChild(f)
  return f
}

// Contador no canto: cada dígito é uma fita vista por uma janela da altura de um número.
function carregamento(pg) {
  const f = quadro(pg, '1. Carregando (canto, dígitos girando)', 'azul')
  const tam = 230
  const alt = tam * 0.84
  const larg = tam * 0.6
  const pct = texto('%', tam, 'Medium', { linha: 84, espaco: -5 })
  f.appendChild(pct)
  pct.x = W - 40 - pct.width
  pct.y = 40
  ;[
    ['0', '1', 0],
    ['8', '9', 0],
    ['6', '7', 0.62],
  ].forEach(([de, para, giro], i) => {
    const janela = figma.createFrame()
    janela.name = 'Dígito ' + (i + 1)
    janela.resize(larg, alt)
    janela.fills = []
    janela.clipsContent = true
    f.appendChild(janela)
    janela.x = pct.x - larg * (3 - i)
    janela.y = 40
    ;[de, para].forEach((d, n) => {
      const t = texto(d, tam, 'Medium', { linha: 84 })
      janela.appendChild(t)
      t.x = (larg - t.width) / 2
      t.y = (n - giro) * alt
    })
  })
  return f
}

// tipo: 'viva' (aperte play) 'parada' (imagem do efeito) ou 'coberta' (sem a dica).
function abertura(pg, nome, luz, tipo) {
  const f = quadro(pg, nome, 'noite')
  const letras = criarNome(f)
  const y0 = H / 2 + 20
  const luzes = []
  for (let y = 0; y < H; y += L)
    for (let x = 0; x < W; x += L) {
      const cx = x + L / 2
      const cy = y + L / 2
      const noCaminho = Math.abs(cy - (y0 + 55 * Math.sin(cx / 170))) < L * 0.5
      let e = 'Apagada'
      if (noCaminho && tipo === 'viva') e = 'Espera ' + Math.min(8, 1 + Math.floor((cx / W) * 8))
      const acesa = tipo === 'parada' && cx > 560 && cx < 1130
      const alvo = y0 - 40 + 110 * Math.sin((cx - 560) / 130)
      if (acesa && Math.abs(cy - alvo) < L * 0.55) e = 'Acesa'
      const i = luz.v[e].createInstance()
      i.name = 'Luz'
      f.appendChild(i)
      i.x = x
      i.y = y
      if (e === 'Acesa') i.opacity = 0.45 + (0.55 * (cx - 560)) / 570
      luzes.push(i)
    }
  figma.group(luzes, f).name = 'Luz que segue o mouse'

  // Fora das letras a luz perde a cor e quase some: vira a fumaça cinza.
  const recorte = (rotulo) => {
    const placa = figma.createRectangle()
    placa.resize(W + 40, H + 40)
    f.appendChild(placa)
    placa.x = placa.y = -20
    const copia = letras.clone()
    f.appendChild(copia)
    copia.x = letras.x
    copia.y = letras.y
    const v = figma.subtract([placa, copia], f)
    v.name = rotulo
    return v
  }
  const semCor = recorte('Tira a cor fora das letras')
  semCor.fills = tinta('cinza')
  semCor.blendMode = 'COLOR'
  const escuro = recorte('Escurece fora das letras')
  escuro.fills = tinta('noite', 0.92)
  escuro.strokes = tinta('fio', 0.14)
  escuro.strokeWeight = 1

  f.appendChild(letras)
  letras.x += PROFUNDIDADE
  letras.y += PROFUNDIDADE
  const fundo = figma.union([letras], f)
  fundo.name = 'Segunda camada do contorno'
  fundo.fills = []
  fundo.strokes = tinta('fio', 0.11)
  fundo.strokeWeight = 1

  if (tipo === 'coberta') return f
  const baixo = texto('Down', 22, 'Medium', { linha: 120, cor: 'azulMedio' })
  const cima = texto('Scroll', 22, 'Medium', { linha: 120, cor: 'azulMedio' })
  f.appendChild(cima)
  f.appendChild(baixo)
  baixo.x = W - 40 - baixo.width
  baixo.y = 390 - baixo.height
  cima.x = baixo.x - 24
  cima.y = baixo.y - cima.height
  return f
}

const solido = (c, opacity = 1) => (c ? [{ type: 'SOLID', color: c, opacity }] : [])
const imagem = (b64) => [
  { type: 'IMAGE', scaleMode: 'FILL', imageHash: figma.createImage(figma.base64Decode(b64)).hash },
]

// Refaz uma seção do site com textos editáveis, nas mesmas posições.
function secao(pai, dados) {
  const f = figma.createFrame()
  f.name = dados.nome
  f.resize(dados.w, dados.h)
  f.fills = solido(dados.fundo)
  f.clipsContent = true
  pai.appendChild(f)
  for (const i of dados.itens) {
    let n
    if (i.tipo === 'texto') {
      n = texto(i.texto, i.tam, i.peso)
      n.lineHeight = { unit: 'PIXELS', value: i.alt }
      n.letterSpacing = { unit: 'PIXELS', value: i.espaco }
      n.fills = solido(i.cor)
      if (i.sublinhado) n.textDecoration = 'UNDERLINE'
    } else if (i.tipo === 'svg') n = figma.createNodeFromSvg(i.svg)
    else {
      n = figma.createRectangle()
      n.resize(i.w, i.h)
      n.fills = i.tipo === 'imagem' ? imagem(DADOS.retrato) : solido(i.fundo)
      if (i.borda) n.strokes = solido(i.borda)
    }
    n.name = i.nome
    f.appendChild(n)
    n.x = i.x
    n.y = i.y
  }
  return f
}

// O nome sem luz: só o contorno duplo, que é o que fica atrás da chuva.
function nomeApagado(pai, d, rotulo) {
  const f = figma.createFrame()
  f.name = rotulo
  f.resize(d.w, d.h)
  f.fills = tinta('noite')
  f.clipsContent = true
  pai.appendChild(f)
  const letras = d.secoes[0].itens.filter((i) => i.tipo === 'texto' && i.tam > 50)
  for (const [desvio, forca] of [
    [d.w > 700 ? PROFUNDIDADE : 4, 0.11],
    [0, 0.14],
  ]) {
    const linhas = letras.map((i) => {
      const t = texto(i.texto, i.tam, 'Medium', { espaco: -6 })
      t.lineHeight = { unit: 'PIXELS', value: i.alt }
      const r = i.texto.indexOf('rto')
      if (r >= 0) t.setRangeLetterSpacing(r, r + 1, { unit: 'PERCENT', value: -0.4 })
      f.appendChild(t)
      t.x = i.x + desvio
      t.y = i.y + desvio
      return t
    })
    const v = figma.union(linhas, f)
    v.name = 'Contorno do nome'
    v.fills = []
    v.strokes = tinta('fio', forca)
    v.strokeWeight = 1
  }
  return f
}

// Projetos com o mouse em cima: a imagem aparece no meio da linha (o Figma não segue o ponteiro).
async function criarPrevia(pg, d) {
  const LADO = 403
  const dados = d.secoes.find((s) => s.nome === 'Projetos')
  const estados = ['Sem mouse', ...d.linhas.map((l) => l.nome)]
  const lista = estados.map((estado, e) => {
    const c = figma.createComponent()
    c.name = 'Mouse=' + estado
    c.resize(dados.w, dados.h)
    c.fills = []
    pg.appendChild(c)
    const f = secao(c, dados)
    const linha = d.linhas[e - 1]
    if (linha)
      for (const n of f.children) {
        const cy = n.y + n.height / 2
        if (n.type !== 'TEXT' || cy < linha.y || cy > linha.y + linha.h) continue
        if (n.name === linha.nome) {
          n.x -= 20
          n.fills = [{ type: 'SOLID', color: { r: 0.53, g: 0.565, b: 0.64 } }]
        } else n.x += 14
      }
    const perto = linha || d.linhas[0]
    const janela = figma.createFrame()
    janela.name = 'Imagem'
    janela.resize(LADO, LADO)
    janela.clipsContent = true
    janela.fills = []
    f.appendChild(janela)
    janela.x = 520
    janela.y = Math.min(dados.h - LADO, Math.max(0, perto.y + perto.h / 2 - LADO / 2))
    d.linhas.forEach((l, i) => {
      const arte = figma.createFrame()
      arte.name = 'Arte ' + l.nome
      arte.resize(LADO, LADO)
      arte.fills = solido(l.fundo)
      janela.appendChild(arte)
      arte.y = (i - Math.max(0, e - 1)) * LADO
      const v = figma.createNodeFromSvg(l.svg)
      v.rescale((LADO * 0.68) / v.width)
      arte.appendChild(v)
      v.x = (LADO - v.width) / 2
      v.y = (LADO - v.height) / 2
    })
    const selo = figma.createFrame()
    selo.name = 'Selo'
    selo.resize(78, 68)
    selo.fills = tinta('noite')
    f.appendChild(selo)
    selo.x = janela.x + (LADO - 78) / 2
    selo.y = janela.y + (LADO - 68) / 2
    const ver = texto('Ver', 18, 'Medium')
    selo.appendChild(ver)
    ver.x = (78 - ver.width) / 2
    ver.y = (68 - ver.height) / 2
    if (!linha) janela.opacity = selo.opacity = 0
    return c
  })
  const set = variantes(pg, 'Projetos / Mouse em cima', lista)
  const fora = { type: 'MOUSE_LEAVE', delay: 0 }
  for (const [e, c] of lista.entries()) {
    for (const [i, l] of d.linhas.entries()) {
      const area = figma.createRectangle()
      area.name = 'Área ' + l.nome
      area.resize(dados.w, l.h)
      area.fills = tinta('branco', 0.001)
      c.appendChild(area)
      area.y = l.y
      if (i !== e - 1)
        await area.setReactionsAsync([mudar({ type: 'MOUSE_ENTER', delay: 0 }, lista[i + 1], 0.5)])
    }
    if (e) await c.setReactionsAsync([mudar(fora, lista[0], 0.4)])
  }
  return { set, lista }
}

// GIF da chuva: parado mostra o meio da passagem; no play, vai e volta em ciclo.
function chuva(f, d, tipo) {
  const r = figma.createRectangle()
  r.name = 'Chuva (anima no play)'
  r.resize(d.w, d.h)
  r.fills = imagem(d.chuva[tipo])
  f.appendChild(r)
  return f
}

// Página inteira, na ordem da rolagem.
function landing(pg, rotulo, d, primeira, previa) {
  const L = figma.createFrame()
  L.name = rotulo
  L.resize(d.w, d.h)
  L.fills = tinta('branco')
  L.layoutMode = 'VERTICAL'
  L.counterAxisSizingMode = 'FIXED'
  L.primaryAxisSizingMode = 'AUTO'
  L.overflowDirection = 'VERTICAL'
  pg.appendChild(L)
  if (primeira) {
    const c = primeira.clone()
    c.name = 'Nome'
    L.appendChild(c)
  } else nomeApagado(L, d, 'Nome')
  chuva(nomeApagado(L, d, 'Passagem em chuva: preto para branco'), d, 'inicio')
  for (const dados of d.secoes.slice(1)) {
    if (dados.nome === 'Contato') {
      const f = figma.createFrame()
      f.name = 'Passagem em chuva: branco para azul'
      f.resize(d.w, d.h)
      f.fills = tinta('branco')
      f.clipsContent = true
      const atras = L.children[L.children.length - 1].clone()
      f.appendChild(atras)
      atras.x = 0
      atras.y = Math.min(0, d.h - atras.height)
      L.appendChild(f)
      chuva(f, d, 'contato')
    }
    if (previa && dados.nome === 'Projetos') {
      const i = previa.lista[0].createInstance()
      i.name = 'Projetos (passe o mouse no play)'
      L.appendChild(i)
    } else secao(L, dados)
  }
  return L
}

// A chuva passo a passo: cada variante troca sozinha para a próxima, uma vez só.
async function criarQueda(pg, d) {
  const passos = d.passos.inicio.map((b64, i) => {
    const c = figma.createComponent()
    c.name = 'Passo=' + String(i + 1).padStart(2, '0')
    c.resize(W, H)
    c.fills = imagem(b64)
    pg.appendChild(c)
    return c
  })
  const set = variantes(pg, 'Abertura nova / Chuva', passos)
  set.resize(7 * (W + 80) + 80, set.height)
  for (let i = 0; i < passos.length - 1; i++)
    await passos[i].setReactionsAsync([mudar(depois(0.07), passos[i + 1])])
  return { set, passos }
}

// Depois da chuva: tela branca parada, e cada parte aparece devagar no lugar, como no site.
function entrada(pg, tela) {
  const parte = (n) => {
    if (n.y < 100) return 4
    if (n.y > H - 150) return 3
    return n.name.startsWith('APIs') ? 2 : 1
  }
  return ['tela em branco', 'primeira linha', 'segunda linha', 'botões'].map((rotulo, passo) => {
    const f = tela.clone()
    f.name = `${7 + passo}. Entrada: ${rotulo}`
    pg.appendChild(f)
    for (const n of f.children) if (parte(n) > passo) n.opacity = 0
    return f
  })
}

const ir = (trigger, destino, transition) => ({
  trigger,
  actions: [{ type: 'NODE', destinationId: destino.id, navigation: 'NAVIGATE', transition }],
})

async function main() {
  await figma.loadAllPagesAsync()
  const pg = figma.root.children.find((p) => p.name === PAGINA)
  if (!pg) throw new Error('Não achei a página "' + PAGINA + '".')
  await figma.setCurrentPageAsync(pg)
  await figma.loadFontAsync({ family: FAM, style: 'Medium' })
  await figma.loadFontAsync({ family: FAM, style: 'Regular' })
  // As opções que não foram escolhidas ficam guardadas à direita.
  const antigas = pg.children.filter(
    (n) => n.getPluginData('animacoes') === '1' || n.name.includes('opção azul'),
  )
  for (const n of [...pg.children])
    if (n.getPluginData(MARCA) === '1' && !antigas.includes(n)) n.remove()
  const outros = pg.children.filter((n) => !antigas.includes(n))
  const antiga = outros.find((n) => n.name.startsWith('Abertura: aperte play'))
  const x = Math.max(...outros.map((n) => n.x + n.width)) + 160
  const y = antiga ? antiga.y : 0

  const feitos = []
  try {
    const luz = await criarLuz(pg)
    feitos.push(luz.set)
    const carrega = carregamento(pg)
    feitos.push(carrega)
    const viva = abertura(pg, '2. Abertura: aperte play e passe o mouse', luz, 'viva')
    feitos.push(viva)
    const parada = abertura(pg, '3. Abertura: imagem parada do efeito', luz, 'parada')
    feitos.push(parada)
    const { desktop, celular } = DADOS
    const tela = secao(pg, desktop.secoes[1])
    tela.name = '5. Segunda tela'
    feitos.push(tela)
    const meio = chuva(
      nomeApagado(pg, desktop, '4. Rolando: a chuva consome o nome'),
      desktop,
      'inicio',
    )
    feitos.push(meio)
    const queda = await criarQueda(pg, desktop)
    feitos.push(queda.set)
    const caindo = nomeApagado(pg, desktop, '6. Protótipo: a chuva cai uma vez')
    feitos.push(caindo)
    caindo.appendChild(queda.passos[0].createInstance())
    ;[carrega, viva, parada, meio, tela, caindo].forEach((n, i) => {
      n.x = x + (i % 2) * (W + 120)
      n.y = y + Math.floor(i / 2) * (H + 120)
    })
    const previa = await criarPrevia(pg, desktop)
    feitos.push(previa.set)
    const completa = landing(pg, 'Landing completa (1440)', desktop, parada, previa)
    feitos.push(completa)
    completa.x = x + 2 * (W + 120)
    completa.y = y
    const movel = landing(pg, 'Landing completa: celular (390)', celular)
    feitos.push(movel)
    movel.x = completa.x + W + 120
    movel.y = y
    let direita = movel.x + movel.width + 480
    for (const n of antigas) {
      if (!n.name.startsWith('Antiga: ')) n.name = 'Antiga: ' + n.name
      n.x = direita
      n.y = y
      direita += n.width + 120
    }
    queda.set.x = x
    queda.set.y = y + Math.max(completa.height, movel.height) + 480
    previa.set.x = x
    previa.set.y = queda.set.y + queda.set.height + 240
    const passos = entrada(pg, tela)
    feitos.push(...passos)
    passos.forEach((n, i) => {
      n.x = x + (i % 2) * (W + 120)
      n.y = y + (4 + Math.floor(i / 2)) * (H + 120)
    })
    luz.set.x = x
    luz.set.y = y + 3 * (H + 120)
    const suave = (type, duration, extra) => ({
      type,
      easing: { type: 'EASE_IN_AND_OUT' },
      duration,
      ...extra,
    })
    // O Figma não tem gatilho de rolagem: no protótipo, o clique faz esse papel.
    await carrega.setReactionsAsync([
      ir(depois(1.1), viva, suave('PUSH', 0.9, { direction: 'TOP', matchLayers: false })),
    ])
    const desce = suave('MOVE_OUT', 0.8, { direction: 'BOTTOM', matchLayers: false })
    await viva.setReactionsAsync([ir({ type: 'ON_CLICK' }, caindo, null)])
    await caindo.setReactionsAsync([ir(depois(1.1), passos[0], null)])
    for (const [i, n] of passos.entries())
      await n.setReactionsAsync([
        ir(depois(i ? 0.01 : 0.3), passos[i + 1] || tela, suave('SMART_ANIMATE', 0.8)),
      ])
    await tela.setReactionsAsync([ir({ type: 'ON_CLICK' }, viva, desce)])
    pg.flowStartingPoints = [
      ...pg.flowStartingPoints.filter(
        (p) => !['Abertura nova', 'Landing completa', 'Landing no celular'].includes(p.name),
      ),
      { nodeId: carrega.id, name: 'Abertura nova' },
      { nodeId: completa.id, name: 'Landing completa' },
      { nodeId: movel.id, name: 'Landing no celular' },
    ]
    figma.viewport.scrollAndZoomIntoView([completa, movel])
    pg.selection = []
  } finally {
    for (const n of feitos) if (!n.removed) n.setPluginData(MARCA, '1')
  }
}
main().then(
  () => figma.closePlugin('Abertura nova montada'),
  (e) => figma.closePlugin('Erro: ' + e.message),
)

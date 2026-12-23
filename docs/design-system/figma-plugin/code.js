// Põe o carregamento e a abertura nova na página "Portfolio", ao lado da abertura antiga.
// Só apaga e refaz os quadros desta versão; a antiga e o resto da página não mudam.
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
const FRASE = 'Desenvolvedor Back-End.\nAPIs, integrações e automações.'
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

function botao(pai, str, cheio) {
  const b = figma.createFrame()
  b.name = 'Botão: ' + str
  b.layoutMode = 'HORIZONTAL'
  b.primaryAxisSizingMode = b.counterAxisSizingMode = 'AUTO'
  b.paddingLeft = b.paddingRight = 24
  b.paddingTop = b.paddingBottom = 17
  b.fills = cheio ? tinta('branco') : []
  if (!cheio) b.strokes = tinta('branco', 0.6)
  b.appendChild(texto(str, 16, 'Medium', { cor: cheio ? 'noite' : 'branco' }))
  pai.appendChild(b)
  return b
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

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]
const PIXEL = 10

// Quadrados de 10 px de uma cor só, em um único vetor.
function pixels(pai, nome, linhas, cor, y0, ligado) {
  let d = ''
  for (let y = 0; y < linhas; y++)
    for (let x = 0; x < W / PIXEL; x++) {
      if (!ligado((BAYER[y % 4][x % 4] + 0.5) / 16, y)) continue
      const [a, b] = [x * PIXEL, y * PIXEL]
      d += `M ${a} ${b} L ${a + PIXEL} ${b} L ${a + PIXEL} ${b + PIXEL} L ${a} ${b + PIXEL} Z `
    }
  const v = figma.createVector()
  v.name = nome
  v.vectorPaths = [{ windingRule: 'NONZERO', data: d.trim() }]
  v.fills = tinta(cor)
  v.strokes = []
  pai.appendChild(v)
  const topo = [...Array(linhas).keys()].find((y) =>
    BAYER[y % 4].some((b) => ligado((b + 0.5) / 16, y)),
  )
  v.y = y0 + topo * PIXEL
}

// Segunda tela: azul, com menu, frase e botões, que se desfaz em pixels até o branco.
function segunda(pg, nome) {
  const f = quadro(pg, nome, 'azul')
  const marca = texto('Rafael Porto', 16, 'Medium')
  f.appendChild(marca)
  marca.x = 40
  marca.y = 32
  let dir = W - 40
  for (const s of ['Contato', 'Sobre', 'Serviços', 'Projetos']) {
    const t = texto(s, 16, 'Medium')
    f.appendChild(t)
    t.x = dir - t.width
    t.y = 32
    dir = t.x - 36
  }
  const topo = H - 24 * PIXEL
  const branco = figma.createRectangle()
  branco.name = 'Branco'
  branco.resize(W, 24 * PIXEL)
  branco.fills = tinta('branco')
  f.appendChild(branco)
  branco.y = topo
  const nivel = (b, y) => Math.min(3, Math.floor((1 - (y + 0.5) / 24) * 3 + b))
  ;['azulClaro', 'azulMedio', 'azul'].forEach((cor, i) =>
    pixels(f, 'Pixels: ' + cor, 24, cor, topo, (b, y) => nivel(b, y) === i + 1),
  )
  const b1 = botao(f, 'Ver projetos', true)
  b1.x = 40
  b1.y = topo - 45 - b1.height
  const b2 = botao(f, 'Falar comigo', false)
  b2.x = b1.x + b1.width + 12
  b2.y = b1.y
  const frase = texto(FRASE, 80, 'Medium', { linha: 108, espaco: -4.5 })
  f.appendChild(frase)
  frase.x = 40
  frase.y = (64 + b1.y - frase.height) / 2
  return f
}

// Passagem do preto para o branco pelos três azuis. Em cima é transparente: o nome aparece atrás.
const PASSAGEM = 32
function passagem(pai, y0) {
  const nivel = (b, y) => Math.min(4, Math.floor(((y + 0.5) / PASSAGEM) * 4 + b))
  ;['azul', 'azulMedio', 'azulClaro', 'branco'].forEach((cor, i) =>
    pixels(pai, 'Pixels: ' + cor, PASSAGEM, cor, y0, (b, y) => nivel(b, y) === i + 1),
  )
}

// Opção branca da segunda tela, com menu, frase e botões.
function segundaBranca(pg, nome) {
  const f = quadro(pg, nome, 'branco')
  const marca = texto('Rafael Porto', 16, 'Medium', { cor: 'noite' })
  f.appendChild(marca)
  marca.x = 40
  marca.y = 32
  let dir = W - 40
  for (const s of ['Contato', 'Sobre', 'Serviços', 'Projetos']) {
    const t = texto(s, 16, 'Medium', { cor: 'noite' })
    f.appendChild(t)
    t.x = dir - t.width
    t.y = 32
    dir = t.x - 36
  }
  const b1 = botao(f, 'Ver projetos', true)
  b1.fills = tinta('azul')
  b1.children[0].fills = tinta('branco')
  b1.x = 40
  b1.y = H - 45 - b1.height
  const b2 = botao(f, 'Falar comigo', false)
  b2.strokes = tinta('noite')
  b2.children[0].fills = tinta('noite')
  b2.x = b1.x + b1.width + 12
  b2.y = b1.y
  const frase = texto(FRASE, 80, 'Medium', { linha: 108, espaco: -4.5, cor: 'noite' })
  f.appendChild(frase)
  frase.x = 40
  frase.y = (64 + b1.y - frase.height) / 2
  return f
}

// Meio da rolagem: a passagem sobe em pixels por cima do nome, que não se mexe.
function rolando(pg, nome, luz, tela) {
  const f = abertura(pg, nome, luz, 'coberta')
  const y0 = 300
  passagem(f, y0)
  const copia = tela.clone()
  copia.name = 'Segunda tela subindo'
  f.appendChild(copia)
  copia.x = 0
  copia.y = y0 + PASSAGEM * PIXEL
  return f
}

// Página inteira, na ordem da rolagem. Depois do azul, reaproveita as seções da Landing que já existe.
function landing(pg, nomeDoQuadro, parada, tela, antiga, branca) {
  const secoes = antiga.children
  const inicio = secoes.findIndex((n) => n.name === 'Projetos')
  if (inicio < 0) throw new Error('Não achei a seção Projetos na Landing.')
  const L = quadro(pg, nomeDoQuadro, 'branco')
  L.layoutMode = 'VERTICAL'
  L.counterAxisSizingMode = 'FIXED'
  L.primaryAxisSizingMode = 'AUTO'
  const nome = parada.clone()
  nome.name = '1. Nome'
  L.appendChild(nome)
  const sobe = figma.createFrame()
  sobe.name = 'Passagem: preto para ' + (branca ? 'branco' : 'azul')
  sobe.resize(W, (branca ? PASSAGEM : 16) * PIXEL)
  sobe.fills = tinta('noite')
  L.appendChild(sobe)
  if (branca) passagem(sobe, 0)
  else pixels(sobe, 'Pixels que sobem', 16, 'azul', 0, (b, y) => (y + 0.5) / 16 > b)
  const apresentacao = tela.clone()
  apresentacao.name = '2. Apresentação'
  L.appendChild(apresentacao)
  let n = 3
  for (const s of secoes.slice(inicio)) {
    const c = s.clone()
    c.name = s.name.startsWith('Passagem') ? 'Passagem: branco para azul' : n++ + '. ' + s.name
    L.appendChild(c)
  }
  return L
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
  for (const n of [...pg.children]) if (n.getPluginData(MARCA) === '1') n.remove()
  const outros = [...pg.children]
  const antiga = outros.find((n) => n.name.startsWith('Abertura: aperte play'))
  const base = outros.find((n) => n.name === 'Landing: desktop 1440')
  if (!base) throw new Error('Não achei a Landing: desktop 1440.')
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
    const tela = segundaBranca(pg, '5. Segunda tela')
    feitos.push(tela)
    const meio = rolando(pg, '4. Rolando: os pixels sobem por cima do nome', luz, tela)
    feitos.push(meio)
    ;[carrega, viva, parada, meio, tela].forEach((n, i) => {
      n.x = x + (i % 2) * (W + 120)
      n.y = y + Math.floor(i / 2) * (H + 120)
    })
    // A branca foi a escolhida. A azul fica à direita, só para comparar.
    const completa = landing(
      pg,
      'Landing completa: branca, escolhida (1440)',
      parada,
      tela,
      base,
      true,
    )
    feitos.push(completa)
    completa.x = x + 2 * (W + 120)
    completa.y = y
    const telaAzul = segunda(pg, 'Segunda tela azul')
    feitos.push(telaAzul)
    const outra = landing(pg, 'Landing completa: opção azul (1440)', parada, telaAzul, base, false)
    feitos.push(outra)
    telaAzul.remove()
    outra.x = completa.x + W + 120
    outra.y = y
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
    const sobe = suave('MOVE_IN', 0.8, { direction: 'TOP', matchLayers: false })
    const desce = suave('MOVE_OUT', 0.8, { direction: 'BOTTOM', matchLayers: false })
    await viva.setReactionsAsync([ir({ type: 'ON_CLICK' }, tela, sobe)])
    await tela.setReactionsAsync([ir({ type: 'ON_CLICK' }, viva, desce)])
    pg.flowStartingPoints = [
      ...pg.flowStartingPoints.filter((p) => p.name !== 'Abertura nova'),
      { nodeId: carrega.id, name: 'Abertura nova' },
    ]
    figma.viewport.scrollAndZoomIntoView([completa, outra])
    pg.selection = []
  } finally {
    for (const n of feitos) if (!n.removed) n.setPluginData(MARCA, '1')
  }
}
main().then(
  () => figma.closePlugin('Abertura nova montada'),
  (e) => figma.closePlugin('Erro: ' + e.message),
)

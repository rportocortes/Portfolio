// Monta a página "MVP - Landing Page". Só apaga e refaz o que está nessa página.
const RETRATO =
  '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'
const PAGINA = 'MVP - Landing Page'
const C = {
  azul: '#1F5FC8',
  azulMedio: '#3B80E8',
  azulClaro: '#8FBDFB',
  branco: '#FFFFFF',
  noite: '#04081A',
  cinza: '#5B6478',
  linha: '#D5DCE8',
}
const NOMES = {
  azul: 'Azul',
  azulMedio: 'Azul médio',
  azulClaro: 'Azul claro',
  branco: 'Branco',
  noite: 'Noite',
  cinza: 'Texto de apoio',
  linha: 'Linha',
}
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]
const FAM = 'Inter Tight'
const est = {},
  tip = {}
const rgb = (h) => ({
  r: parseInt(h.slice(1, 3), 16) / 255,
  g: parseInt(h.slice(3, 5), 16) / 255,
  b: parseInt(h.slice(5, 7), 16) / 255,
})
const tinta = (c, o) => [{ type: 'SOLID', color: rgb(C[c]), opacity: o === undefined ? 1 : o }]
const cor = (n, c) => n.setFillStyleIdAsync(est[c].id)

async function estilos() {
  const ps = await figma.getLocalPaintStylesAsync(),
    ts = await figma.getLocalTextStylesAsync()
  for (const k in C) {
    const nome = 'Portfólio/' + NOMES[k]
    est[k] = ps.find((s) => s.name === nome) || figma.createPaintStyle()
    est[k].name = nome
    est[k].paints = tinta(k)
  }
  const T = {
    nome: [236, 90, -6],
    secao: [104, 96, -5],
    secaoM: [56, 100, -4],
    titulo: [48, 106, -3.5],
    tituloM: [32, 110, -3],
    destaque: [30, 128, -2],
    destaqueM: [22, 132, -1.5],
    corpo: [18, 150, -0.5],
    rotulo: [16, 140, 0],
  }
  for (const k in T) {
    const nome = 'Portfólio/' + k
    const s = (tip[k] = ts.find((x) => x.name === nome) || figma.createTextStyle())
    s.name = nome
    s.fontName = { family: FAM, style: k === 'corpo' ? 'Regular' : 'Medium' }
    s.fontSize = T[k][0]
    s.lineHeight = { unit: 'PERCENT', value: T[k][1] }
    s.letterSpacing = { unit: 'PERCENT', value: T[k][2] }
  }
}
async function texto(pai, str, e, c, larg) {
  const t = figma.createText()
  await t.setTextStyleIdAsync(tip[e].id)
  t.characters = str
  t.name = str.slice(0, 40)
  await cor(t, c || 'noite')
  if (larg) {
    t.textAutoResize = 'HEIGHT'
    t.resize(larg, t.height)
  }
  pai.appendChild(t)
  return t
}
async function caixa(pai, nome, dir, gap, o) {
  o = o || {}
  const f = figma.createFrame()
  f.name = nome
  f.fills = []
  f.layoutMode = dir
  f.itemSpacing = gap
  f.primaryAxisSizingMode = 'AUTO'
  f.counterAxisSizingMode = 'AUTO'
  const p = o.p || [0, 0]
  f.paddingTop = f.paddingBottom = p[0]
  f.paddingLeft = f.paddingRight = p[1]
  if (o.fundo) await cor(f, o.fundo)
  if (pai) pai.appendChild(f)
  if (o.w) {
    f.resize(o.w, f.height)
    if (dir === 'VERTICAL') f.counterAxisSizingMode = 'FIXED'
    else f.primaryAxisSizingMode = 'FIXED'
    f[dir === 'VERTICAL' ? 'primaryAxisSizingMode' : 'counterAxisSizingMode'] = 'AUTO'
  }
  if (o.entre) f.primaryAxisAlignItems = 'SPACE_BETWEEN'
  if (o.centro) f.counterAxisAlignItems = 'CENTER'
  return f
}
async function botao(pai, str, tipo) {
  const inv = tipo === 'cheioBranco',
    linha = tipo === 'linhaBranca'
  const b = await caixa(pai, 'Botão: ' + str, 'HORIZONTAL', 12, { p: [17, 24], centro: true })
  if (linha) {
    b.strokes = tinta('branco')
    b.strokeWeight = 1
  } else await cor(b, inv ? 'branco' : 'azul')
  await texto(b, str, 'rotulo', inv ? 'azul' : 'branco')
  return b
}
// Vários quadrados num único vetor: leve para o Figma e fácil de recolorir.
async function pixels(pai, nome, cols, lins, p, ligado, c) {
  let d = [],
    mx = Infinity,
    my = Infinity
  for (let y = 0; y < lins; y++)
    for (let x = 0; x < cols; x++)
      if (ligado(x, y)) {
        const a = x * p,
          b = y * p
        mx = Math.min(mx, a)
        my = Math.min(my, b)
        d.push(`M ${a} ${b} L ${a + p} ${b} L ${a + p} ${b + p} L ${a} ${b + p} Z`)
      }
  const v = figma.createVector()
  v.name = nome
  v.strokes = []
  v.vectorPaths = [{ windingRule: 'NONZERO', data: d.join(' ') }]
  await cor(v, c)
  pai.appendChild(v)
  v.x = mx
  v.y = my
  return v
}
const bayer = (x, y, v) => v > (BAYER[y % 4][x % 4] + 0.5) / 16
// Passagem do azul para o branco (ou o contrário) em dithering.
async function passagem(pai, w, p, lins, inverte) {
  const f = figma.createFrame()
  f.name = 'Passagem em pixels'
  f.resize(w, p * lins)
  await cor(f, 'branco')
  pai.appendChild(f)
  const cols = Math.ceil(w / p),
    t = (y) => (inverte ? y + 1 : lins - y) / (lins + 1)
  // Dithering ordenado entre tons vizinhos: branco > claro > médio > azul.
  const nivel = (x, y) => Math.floor(t(y) * 3 + (BAYER[y % 4][x % 4] + 0.5) / 16)
  for (const [n, c] of [
    [1, 'azulClaro'],
    [2, 'azulMedio'],
    [3, 'azul'],
  ])
    await pixels(f, NOMES[c], cols, lins, p, (x, y) => nivel(x, y) === n, c)
  return f
}
// Célula interativa: acende ao entrar, desfaz em pixels ao sair.
async function celula(pagina) {
  const L = 80,
    vs = {}
  const N = { Apagado: 0, Aceso: 1, Desfazendo: 0.5, Abertura: 1 }
  for (const k in N) {
    const c = figma.createComponent()
    c.name = 'Estado=' + k
    c.resize(L, L)
    c.fills = tinta('branco', 0.001)
    c.clipsContent = false
    // Pincel de 160 px que passa da área sensível (80 px), com a borda em dithering.
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const d = Math.hypot(x - 3.5, y - 3.5),
          forca = Math.min(1, (4.6 - d) / 2)
        if (!bayer(x, y, forca)) continue
        const q = figma.createRectangle()
        q.name = `p${x}${y}`
        q.resize(20, 20)
        q.x = x * 20 - 40
        q.y = y * 20 - 40
        q.fills = tinta('branco')
        q.opacity = bayer(x, y, N[k] * forca) ? 1 : 0
        c.appendChild(q)
      }
    pagina.appendChild(c)
    vs[k] = c
  }
  const set = figma.combineAsVariants(Object.values(vs), pagina)
  set.name = 'Célula do nome'
  set.layoutMode = 'HORIZONTAL'
  set.itemSpacing = 120
  set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 64
  set.primaryAxisSizingMode = set.counterAxisSizingMode = 'AUTO'
  await cor(set, 'azul')
  const ir = (gatilho, destino, dur) => ({
    trigger: gatilho,
    actions: [
      {
        type: 'NODE',
        destinationId: vs[destino].id,
        navigation: 'CHANGE_TO',
        transition: dur
          ? { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: dur }
          : null,
      },
    ],
  })
  const entra = { type: 'MOUSE_ENTER', delay: 0 }
  await vs.Apagado.setReactionsAsync([ir(entra, 'Aceso', 0.06)])
  await vs.Aceso.setReactionsAsync([ir({ type: 'MOUSE_LEAVE', delay: 0 }, 'Desfazendo', 0.5)])
  await vs.Desfazendo.setReactionsAsync([
    ir({ type: 'AFTER_TIMEOUT', timeout: 0.2 }, 'Apagado', 0.6),
    ir(entra, 'Aceso', 0.06),
  ])
  await vs.Abertura.setReactionsAsync([
    ir({ type: 'AFTER_TIMEOUT', timeout: 0.3 }, 'Desfazendo', 0.3),
  ])
  return { set, vs }
}
// Nome gigante: letras apagadas + as mesmas letras como máscara das células.
async function nomeVivo(pai, str, tam, x, y, cel, rastro) {
  const faz = async () => {
    const t = figma.createText()
    await t.setTextStyleIdAsync(tip.nome.id)
    t.fontSize = tam
    t.characters = str
    pai.appendChild(t)
    t.x = x
    t.y = y
    return t
  }
  const base = await faz()
  base.name = 'Nome em repouso'
  base.fills = tinta('branco', 0.3)
  const mask = await faz()
  mask.name = 'Máscara'
  mask.fills = tinta('branco')
  const nos = [mask],
    L = 80,
    x0 = Math.floor(x / L) * L,
    y0 = Math.floor(y / L) * L
  for (let cy = y0; cy < y + base.height; cy += L)
    for (let cx = x0; cx < x + base.width; cx += L) {
      const v = rastro((cx + 40 - x) / base.width, (cy + 40 - y) / base.height)
      const i = cel.vs[v].createInstance()
      i.name = 'Célula'
      pai.appendChild(i)
      i.x = cx
      i.y = cy
      nos.push(i)
    }
  const g = figma.group(nos, pai)
  g.name = 'Nome que acende'
  mask.isMask = true
  g.insertChild(0, mask)
  return base
}
const CARRO = [
  '........########........',
  '.......#...##...#.......',
  '......#....##....#......',
  '.....#.....##.....#.....',
  '.######################.',
  '########################',
  '########################',
  '####..##########..######',
  '###.##.########.##.#####',
  '...####........####.....',
  '....##..........##......',
]
const LISTA = [
  '#######.................',
  '#####.#..#############..',
  '####.##.................',
  '#.#.###..########.......',
  '##.####.................',
  '#######.................',
  '........................',
  '#######.................',
  '#####.#..###########....',
  '####.##.................',
  '#.#.###..##############.',
  '##.####.................',
  '#######.................',
  '........................',
  '#######.................',
  '#.....#..##############.',
  '#.....#.................',
  '#.....#..######.........',
  '#.....#.................',
  '#######.................',
]
async function arte(pai, nome, w, h, desenho, fundo, frente) {
  const f = figma.createFrame()
  f.name = 'Arte: ' + nome
  f.resize(w, h)
  await cor(f, fundo)
  pai.appendChild(f)
  const p = Math.floor((w * 0.68) / 24),
    cols = 24,
    lins = desenho.length
  const v = await pixels(f, 'Bitmap', cols, lins, p, (x, y) => desenho[y][x] === '#', frente)
  v.x = Math.round((w - v.width) / 2)
  v.y = Math.round((h - v.height) / 2)
  return f
}
async function projeto(pai, w, h, m, p) {
  const c = await caixa(pai, 'Projeto: ' + p.n, 'VERTICAL', 24, { w })
  await arte(c, p.n, w, h, p.arte, p.fundo, p.frente)
  await texto(c, p.n, m ? 'tituloM' : 'titulo', 'noite', w)
  await texto(c, p.d, 'corpo', 'cinza', Math.min(w, 560))
  const l = await texto(c, p.l, 'rotulo', 'azul')
  l.textDecoration = 'UNDERLINE'
}
async function linha(pai, w) {
  const l = figma.createRectangle()
  l.name = 'Linha'
  l.resize(w, 1)
  await cor(l, 'linha')
  pai.appendChild(l)
}

async function landing(pagina, w, cel, imagem) {
  const m = w < 700,
    mg = m ? 20 : 40,
    u = w - mg * 2,
    sec = m ? 88 : 168
  const L = await caixa(
    pagina,
    m ? 'Landing: celular 390' : 'Landing: desktop 1440',
    'VERTICAL',
    0,
    { w, fundo: 'branco' },
  )
  L.clipsContent = true
  // Início
  const H = figma.createFrame()
  H.name = 'Início'
  H.resize(w, m ? 760 : 860)
  await cor(H, 'azul')
  L.appendChild(H)
  const marca = await texto(H, 'Rafael Porto', 'rotulo', 'branco')
  marca.x = mg
  marca.y = 32
  if (m) {
    const t = await texto(H, 'Menu', 'rotulo', 'branco')
    t.x = w - mg - t.width
    t.y = 32
  } else {
    const n = await caixa(H, 'Navegação', 'HORIZONTAL', 36)
    for (const s of ['Projetos', 'Serviços', 'Sobre', 'Contato'])
      await texto(n, s, 'rotulo', 'branco')
    n.x = w - mg - n.width
    n.y = 32
  }
  const ap = await caixa(H, 'Apresentação', 'VERTICAL', 32)
  ap.x = m ? mg : w / 2
  ap.y = m ? 128 : 200
  await texto(
    ap,
    'Desenvolvedor Back-End. Crio APIs, integrações e automações para sistemas que precisam trabalhar juntos.',
    m ? 'destaqueM' : 'destaque',
    'branco',
    m ? u : 600,
  )
  const bs = await caixa(ap, 'Ações', 'HORIZONTAL', 12)
  await botao(bs, 'Ver projetos', 'cheioBranco')
  await botao(bs, 'Falar comigo', 'linhaBranca')
  const r = (x, y) =>
    x > 0.12 && x < 0.66 && Math.abs(y - (0.56 + 0.2 * Math.sin(x * 9))) < 0.16
      ? 'Abertura'
      : 'Apagado'
  if (m) {
    await nomeVivo(H, 'Rafael', 128, mg - 6, 470, cel, r)
    await nomeVivo(H, 'Porto', 128, mg - 6, 590, cel, r)
  } else await nomeVivo(H, 'Rafael Porto', 292, mg - 16, 556, cel, r)
  await passagem(L, w, m ? 6 : 10, 24, false)
  // Projetos
  const P = await caixa(L, 'Projetos', 'VERTICAL', m ? 40 : 72, { w, p: [m ? 64 : 112, mg] })
  await texto(P, 'Projetos', m ? 'secaoM' : 'secao', 'noite')
  const g = await caixa(P, 'Lista', m ? 'VERTICAL' : 'HORIZONTAL', m ? 64 : 40, m ? {} : { w: u })
  await projeto(g, m ? u : 800, m ? 300 : 600, m, {
    n: 'AutoCare',
    d: 'Manutenção preventiva de veículos. MVP feito em 72 horas, com o 1º lugar no Startup Weekend Anápolis.',
    l: 'Ver post no LinkedIn',
    arte: CARRO,
    fundo: 'azul',
    frente: 'branco',
  })
  await projeto(g, m ? u : 520, m ? 300 : 600, m, {
    n: 'Gerenciador de Tarefas',
    d: 'Aplicação de linha de comando em Node.js para criar, listar, atualizar e excluir tarefas.',
    l: 'Ver no GitHub',
    arte: LISTA,
    fundo: 'azulClaro',
    frente: 'noite',
  })
  // Serviços
  const S = await caixa(L, 'Serviços (rascunho)', 'VERTICAL', m ? 40 : 72, {
    w,
    p: [m ? 64 : 112, mg],
  })
  await texto(S, 'O que eu faço', m ? 'secaoM' : 'secao', 'noite')
  const ls = await caixa(S, 'Lista', 'VERTICAL', 0, { w: u })
  for (const [t, d] of [
    [
      'APIs e Back-End',
      'APIs REST e regras de negócio em TypeScript, Node.js e Python, com PostgreSQL, MySQL ou SQLite.',
    ],
    [
      'Integrações',
      'Conexão entre os sistemas que a empresa já usa, para os dados circularem sem digitação repetida.',
    ],
    [
      'Automações com IA',
      'Fluxos em n8n e agentes de IA para tirar tarefas repetitivas da rotina.',
    ],
  ]) {
    await linha(ls, u)
    const i = await caixa(ls, t, m ? 'VERTICAL' : 'HORIZONTAL', m ? 12 : 40, {
      w: u,
      p: [m ? 28 : 44, 0],
      entre: !m,
    })
    await texto(i, t, m ? 'tituloM' : 'titulo', 'noite')
    await texto(i, d, 'corpo', 'cinza', m ? u : 520)
  }
  await linha(ls, u)
  // Sobre
  const A = await caixa(L, 'Sobre', m ? 'VERTICAL' : 'HORIZONTAL', m ? 40 : 120, {
    w,
    p: [m ? 64 : 112, mg],
  })
  const f = figma.createRectangle()
  f.name = 'Retrato em bitmap'
  const fw = m ? u : 560
  f.resize(fw, fw * 1.25)
  f.fills = [{ type: 'IMAGE', imageHash: imagem.hash, scaleMode: 'FILL' }]
  A.appendChild(f)
  const at = await caixa(A, 'Texto', 'VERTICAL', m ? 28 : 40)
  const aw = m ? u : 640
  await texto(at, 'Sobre mim', m ? 'secaoM' : 'secao', 'noite')
  await texto(
    at,
    'Trabalho na Engrenagem Digital com aplicações SaaS, APIs e integrações entre sistemas.',
    m ? 'destaqueM' : 'destaque',
    'noite',
    aw,
  )
  await texto(
    at,
    'Estudo Análise e Desenvolvimento de Sistemas no SENAI Fatesg e uso agentes de IA no dia a dia do desenvolvimento. Moro em Anápolis, Goiás.',
    'corpo',
    'cinza',
    Math.min(aw, 560),
  )
  await botao(at, 'Baixar currículo', 'azul')
  // Contato
  await passagem(L, w, m ? 6 : 10, 24, true)
  const K = await caixa(L, 'Contato', 'VERTICAL', m ? 40 : 56, {
    w,
    p: [m ? 56 : 96, mg],
    fundo: 'azul',
  })
  await texto(K, 'Vamos conversar?', m ? 'secaoM' : 'secao', 'branco', u)
  await texto(
    K,
    'Tem uma vaga ou um projeto? Me conte o que precisa funcionar.',
    m ? 'destaqueM' : 'destaque',
    'branco',
    m ? u : 640,
  )
  const kb = await caixa(K, 'Canais', m ? 'VERTICAL' : 'HORIZONTAL', 12)
  await botao(kb, 'Chamar no WhatsApp', 'cheioBranco')
  await botao(kb, 'LinkedIn', 'linhaBranca')
  await botao(kb, 'GitHub', 'linhaBranca')
  const ro = await texto(K, '© 2026 Rafael Porto', 'rotulo', 'branco')
  ro.name = 'Rodapé'
  return L
}
async function fundamentos(pagina, tem) {
  const F = await caixa(pagina, 'Cores e tipografia', 'VERTICAL', 72, {
      w: 1200,
      p: [64, 64],
      fundo: 'branco',
    }),
    u = 1072
  await texto(F, 'Cores', 'titulo', 'noite')
  const cs = await caixa(F, 'Amostras', 'HORIZONTAL', 16)
  for (const [k, uso] of [
    ['azul', 'Campo e ação. Branco sobre ele: 5,95:1'],
    ['branco', 'Fundo das páginas'],
    ['noite', 'Títulos. Sobre branco: 19,9:1'],
    ['cinza', 'Texto de apoio. Sobre branco: 5,9:1'],
    ['azulMedio', 'Só em pixels'],
    ['azulClaro', 'Só em pixels e artes'],
  ]) {
    const c = await caixa(cs, NOMES[k], 'VERTICAL', 10, { w: 165 })
    const r = figma.createRectangle()
    r.resize(165, 165)
    await cor(r, k)
    if (k === 'branco') {
      r.strokes = tinta('linha')
    }
    c.appendChild(r)
    await texto(c, NOMES[k], 'rotulo', 'noite', 165)
    await texto(c, C[k], 'rotulo', 'cinza')
    await texto(c, uso, 'rotulo', 'cinza', 165)
  }
  await texto(F, 'Tipografia', 'titulo', 'noite')
  await texto(
    F,
    'A fonte do Dennis (Dennis Sans) é exclusiva dele e não está à venda. Estas três são gratuitas e têm desenho próximo. O MVP usa a primeira.',
    'corpo',
    'cinza',
    720,
  )
  for (const [fam, st] of tem) {
    const c = await caixa(F, fam, 'VERTICAL', 8)
    const t = figma.createText()
    t.fontName = { family: fam, style: st }
    t.characters = 'Rafael Porto'
    t.fontSize = 150
    t.letterSpacing = { unit: 'PERCENT', value: -5 }
    t.lineHeight = { unit: 'PERCENT', value: 100 }
    await cor(t, 'noite')
    c.appendChild(t)
    await texto(c, fam + (fam === FAM ? ' (usada no MVP)' : ''), 'rotulo', 'azul')
  }
  return F
}
async function main() {
  const disp = await figma.listAvailableFontsAsync(),
    ok = (f, s) => disp.some((d) => d.fontName.family === f && d.fontName.style === s)
  const tem = [FAM, 'Hanken Grotesk', 'Host Grotesk']
    .filter((f) => ok(f, 'Medium'))
    .map((f) => [f, 'Medium'])
  await Promise.all(
    [{ family: FAM, style: 'Regular' }, ...tem.map(([family, style]) => ({ family, style }))].map(
      (f) => figma.loadFontAsync(f),
    ),
  )
  await figma.loadAllPagesAsync()
  let pg = figma.root.children.find((p) => p.name === PAGINA)
  if (pg && pg.getPluginData('mvp') !== '1')
    throw new Error('Já existe uma página com esse nome que não foi criada por este plugin.')
  if (!pg) {
    pg = figma.createPage()
    pg.name = PAGINA
    pg.setPluginData('mvp', '1')
  }
  await figma.setCurrentPageAsync(pg)
  for (const n of [...pg.children]) n.remove()
  await estilos()
  const cel = await celula(pg),
    img = figma.createImage(figma.base64Decode(RETRATO))
  const d = await landing(pg, 1440, cel, img),
    m = await landing(pg, 390, cel, img),
    f = await fundamentos(pg, tem)
  d.x = 0
  d.y = 0
  m.x = 1560
  m.y = 0
  f.x = 2070
  f.y = 0
  cel.set.x = 2070
  cel.set.y = f.height + 80
  pg.flowStartingPoints = [
    { nodeId: d.id, name: 'Desktop' },
    { nodeId: m.id, name: 'Celular' },
  ]
  figma.currentPage.selection = [d]
  figma.viewport.scrollAndZoomIntoView([d.children[0]])
  figma.currentPage.selection = []
}
main().then(
  () => figma.closePlugin('MVP montado'),
  (e) => {
    console.error(e)
    figma.closePlugin('Erro: ' + e.message)
  },
)

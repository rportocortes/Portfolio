// Acrescenta à página "Portfolio" a página completa do site, no computador e no celular.
// Nunca apaga nem muda o que já está lá: a versão nova entra à direita de tudo.
// As seções, os textos e a chuva vêm do site: extrair.mjs lê a página e imagens.py junta tudo aqui.
const DADOS = /* DADOS */ null
const PAGINA = 'Portfolio'
const VERSAO = 'Versão 27/12'
const FAM = 'Geist'
const PROFUNDIDADE = 8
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
      n.fills = i.tipo === 'imagem' ? imagem(i.b64) : solido(i.fundo)
      if (i.borda) {
        n.strokes = solido(i.borda)
        n.strokeWeight = i.larg || 1
        n.strokeAlign = 'INSIDE'
      }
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
      const t = texto(i.texto, i.tam, 'Medium', { espaco: -3 })
      t.lineHeight = { unit: 'PIXELS', value: i.alt }
      const r = i.texto.indexOf('rto')
      if (r >= 0) t.setRangeLetterSpacing(r, r + 1, { unit: 'PERCENT', value: -1 })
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
function landing(pg, rotulo, d, acesa) {
  const L = figma.createFrame()
  L.name = rotulo
  L.resize(d.w, d.h)
  L.fills = tinta('branco')
  L.layoutMode = 'VERTICAL'
  L.counterAxisSizingMode = 'FIXED'
  L.primaryAxisSizingMode = 'AUTO'
  L.overflowDirection = 'VERTICAL'
  pg.appendChild(L)
  if (acesa) {
    const c = acesa.clone()
    c.name = 'Nome'
    L.appendChild(c)
  } else nomeApagado(L, d, 'Nome')
  chuva(nomeApagado(L, d, 'Passagem em chuva: preto para branco'), d, 'inicio')
  for (const dados of d.secoes.slice(1)) {
    if (dados.nome === 'Contato') {
      const f = figma.createFrame()
      f.name = 'Passagem em chuva: preto para azul'
      f.resize(d.w, d.h)
      f.fills = tinta('noite')
      f.clipsContent = true
      const atras = L.children[L.children.length - 1].clone()
      f.appendChild(atras)
      atras.x = 0
      atras.y = Math.min(0, d.h - atras.height)
      L.appendChild(f)
      chuva(f, d, 'contato')
    }
    secao(L, dados)
  }
  return L
}

async function main() {
  await figma.loadAllPagesAsync()
  const pg = figma.root.children.find((p) => p.name === PAGINA)
  if (!pg) throw new Error('Não achei a página "' + PAGINA + '".')
  await figma.setCurrentPageAsync(pg)
  await figma.loadFontAsync({ family: FAM, style: 'Medium' })
  await figma.loadFontAsync({ family: FAM, style: 'Regular' })
  const x = Math.max(0, ...pg.children.map((n) => n.x + n.width)) + 480
  // A abertura não mudou: reaproveita a imagem do nome aceso que já está na página.
  const acesa = pg.children.find((n) => n.name.startsWith('3. Abertura: imagem parada'))
  const { desktop, celular } = DADOS
  const feitos = []
  try {
    const completa = landing(pg, `${VERSAO}: computador (1440)`, desktop, acesa)
    feitos.push(completa)
    const movel = landing(pg, `${VERSAO}: celular (390)`, celular)
    feitos.push(movel)
    // Cópias soltas do Sobre mim, para desenhar por cima sem mexer na página.
    const ideia = secao(pg, desktop.secoes[1])
    ideia.name = 'Sobre mim: sua ideia (computador)'
    feitos.push(ideia)
    const ideiaMovel = secao(pg, celular.secoes[1])
    ideiaMovel.name = 'Sobre mim: sua ideia (celular)'
    feitos.push(ideiaMovel)
    let direita = x
    for (const n of [ideia, ideiaMovel, completa, movel]) {
      n.x = direita
      n.y = 0
      direita += n.width + 160
    }
    pg.selection = [ideia]
    figma.viewport.scrollAndZoomIntoView([ideia, ideiaMovel])
  } catch (e) {
    // Se falhar no meio, não deixa pedaços na página.
    for (const n of feitos) if (!n.removed) n.remove()
    throw e
  }
}
main().then(
  () => figma.closePlugin('Versão nova no Figma, à direita de tudo'),
  (e) => figma.closePlugin('Erro: ' + e.message),
)

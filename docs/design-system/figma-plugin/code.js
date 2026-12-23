// Monta a abertura na página "Portfolio", que já existe.
// Só apaga e refaz os quadros que este plugin marcou; o resto da página não muda.
const PAGINA = 'Portfolio'
const MARCA = 'abertura'
const FAM = 'Inter Tight'
const W = 1440
const H = 900
const L = 60
const LUZ = 300
const C = {
  noite: '#04081A',
  azul: '#1F5FC8',
  azulMedio: '#3B80E8',
  azulClaro: '#8FBDFB',
  branco: '#FFFFFF',
}
const FRASE = 'Desenvolvedor Back-End.\nAPIs, integrações e automações.'
const RUIDO = 'aeronsdlimtucvpgbx'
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

// Luz: acende rápido onde o mouse entra e leva 1,4 s para sumir. É isso que forma o rastro.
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
  const set = variantes(pg, 'Abertura / Luz', Object.values(v))
  const entra = mudar({ type: 'MOUSE_ENTER', delay: 0 }, v.Acesa, 0.12)
  await v.Apagada.setReactionsAsync([entra])
  await v.Acesa.setReactionsAsync([mudar({ type: 'MOUSE_LEAVE', delay: 0 }, v.Apagada, 1.4)])
  await v.Passando.setReactionsAsync([mudar(depois(0.05), v.Apagada, 1), entra])
  for (let i = 1; i <= 8; i++)
    await v[`Espera ${i}`].setReactionsAsync([
      mudar(depois(0.15 + i * 0.08), v.Passando, 0.18),
      entra,
    ])
  return { set, v }
}

// Texto que se embaralha até formar a frase, em 0,4 s.
async function criarFrase(pg) {
  const passos = 6
  const lista = []
  for (let p = 0; p <= passos; p++) {
    const certo = p / passos
    const str = [...FRASE]
      .map((ch, i) =>
        /[\s.,-]/.test(ch) || (i * 7) % FRASE.length < certo * FRASE.length
          ? ch
          : RUIDO[(i * 5 + p * 11) % RUIDO.length],
      )
      .join('')
    const c = figma.createComponent()
    c.name = 'Passo=' + (p === passos ? 'Final' : p + 1)
    c.fills = []
    const t = texto(p === passos ? FRASE : str, 30, 'Medium', { linha: 128, espaco: -2 })
    t.name = 'Frase'
    c.appendChild(t)
    c.resize(560, t.height)
    pg.appendChild(c)
    lista.push(c)
  }
  const set = variantes(pg, 'Abertura / Frase', lista)
  for (let p = 0; p < passos; p++)
    await lista[p].setReactionsAsync([mudar(depois(0.065), lista[p + 1])])
  return { set, lista }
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

function montar(pg, nome, luz, frase, parada) {
  const f = figma.createFrame()
  f.name = nome
  f.resize(W, H)
  f.fills = tinta('noite')
  f.clipsContent = true
  pg.appendChild(f)

  // As letras vêm primeiro, para a luz inicial seguir a altura real do nome.
  const nomeTxt = texto('Rafael Porto', 292, 'Medium', { linha: 90, espaco: -6 })
  f.appendChild(nomeTxt)
  nomeTxt.x = 24
  nomeTxt.y = H - nomeTxt.height - 24
  const y0 = nomeTxt.y + nomeTxt.height * 0.55

  const luzes = []
  for (let y = 0; y < H; y += L)
    for (let x = 0; x < W; x += L) {
      const cx = x + L / 2
      const cy = y + L / 2
      const noCaminho = Math.abs(cy - (y0 + 55 * Math.sin(cx / 170))) < L * 0.5
      let e = 'Apagada'
      if (noCaminho && parada) e = cx > 260 && cx < 900 ? 'Acesa' : 'Apagada'
      else if (noCaminho) e = 'Espera ' + Math.min(8, 1 + Math.floor((cx / W) * 8))
      const i = luz.v[e].createInstance()
      i.name = 'Luz'
      f.appendChild(i)
      i.x = x
      i.y = y
      if (parada && e === 'Acesa') i.opacity = 0.25 + (0.75 * (cx - 260)) / 640
      luzes.push(i)
    }
  const g = figma.group(luzes, f)
  g.name = 'Luz que segue o mouse'

  // Placa escura com as letras vazadas: a luz aparece inteira nas letras e quase nada fora delas.
  const placa = figma.createRectangle()
  placa.resize(W + 40, H + 40)
  f.appendChild(placa)
  placa.x = placa.y = -20
  f.appendChild(nomeTxt)
  const vazado = figma.subtract([placa, nomeTxt], f)
  vazado.name = 'Placa com o nome vazado'
  vazado.fills = tinta('noite', 0.93)
  vazado.strokes = tinta('azulClaro', 0.3)
  vazado.strokeWeight = 1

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
  const fr = frase.lista[parada ? frase.lista.length - 1 : 0].createInstance()
  f.appendChild(fr)
  fr.x = 40
  fr.y = 440
  const b2 = botao(f, 'Falar comigo', false)
  b2.x = W - 40 - b2.width
  b2.y = 456
  const b1 = botao(f, 'Ver projetos', true)
  b1.x = b2.x - 12 - b1.width
  b1.y = 456
  return f
}

async function main() {
  await figma.loadAllPagesAsync()
  const pg = figma.root.children.find((p) => p.name === PAGINA)
  if (!pg) throw new Error('Não achei a página "' + PAGINA + '".')
  await figma.setCurrentPageAsync(pg)
  await Promise.all(
    ['Regular', 'Medium'].map((style) => figma.loadFontAsync({ family: FAM, style })),
  )
  for (const n of [...pg.children]) if (n.getPluginData(MARCA) === '1') n.remove()
  const outros = [...pg.children]
  const x = Math.max(...outros.map((n) => n.x + n.width)) + 300
  const ref = outros.find((n) => n.name.startsWith('Landing: desktop'))
  const y = ref ? ref.y : 0

  const luz = await criarLuz(pg)
  const frase = await criarFrase(pg)
  const viva = montar(pg, 'Abertura: aperte play e passe o mouse', luz, frase, false)
  const parada = montar(pg, 'Abertura: imagem parada do efeito', luz, frase, true)
  ;[viva, parada, luz.set, frase.set].forEach((n, i) => {
    n.setPluginData(MARCA, '1')
    n.x = x
    n.y = i < 2 ? y + i * (H + 120) : y + 2 * (H + 120) + (i === 3 ? luz.set.height + 80 : 0)
  })
  pg.flowStartingPoints = [
    { nodeId: viva.id, name: 'Abertura' },
    ...pg.flowStartingPoints.filter((p) => p.name !== 'Abertura'),
  ]
  figma.viewport.scrollAndZoomIntoView([viva, parada])
  pg.selection = [viva]
}
main().then(
  () => figma.closePlugin('Abertura montada'),
  (e) => figma.closePlugin('Erro: ' + e.message),
)

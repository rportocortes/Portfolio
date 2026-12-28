// Lê o site no ar (npm run dev) e grava o que o plugin precisa: seções, textos e quadros da chuva.
// Uso: node docs/design-system/figma-plugin/extrair.mjs <pasta de saída> [endereço]
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const [, , saida, SITE = 'http://localhost:5173'] = process.argv
const navegador = await chromium.launch({ channel: 'chrome' })

function lerSecoes() {
  const cores = (c) => {
    const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number)
    return a ? { r: r / 255, g: g / 255, b: b / 255 } : null
  }
  const ler = (raiz, nome) => {
    const base = raiz.getBoundingClientRect()
    const itens = []
    const caixa = (r) => ({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height })
    const ordem = (el) => {
      const s = el.closest('.surge')
      return s ? Number(s.style.getPropertyValue('--ordem')) : 0
    }
    // Quadrados e fios pontilhados da página são ::before e ::after, que não existem no DOM.
    const desenhos = (el, r) => {
      for (const parte of ['::before', '::after']) {
        const e = getComputedStyle(el, parte)
        if (['none', 'normal'].includes(e.content) || e.display === 'none') continue
        const [w, h] = [parseFloat(e.width), parseFloat(e.height)]
        const solto = e.position === 'absolute'
        const x = r.left - base.left + (solto ? parseFloat(e.left) : 0)
        const y = r.top - base.top + (solto ? parseFloat(e.top) : (r.height - h) / 2)
        const base2 = { x, y, w, h, ordem: ordem(el) }
        if (e.backgroundImage.includes('repeating-linear-gradient')) {
          const cor = e.backgroundImage.match(/rgba?\([^)]+\)/)[0]
          const vao = parseFloat(e.backgroundImage.match(/([\d.]+)px\)/)[1]) - 4
          const d = w > h ? `M0 ${h / 2}H${w}` : `M${w / 2} 0V${h}`
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="${d}" stroke="${cor}" stroke-width="4" stroke-dasharray="4 ${vao}"/></svg>`
          itens.push({ tipo: 'svg', nome: 'Fio pontilhado', ...base2, svg })
        } else {
          const larg = parseFloat(e.borderLeftWidth)
          const borda = larg ? cores(e.borderLeftColor) : null
          const fundo = cores(e.backgroundColor)
          if (fundo || borda)
            itens.push({ tipo: 'caixa', nome: 'Quadrado', ...base2, fundo, borda, larg })
        }
      }
    }
    const visitar = (el) => {
      const e = getComputedStyle(el)
      if (el.matches('.so-leitor, canvas, .previa') || e.display === 'none') return
      const r = el.getBoundingClientRect()
      const rotulo = el.className?.toString() || el.tagName.toLowerCase()
      if (el.tagName === 'svg') {
        const copia = el.cloneNode(true)
        copia.setAttribute('width', r.width)
        copia.setAttribute('height', r.height)
        copia.setAttribute('fill', e.fill)
        itens.push({
          tipo: 'svg',
          nome: 'Arte',
          ...caixa(r),
          svg: copia.outerHTML,
          ordem: ordem(el),
        })
        return
      }
      const fundo = cores(e.backgroundColor)
      const borda = parseFloat(e.borderLeftWidth) > 0 ? cores(e.borderLeftColor) : null
      if (el !== raiz && r.width && (fundo || borda))
        itens.push({ tipo: 'caixa', nome: rotulo, ...caixa(r), fundo, borda, ordem: ordem(el) })
      if (!borda)
        for (const lado of ['Top', 'Bottom'])
          if (parseFloat(e[`border${lado}Width`]) > 0) {
            const c = caixa(r)
            const y = lado === 'Top' ? c.y : c.y + c.h - 1
            itens.push({
              tipo: 'caixa',
              nome: 'Linha',
              ...c,
              y,
              h: 1,
              ordem: ordem(el),
              fundo: cores(e[`border${lado}Color`]),
            })
          }
      desenhos(el, r)
      const textos = [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim())
      if (!textos.length) return [...el.children].forEach(visitar)
      // Um item por elemento de texto, com as mesmas quebras de linha da página.
      const linhas = []
      const faixa = document.createRange()
      const nos = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      while (nos.nextNode()) {
        const no = nos.currentNode
        for (let i = 0; i < no.length; i++) {
          faixa.setStart(no, i)
          faixa.setEnd(no, i + 1)
          const q = faixa.getClientRects()[0]
          if (!q || !q.width) continue
          const ultima = linhas.at(-1)
          if (!ultima || q.top > ultima.meio)
            linhas.push({ t: '', x: q.left, d: q.right, topo: q.top, meio: q.top + q.height / 2 })
          const linha = linhas.at(-1)
          linha.t += no.data[i] === '\n' ? ' ' : no.data[i]
          linha.d = q.right
        }
      }
      if (!linhas.length) return
      const tam = parseFloat(e.fontSize)
      const alt = parseFloat(e.lineHeight) || tam * 1.2
      itens.push({
        tipo: 'texto',
        nome: linhas[0].t.trim().slice(0, 40),
        texto: linhas.map((l) => l.t.trim()).join('\n'),
        x: Math.min(...linhas.map((l) => l.x)) - base.left,
        y: linhas[0].meio - alt / 2 - base.top,
        tam,
        alt,
        espaco: parseFloat(e.letterSpacing) || 0,
        peso: e.fontWeight === '400' ? 'Regular' : 'Medium',
        cor: cores(e.color),
        ordem: ordem(el),
        sublinhado: e.textDecorationLine.includes('underline') || !!el.closest('.link.marcado'),
      })
    }
    visitar(raiz)
    let fundo = null
    for (let el = raiz; el && !fundo; el = el.parentElement)
      fundo = cores(getComputedStyle(el).backgroundColor)
    return { nome, w: base.width, h: base.height, fundo, itens }
  }
  // A passagem entre seções é um canvas pequeno: aumenta sem borrar os pixels.
  const lerBorda = (tela) => {
    const { width: w, height: h } = tela.getBoundingClientRect()
    const grande = document.createElement('canvas')
    ;[grande.width, grande.height] = [w, h]
    const ctx = grande.getContext('2d')
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(tela, 0, 0, w, h)
    const b64 = grande.toDataURL('image/png').split(',')[1]
    const item = { tipo: 'imagem', nome: 'Pixels', x: 0, y: 0, w, h, b64 }
    return { nome: 'Passagem em pixels', w, h, fundo: null, itens: [item] }
  }
  return [
    ['.palco', 'Nome'],
    ['#sobre .cena', 'Sobre mim'],
    ['.projetos', 'Projetos'],
    ['.borda.brancoComAzul'],
    ['.experiencia', 'Experiência profissional'],
    ['.borda.paraGelo'],
    ['.formacao', 'Formação'],
    ['.borda.paraNoite'],
    ['.tecnologias', 'Tecnologias'],
    ['.azulada', 'Contato'],
  ].map(([s, nome]) => {
    const el = document.querySelector(s)
    if (!nome) return lerBorda(el)
    const secao = ler(el, nome)
    // A maré fica atrás do título de Sobre mim.
    if (s.startsWith('#sobre'))
      secao.itens.unshift({ ...lerBorda(el.querySelector('canvas')).itens[0], nome: 'Maré' })
    return secao
  })
}

async function lerChuva({ w, h, lado, lista }) {
  const { pintar, CORES } = await import('/src/passagem/pixels.ts')
  const [c, l] = [Math.ceil(w / lado), Math.ceil(h / lado)]
  const pontos = new Uint32Array(c * l)
  return Object.fromEntries(
    ['inicio', 'contato'].map((tipo) => [
      tipo,
      lista.map((p, i) => {
        pintar(pontos, c, l, p, i * 0.06, tipo)
        return Array.from(pontos, (v) => CORES[tipo].indexOf(v)).join('')
      }),
    ]),
  )
}

const PASSOS = 40
const dados = {}
for (const [nome, w, h, lado] of [
  ['desktop', 1440, 900, 12],
  ['celular', 390, 844, 8],
]) {
  const p = await navegador.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
  await p.goto(SITE)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(800)
  // O GIF começa no meio, que é o quadro que o Figma mostra parado, e dá a volta.
  const lista = Array.from({ length: PASSOS }, (_, i) =>
    Math.min(1, ((i + 14) % PASSOS) / (PASSOS - 8)),
  )
  // O que fica atrás de cada chuva: o fim de Tecnologias e o nome apagado.
  await p.locator('.tecnologias').evaluate((e) => e.scrollIntoView({ block: 'end' }))
  await p.screenshot({ path: `${saida}/${nome}-contato.png` })
  const v = await navegador.newPage({ viewport: { width: w, height: h } })
  await v.goto(SITE)
  await v.addStyleTag({ content: '.dica { visibility: hidden }' })
  await v.waitForTimeout(9000)
  await v.screenshot({ path: `${saida}/${nome}-inicio.png` })
  // O título que fica preso na rolagem precisa ser lido no lugar de origem.
  await p.evaluate(() => window.scrollTo(0, 0))
  dados[nome] = {
    w,
    h,
    lado,
    secoes: await p.evaluate(lerSecoes),
    chuva: await p.evaluate(lerChuva, { w, h, lado, lista }),
  }
}
writeFileSync(`${saida}/dados.json`, JSON.stringify(dados))
await navegador.close()

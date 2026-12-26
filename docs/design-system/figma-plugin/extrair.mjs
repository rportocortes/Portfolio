// Lê o site em http://localhost:5174 e grava o que o plugin precisa: seções, textos e quadros da chuva.
// Uso: node docs/design-system/figma-plugin/extrair.mjs <pasta de saída>
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const saida = process.argv[2]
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
    const visitar = (el) => {
      const e = getComputedStyle(el)
      if (el.matches('.so-leitor, canvas, .previa') || e.display === 'none') return
      const r = el.getBoundingClientRect()
      const rotulo = el.className?.toString() || el.tagName.toLowerCase()
      if (el.tagName === 'svg') {
        const copia = el.cloneNode(true)
        copia.setAttribute('width', r.width)
        copia.setAttribute('height', r.height)
        copia.setAttribute('fill', e.color)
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
        sublinhado: e.textDecorationLine.includes('underline'),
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
    ['.apresentacao .cena', 'Apresentação'],
    ['.borda.paraGelo'],
    ['.servicos', 'O que eu faço'],
    ['.borda.paraNoite'],
    ['.tecnologias', 'Tecnologias'],
    ['.borda.paraBranco'],
    ['.trajetoria', 'Trajetória'],
    ['.trajetoria + .borda'],
    ['.formacao', 'Formação'],
    ['.formacao + .borda'],
    ['.projetos', 'Projetos'],
    ['.azulada', 'Contato'],
  ].map(([s, nome]) => {
    const el = document.querySelector(s)
    return nome ? ler(el, nome) : lerBorda(el)
  })
}

// Linhas de Projetos e a imagem que segue o mouse em cada uma.
function lerLinhas() {
  const topo = document.querySelector('.projetos').getBoundingClientRect().top
  const cor = (v) => {
    const [r, g, b] = v.match(/[\d.]+/g).map(Number)
    return { r: r / 255, g: g / 255, b: b / 255 }
  }
  const artes = document.querySelectorAll('.fita .arte')
  return [...document.querySelectorAll('.projetos li')].map((li, i) => {
    const r = li.getBoundingClientRect()
    const e = getComputedStyle(artes[i])
    const svg = artes[i].querySelector('svg').cloneNode(true)
    svg.setAttribute('fill', e.color)
    return {
      nome: li.querySelector('h3').textContent,
      y: r.top - topo,
      h: r.height,
      fundo: cor(e.backgroundColor),
      svg: svg.outerHTML,
    }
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
  await p.goto('http://localhost:5174')
  await p.evaluate(() => document.fonts.ready)
  // No computador, a cena de cada serviço troca com a rolagem: no Figma, cada uma fica na sua linha.
  if (nome === 'desktop')
    await p.addStyleTag({
      content: `
        .servicos .painel { display: none }
        .servicos ol { grid-column: 1 / -1 }
        .servicos li { grid-template-columns: 1fr 1fr; column-gap: 64px; margin-bottom: 48px }
        .servicos li .cena-servico { display: grid !important; grid-row: 1 / 3; grid-column: 2; height: 540px }
        .servicos li h3 { align-self: end; color: var(--noite) !important; transition: none !important }`,
    })
  await p.waitForTimeout(800)
  // O GIF começa no meio, que é o quadro que o Figma mostra parado, e dá a volta.
  const lista = Array.from({ length: PASSOS }, (_, i) =>
    Math.min(1, ((i + 14) % PASSOS) / (PASSOS - 8)),
  )
  // O que fica atrás de cada chuva: o fim de Projetos e o nome apagado.
  await p.locator('.projetos').evaluate((e) => e.scrollIntoView({ block: 'end' }))
  await p.screenshot({ path: `${saida}/${nome}-contato.png` })
  const v = await navegador.newPage({ viewport: { width: w, height: h } })
  await v.goto('http://localhost:5174')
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
    linhas: await p.evaluate(lerLinhas),
    chuva: await p.evaluate(lerChuva, { w, h, lado, lista }),
    passos: await p.evaluate(lerChuva, {
      w,
      h,
      lado,
      lista: Array.from({ length: 14 }, (_, i) => i / 13),
    }),
  }
}
writeFileSync(`${saida}/dados.json`, JSON.stringify(dados))
await navegador.close()

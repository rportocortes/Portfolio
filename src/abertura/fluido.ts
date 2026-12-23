/**
 * Luz fluida que segue o mouse: simulação de fluido em WebGL2 (advecção, vorticidade e pressão).
 * A luz aparece inteira dentro das letras da máscara e quase nada fora delas.
 */

const VERTICE = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`

const INICIO = `#version 300 es
precision highp float;
in vec2 uv; out vec4 cor;
uniform vec2 px;
`

const FRAGMENTOS = {
  // Traço entre dois pontos numa passada só: o rastro não falha em movimento rápido.
  jato: `uniform sampler2D alvo; uniform vec2 de, ate; uniform vec3 valor; uniform float raio, aspecto;
void main() { vec2 k = vec2(aspecto, 1.), a = (uv - de) * k, b = (ate - de) * k;
  vec2 d = a - b * clamp(dot(a, b) / max(dot(b, b), 1e-8), 0., 1.);
  cor = vec4(texture(alvo, uv).xyz + exp(-dot(d, d) / raio) * valor, 1.); }`,
  mover: `uniform sampler2D vel, alvo; uniform float dt, perda;
void main() { cor = texture(alvo, uv - dt * texture(vel, uv).xy * px) * perda; }`,
  giro: `uniform sampler2D vel;
void main() { float e = texture(vel, uv - vec2(px.x, 0.)).y, d = texture(vel, uv + vec2(px.x, 0.)).y;
  float b = texture(vel, uv - vec2(0., px.y)).x, c = texture(vel, uv + vec2(0., px.y)).x;
  cor = vec4(.5 * (d - e - c + b), 0., 0., 1.); }`,
  vortice: `uniform sampler2D vel, giro; uniform float forca, dt;
void main() { float e = texture(giro, uv - vec2(px.x, 0.)).x, d = texture(giro, uv + vec2(px.x, 0.)).x;
  float b = texture(giro, uv - vec2(0., px.y)).x, c = texture(giro, uv + vec2(0., px.y)).x;
  vec2 f = .5 * vec2(abs(c) - abs(b), abs(e) - abs(d));
  f = f / (length(f) + 1e-4) * forca * texture(giro, uv).x;
  cor = vec4(clamp(texture(vel, uv).xy + f * dt, -1000., 1000.), 0., 1.); }`,
  divergencia: `uniform sampler2D vel;
void main() { float e = texture(vel, uv - vec2(px.x, 0.)).x, d = texture(vel, uv + vec2(px.x, 0.)).x;
  float b = texture(vel, uv - vec2(0., px.y)).y, c = texture(vel, uv + vec2(0., px.y)).y;
  cor = vec4(.5 * (d - e + c - b), 0., 0., 1.); }`,
  pressao: `uniform sampler2D pre, div;
void main() { float s = texture(pre, uv - vec2(px.x, 0.)).x + texture(pre, uv + vec2(px.x, 0.)).x
  + texture(pre, uv - vec2(0., px.y)).x + texture(pre, uv + vec2(0., px.y)).x;
  cor = vec4((s - texture(div, uv).x) * .25, 0., 0., 1.); }`,
  gradiente: `uniform sampler2D pre, vel;
void main() { float e = texture(pre, uv - vec2(px.x, 0.)).x, d = texture(pre, uv + vec2(px.x, 0.)).x;
  float b = texture(pre, uv - vec2(0., px.y)).x, c = texture(pre, uv + vec2(0., px.y)).x;
  cor = vec4(texture(vel, uv).xy - .5 * vec2(d - e, c - b), 0., 1.); }`,
  tela: `uniform sampler2D tinta, letras;
const vec3 noite = vec3(4., 8., 26.) / 255., azul = vec3(31., 95., 200.) / 255.;
const vec3 medio = vec3(59., 128., 232.) / 255., claro = vec3(143., 189., 251.) / 255.;
void main() { float l = max(texture(tinta, uv).x, 0.);
  vec2 m = texture(letras, vec2(uv.x, 1. - uv.y)).rg;
  vec3 luz = mix(noite, azul, smoothstep(0., .6, l));
  luz = mix(luz, medio, smoothstep(.5, 1.2, l));
  luz = mix(luz, claro, smoothstep(1.4, 3.2, l) * .5);
  vec3 c = mix(noite, luz, max(m.r, .07));
  cor = vec4(mix(c, claro, m.g * .3), 1.); }`,
}

/** Tamanho do pincel, em fração da altura ao quadrado. */
const RAIO = 0.003

type Nome = keyof typeof FRAGMENTOS
type Alvo = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number }
type Par = { ler: Alvo; gravar: Alvo }
type Valor = number | number[] | Alvo | WebGLTexture

/** Desenha as letras no vermelho e o contorno no verde, na posição exata do texto da página. */
function desenharLetras(titulo: HTMLElement, w: number, h: number, escala: number) {
  const tela = document.createElement('canvas')
  tela.width = w
  tela.height = h
  const ctx = tela.getContext('2d')
  if (!ctx) return null
  const estilo = getComputedStyle(titulo)
  const base = titulo.closest('section')!.getBoundingClientRect()
  ctx.scale(escala, escala)
  ctx.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`
  ctx.lineJoin = 'round'
  const letras: [string, number, number][] = []
  const nos = document.createTreeWalker(titulo, NodeFilter.SHOW_TEXT)
  const faixa = document.createRange()
  while (nos.nextNode()) {
    const no = nos.currentNode as Text
    for (let i = 0; i < no.length; i++) {
      if (!no.data[i].trim()) continue
      faixa.setStart(no, i)
      faixa.setEnd(no, i + 1)
      const r = faixa.getBoundingClientRect()
      const m = ctx.measureText(no.data[i])
      const folga = (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2
      letras.push([
        no.data[i],
        r.left - base.left,
        r.top - base.top + folga + m.fontBoundingBoxAscent,
      ])
    }
  }
  // Contorno primeiro; o preenchimento por cima apaga as emendas entre letras que se tocam.
  ctx.strokeStyle = '#0f0'
  ctx.lineWidth = 2.4
  for (const [l, x, y] of letras) ctx.strokeText(l, x, y)
  ctx.fillStyle = '#f00'
  for (const [l, x, y] of letras) ctx.fillText(l, x, y)
  return tela
}

/** Liga a luz. Devolve a função que desliga, ou null se o navegador não der conta. */
export function ligarFluido(canvas: HTMLCanvasElement, titulo: HTMLElement, aoPerder: () => void) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null
  gl.getExtension('OES_texture_float_linear')
  const secao = titulo.closest('section')!

  const compilar = (tipo: number, fonte: string) => {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, fonte)
    gl.compileShader(s)
    return s
  }
  const vertice = compilar(gl.VERTEX_SHADER, VERTICE)
  const programas = {} as Record<Nome, { p: WebGLProgram; u: Map<string, WebGLUniformLocation> }>
  for (const nome of Object.keys(FRAGMENTOS) as Nome[]) {
    const p = gl.createProgram()
    gl.attachShader(p, vertice)
    gl.attachShader(p, compilar(gl.FRAGMENT_SHADER, INICIO + FRAGMENTOS[nome]))
    gl.bindAttribLocation(p, 0, 'p')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null
    const u = new Map<string, WebGLUniformLocation>()
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i)!.name
      u.set(n, gl.getUniformLocation(p, n)!)
    }
    programas[nome] = { p, u }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const textura = () => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v)
    return t
  }
  const criarAlvo = (w: number, h: number, canais = 1): Alvo => {
    const tex = textura()
    const [interno, formato] = canais === 1 ? [gl.R16F, gl.RED] : [gl.RG16F, gl.RG]
    gl.texImage2D(gl.TEXTURE_2D, 0, interno, w, h, 0, formato, gl.HALF_FLOAT, null)
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    return { tex, fbo, w, h }
  }
  const criarPar = (w: number, h: number, canais = 1): Par => ({
    ler: criarAlvo(w, h, canais),
    gravar: criarAlvo(w, h, canais),
  })
  const apagar = (a: Alvo) => {
    gl.deleteTexture(a.tex)
    gl.deleteFramebuffer(a.fbo)
  }

  const passar = (nome: Nome, destino: Alvo | null, valores: Record<string, Valor>) => {
    const { p, u } = programas[nome]
    gl.useProgram(p)
    let unidade = 0
    for (const [k, v] of Object.entries(valores)) {
      const local = u.get(k)
      if (!local) continue
      if (typeof v === 'number') gl.uniform1f(local, v)
      else if (Array.isArray(v)) {
        if (v.length === 2) gl.uniform2fv(local, v)
        else gl.uniform3fv(local, v)
      } else {
        gl.activeTexture(gl.TEXTURE0 + unidade)
        gl.bindTexture(gl.TEXTURE_2D, 'tex' in v ? v.tex : v)
        gl.uniform1i(local, unidade++)
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, destino ? destino.fbo : null)
    gl.viewport(0, 0, destino ? destino.w : canvas.width, destino ? destino.h : canvas.height)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const passarPar = (nome: Nome, par: Par, valores: Record<string, Valor>) => {
    passar(nome, par.gravar, valores)
    ;[par.ler, par.gravar] = [par.gravar, par.ler]
  }

  let largura = 0
  let altura = 0
  let vel: Par, tinta: Par, pre: Par, giro: Alvo, div: Alvo
  const letras = textura()
  const soltar = () => {
    if (largura)
      [vel.ler, vel.gravar, tinta.ler, tinta.gravar, pre.ler, pre.gravar, giro, div].forEach(apagar)
  }
  const medir = () => {
    const r = secao.getBoundingClientRect()
    if (!r.width || !r.height) return
    const escala = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(r.width * escala)
    canvas.height = Math.round(r.height * escala)
    soltar()
    largura = r.width
    altura = r.height
    const lado = (n: number): [number, number] => {
      const k = n / Math.min(largura, altura)
      return [Math.round(largura * k), Math.round(altura * k)]
    }
    vel = criarPar(...lado(112), 2)
    pre = criarPar(...lado(112))
    giro = criarAlvo(...lado(112))
    div = criarAlvo(...lado(112))
    tinta = criarPar(...lado(320))
    const desenho = desenharLetras(titulo, canvas.width, canvas.height, escala)
    if (desenho) {
      gl.bindTexture(gl.TEXTURE_2D, letras)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, desenho)
    }
    acordar()
  }

  const riscar = (a: [number, number], b: [number, number]) => {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    const dist = Math.hypot(dx, dy)
    if (!dist) return
    const comum = {
      de: [a[0] / largura, 1 - a[1] / altura],
      ate: [b[0] / largura, 1 - b[1] / altura],
      aspecto: largura / altura,
      raio: RAIO,
    }
    // Força pela distância, e não por quadro: o efeito é igual em telas de 60 e de 144 Hz.
    const empurrao = Math.min(3, 400 / dist)
    const forca = Math.min(0.9, (0.9 * dist) / (altura * Math.sqrt(RAIO) * 2))
    passarPar('jato', vel, { ...comum, alvo: vel.ler, valor: [dx * empurrao, -dy * empurrao, 0] })
    passarPar('jato', tinta, { ...comum, alvo: tinta.ler, valor: [forca, 0, 0] })
  }

  let quadro = 0
  let antes = 0
  let ultimoToque = performance.now()
  let mouse: [number, number] | null = null
  const fila: [[number, number], [number, number]][] = []
  const nasceu = performance.now()
  let varredura: [number, number] | null = null

  /** Na entrada, a luz atravessa o nome uma vez e mostra que ele acende. */
  const varrer = (agora: number) => {
    const t = (agora - nasceu - 200) / 900
    if (t < 0 || t > 1) return
    const s = secao.getBoundingClientRect()
    const r = titulo.getBoundingClientRect()
    const ponto: [number, number] = [
      r.left - s.left + r.width * t,
      r.top - s.top + r.height * (0.55 + 0.2 * Math.sin(t * 8)),
    ]
    if (varredura) riscar(varredura, ponto)
    varredura = ponto
    ultimoToque = agora
  }

  const desenhar = (agora: number) => {
    quadro = 0
    const dt = Math.min(0.033, Math.max(0.001, (agora - antes) / 1000))
    antes = agora
    varrer(agora)
    for (const [a, b] of fila.splice(0)) riscar(a, b)

    const px = [1 / vel.ler.w, 1 / vel.ler.h]
    passar('giro', giro, { px, vel: vel.ler })
    passarPar('vortice', vel, { px, vel: vel.ler, giro, forca: 24, dt })
    passar('divergencia', div, { px, vel: vel.ler })
    for (let i = 0; i < 9; i++) passarPar('pressao', pre, { px, pre: pre.ler, div })
    passarPar('gradiente', vel, { px, pre: pre.ler, vel: vel.ler })
    passarPar('mover', vel, { px, vel: vel.ler, alvo: vel.ler, dt, perda: Math.exp(-2.2 * dt) })
    passarPar('mover', tinta, { px, vel: vel.ler, alvo: tinta.ler, dt, perda: Math.exp(-1.5 * dt) })
    passar('tela', null, { tinta: tinta.ler, letras })

    // Sem luz na tela, para de desenhar e não gasta bateria.
    if (visivel && (agora - ultimoToque < 5000 || agora - nasceu < 1500))
      quadro = requestAnimationFrame(desenhar)
  }
  let visivel = true
  const acordar = () => {
    if (quadro || !visivel || !largura) return
    antes = performance.now()
    quadro = requestAnimationFrame(desenhar)
  }

  const mover = (e: PointerEvent) => {
    const r = secao.getBoundingClientRect()
    const ponto: [number, number] = [e.clientX - r.left, e.clientY - r.top]
    if (mouse && visivel) fila.push([mouse, ponto])
    mouse = ponto
    ultimoToque = performance.now()
    acordar()
  }
  const sair = () => {
    mouse = null
  }
  const perder = (e: Event) => {
    e.preventDefault()
    cancelAnimationFrame(quadro)
    aoPerder()
  }
  secao.addEventListener('pointermove', mover)
  secao.addEventListener('pointerleave', sair)
  secao.addEventListener('pointercancel', sair)
  canvas.addEventListener('webglcontextlost', perder)
  const tamanho = new ResizeObserver(medir)
  tamanho.observe(secao)
  const naTela = new IntersectionObserver(([i]) => {
    visivel = i.isIntersecting
    acordar()
  })
  naTela.observe(secao)

  return () => {
    cancelAnimationFrame(quadro)
    visivel = false
    tamanho.disconnect()
    naTela.disconnect()
    secao.removeEventListener('pointermove', mover)
    secao.removeEventListener('pointerleave', sair)
    secao.removeEventListener('pointercancel', sair)
    canvas.removeEventListener('webglcontextlost', perder)
    soltar()
    gl.deleteTexture(letras)
    for (const { p } of Object.values(programas)) gl.deleteProgram(p)
  }
}

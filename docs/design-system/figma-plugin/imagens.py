"""Transforma os quadros da chuva em GIF e PNG e junta tudo no plugin.

Uso: python docs/design-system/figma-plugin/imagens.py <pasta com dados.json> <code.js de saída>
"""
import base64, io, json, os, sys
from PIL import Image

pasta, destino = sys.argv[1:3]
aqui = os.path.dirname(os.path.abspath(__file__))
dados = json.load(open(f'{pasta}/dados.json', encoding='utf8'))
PALETA = {
    'inicio': [(255, 0, 255), (31, 95, 200), (59, 128, 232), (143, 189, 251), (255, 255, 255)],
    'contato': [(255, 0, 255), (143, 189, 251), (59, 128, 232), (31, 95, 200)],
}
b64 = lambda b: base64.b64encode(b.getvalue()).decode()


def quadro(niveis, tipo, d):
    colunas = -(-d['w'] // d['lado'])
    im = Image.new('P', (colunas, len(niveis) // colunas))
    im.putpalette([v for c in PALETA[tipo] for v in c] + [0] * (768 - 3 * len(PALETA[tipo])))
    im.putdata([int(n) for n in niveis])
    grande = im.resize((im.width * d['lado'], im.height * d['lado']), Image.NEAREST)
    return grande.crop((0, 0, d['w'], d['h']))


for nome, d in dados.items():
    for tipo in PALETA:
        # O GIF leva o fundo junto: com transparência, o Figma mostra só uma imagem parada.
        fundo = Image.open(f'{pasta}/{nome}-{tipo}.png').convert('RGB')
        fr = []
        for n in d['chuva'][tipo]:
            q = quadro(n, tipo, d)
            f = fundo.copy()
            f.paste(q.convert('RGB'), (0, 0), q.point([0] + [255] * 255, 'L'))
            fr.append(f)
        amostra = Image.new('RGB', (d['w'], d['h'] * 2))
        amostra.paste(fundo, (0, 0))
        amostra.paste(fr[0], (0, d['h']))
        paleta = amostra.quantize(32)
        fr = [f.quantize(palette=paleta, dither=Image.Dither.NONE) for f in fr]
        g = io.BytesIO()
        fr[0].save(g, 'GIF', save_all=True, append_images=fr[1:], duration=70, loop=0, optimize=False)
        g.seek(0)
        assert Image.open(g).n_frames > 25
        d['chuva'][tipo] = b64(g)
        passos = []
        for n in d['passos'][tipo]:
            b = io.BytesIO()
            quadro(n, tipo, d).save(b, 'PNG', transparency=0, optimize=True)
            passos.append(b64(b))
        d['passos'][tipo] = passos
        print(nome, tipo, len(d['chuva'][tipo]) // 1024, 'KB')
b = io.BytesIO()
r = Image.open(f'{aqui}/../../../src/apresentacao/retrato.png')
r.resize((r.width * 8, r.height * 8), Image.NEAREST).save(b, 'PNG', optimize=True)
codigo = open(f'{aqui}/code.js', encoding='utf8').read()
assert codigo.count('/* DADOS */ null') == 1
junto = json.dumps({**dados, 'retrato': b64(b)}, ensure_ascii=False)
open(destino, 'w', encoding='utf8').write(codigo.replace('/* DADOS */ null', junto))

# prancha.py <pasta-opcoes> <thumbs> <nomes.json> — PDF (1 página por opção) + galeria index.html
import json, sys, os, html
from PIL import Image, ImageDraw, ImageFont
op, th, nj = sys.argv[1:4]
only = sys.argv[4].split(',') if len(sys.argv) > 4 else None
saida = sys.argv[5] if len(sys.argv) > 5 else 'beatriz-gomes-8-opcoes.pdf'
gal = sys.argv[6] if len(sys.argv) > 6 else 'index.html'
nomes = json.load(open(nj))
F = '/usr/share/fonts/truetype/dejavu/'
fb = ImageFont.truetype(F + 'DejaVuSans-Bold.ttf', 40); fr = ImageFont.truetype(F + 'DejaVuSans.ttf', 24); fs = ImageFont.truetype(F + 'DejaVuSans.ttf', 20)
pages = []; cards = []
files = sorted(f[:-5] for f in os.listdir(op) if f.startswith('op') and f.endswith('.html') and (only is None or f[2:4] in only))
for base in files:
    n = base[2:4]; info = nomes.get(base, {}); nome = info.get('nome', base); desc = info.get('desc', '')
    W, H = 2000, 1414; pg = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(pg)
    d.text((60, 44), f'Opção {n}: {nome}', font=fb, fill='#111')
    d.text((60, 102), desc, font=fr, fill='#555')
    dk = Image.open(f'{th}/{base}-desk.jpg'); mb = Image.open(f'{th}/{base}-mob.jpg')
    top = 160; avail = H - top - 50
    s = avail / dk.height; dk2 = dk.resize((int(dk.width * s), avail), Image.LANCZOS)
    if dk2.width > 1380: s = 1380 / dk.width; dk2 = dk.resize((1380, int(dk.height * s)), Image.LANCZOS)
    pg.paste(dk2, (60, top)); d.rectangle((60, top, 60 + dk2.width, top + dk2.height), outline='#ccc', width=2)
    s2 = avail / mb.height; mb2 = mb.resize((int(mb.width * s2), avail), Image.LANCZOS)
    x2 = W - 60 - mb2.width; pg.paste(mb2, (x2, top)); d.rectangle((x2, top, x2 + mb2.width, top + mb2.height), outline='#ccc', width=2)
    d.text((60, H - 40), 'computador', font=fs, fill='#888'); d.text((x2, H - 40), 'celular', font=fs, fill='#888')
    pages.append(pg)
    cards.append(f'<article><a href="../{os.path.basename(op)}/{base}.html" target="_blank"><div class="shots"><img src="thumbs/{base}-desk.jpg" alt="" loading="lazy"><img class="m" src="thumbs/{base}-mob.jpg" alt="" loading="lazy"></div></a><h2>Opção {n}: {html.escape(nome)}</h2><p>{html.escape(desc)}</p><a class="open" href="{base}.html" target="_blank">Abrir a opção {n} →</a></article>')
pdf = os.path.join(op, saida)
pages[0].save(pdf, save_all=True, append_images=pages[1:], resolution=150, quality=80)
g = '''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Beatriz Gomes Idiomas: 8 opções</title>
<style>body{margin:0;background:#fff;color:#111;font:16px/1.5 system-ui,sans-serif}main{max-width:1200px;margin:0 auto;padding:32px 20px 80px}h1{font-size:28px;margin:0 0 6px}main>p{color:#555;margin:0 0 32px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:36px 28px}article h2{font-size:18px;margin:12px 0 4px}article p{margin:0 0 8px;color:#555;font-size:14px}
.shots{display:flex;gap:8px;align-items:flex-start;background:#f2f2f2;padding:8px;border-radius:6px;height:260px;overflow:hidden}.shots img{width:76%;height:auto;border:1px solid #ddd}.shots img.m{width:22%}
.open{font-weight:600;color:#1a4fd8;text-decoration:none}</style></head><body><main><h1>Beatriz Gomes Idiomas: 8 opções de design</h1><p>Clique numa opção para abrir a página inteira. Mesmo conteúdo em todas; muda estrutura, fontes e cores.</p><div class="grid">''' + ''.join(cards).replace(f'../{os.path.basename(op)}/', '') + '</div></main></body></html>'
open(os.path.join(op, gal), 'w').write(g)
print(pdf, os.path.getsize(pdf) // 1024, 'KB;', len(pages), 'páginas')

// thumbs.cjs <pasta-opcoes> <pasta-thumbs> [números separados por vírgula] [arquivo.html avulso]
// topo de cada opNN-*.html: computador 1366x1500 e celular 390x1100 (2x). Avisa rolagem horizontal.
const puppeteer = require('/home/kennedy/lh-tools/node_modules/puppeteer-core'); const path = require('path'), fs = require('fs'), os = require('os');
(async () => {
  const dir = path.resolve(process.argv[2]), out = path.resolve(process.argv[3]); fs.mkdirSync(out, {recursive: true});
  const perfil = fs.mkdtempSync(path.join(process.env.PERFIL_DIR || os.tmpdir(), 'chr-'));
  const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-component-update','--disable-background-networking','--disable-features=OptimizationHints,MediaRouter','--disk-cache-size=1','--allow-file-access-from-files','--user-data-dir=' + perfil]});
  try {
    const so = process.argv[4] ? process.argv[4].split(',').map(n => n.padStart(2, '0')) : null;
    for (const f of fs.readdirSync(dir).filter(x => /^op\d\d-.*\.html$/.test(x) && (!so || so.includes(x.slice(2,4)))).sort()) {
      const base = f.replace('.html', '');
      for (const [w, h, s, tag] of [[1366, 1500, 1, 'desk'], [390, 1100, 2, 'mob']]) {
        const p = await b.newPage(); await p.setViewport({width: w, height: 844, deviceScaleFactor: s});
        await p.goto('file://' + path.join(dir, f), {waitUntil: 'networkidle0', timeout: 60000}); await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 600));
        const H = await p.evaluate(() => document.documentElement.scrollHeight);
        await p.screenshot({path: path.join(out, `${base}-${tag}.jpg`), type: 'jpeg', quality: 78, clip: {x: 0, y: 0, width: w, height: Math.min(h, H)}, captureBeyondViewport: true});
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        console.log(base, tag, H + 'px', sw > w ? `ROLAGEM_HORIZONTAL ${sw}px` : 'ok');
        await p.close();
      }
    }
  } finally { await b.close(); fs.rmSync(perfil, {recursive: true, force: true}); }
})().catch(e => { console.error(e); process.exit(1); });

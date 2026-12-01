const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer-core');

async function test() {
  const [html, map] = process.argv.slice(2);
  assert(html && map, 'Gebruik: node test-klantversie.cjs <html> <screenshotmap>');
  const uitvoer = path.resolve(map);
  await fs.mkdir(uitvoer, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: process.env.TUINONTWERP_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    const pagina = await browser.newPage();
    const fouten = [];
    pagina.on('pageerror', fout => fouten.push(fout.message));
    pagina.on('console', bericht => { if (bericht.type() === 'error') fouten.push(bericht.text()); });
    await pagina.setOfflineMode(true);
    await pagina.setViewport({ width: 1440, height: 900 });
    await pagina.goto(pathToFileURL(path.resolve(html)).href);
    await pagina.waitForFunction(() => window.__KLANT && document.querySelector('#drie').width > 300);
    const afdruk = async (naam, pauze = 1400) => {
      await pagina.waitForFunction(() => document.querySelector('#statusDrie').textContent === '');
      await new Promise(resolve => setTimeout(resolve, pauze));
      const beeld = await pagina.$eval('#drie', canvas => canvas.toDataURL());
      assert(beeld.length > 20000, 'Het 3D-canvas bevat geen bruikbaar beeld');
      if (naam) await pagina.screenshot({ path: path.join(uitvoer, naam + '.png') });
      return beeld;
    };
    const knop = selector => pagina.click(selector);
    const schuif = (id, waarde) => pagina.$eval('#' + id, (veld, v) => {
      veld.value = String(v);
      veld.dispatchEvent(new Event('input', { bubbles: true }));
    }, waarde);
    const start = Date.now();
    await knop('[data-camera="vogel"]');
    let vorige = await afdruk('na-vogelvlucht', 2300);
    console.log('Vogelvlucht inclusief wachttijd en screenshot:', Date.now() - start, 'ms');
    await knop('[data-camera="oog"]');
    const oog = await afdruk('na-ooghoogte');
    assert.notEqual(oog, vorige, 'Camera wisselt niet');
    await pagina.mouse.move(700, 420);
    await pagina.mouse.down();
    await pagina.mouse.move(765, 440, { steps: 4 });
    await pagina.mouse.up();
    assert.notEqual(await afdruk(), oog, 'Slepen beweegt de camera niet');
    const kijkpunt = process.env.TUINONTWERP_KIJKPUNT;
    if (kijkpunt) {
      await pagina.evaluate(stand => window.__tuin.drie.camera(stand), kijkpunt);
      await afdruk('vergelijking-ooghoogte');
    }
    await knop('[data-camera="vogel"]');
    await schuif('maand', 4);
    const voorjaar = await afdruk('na-voorjaar');
    await schuif('maand', 12);
    const winter = await afdruk('na-winter');
    assert.notEqual(voorjaar, winter, 'Seizoen verandert het beeld niet');
    await schuif('maand', 7);
    await schuif('jaren', 0);
    const aanplant = await afdruk();
    await schuif('jaren', 31);
    vorige = await afdruk('na-volgroeid');
    assert.notEqual(aanplant, vorige, 'Groei verandert het beeld niet');
    await schuif('uur', 17);
    const avond = await afdruk();
    assert.notEqual(avond, vorige, 'Zonnestand verandert het beeld niet');
    vorige = avond;
    assert.equal(await pagina.$('[data-kwaliteit="maquette"]'), null);
    for (const modus of ['schets', 'ultra']) {
      await knop(`[data-kwaliteit="${modus}"]`);
      assert.equal(await pagina.$eval(`[data-kwaliteit="${modus}"]`, b => b.getAttribute('aria-pressed')), 'true');
      const beeld = await afdruk('na-' + modus);
      assert.notEqual(beeld, vorige, `Weergave ${modus} verandert het beeld niet`);
      vorige = beeld;
    }
    if (kijkpunt) {
      await pagina.evaluate(stand => window.__tuin.drie.camera(stand), kijkpunt);
      await schuif('uur', 14);
      await schuif('maand', 4);
      await afdruk('vergelijking-ultra-april');
      await schuif('maand', 7);
      await afdruk('vergelijking-ultra-juli');
    }
    await pagina.evaluate(() => {
      const klik = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (!this.download.endsWith('.png')) return klik.call(this);
        window.testPng = fetch(this.href).then(r => r.blob()).then(blob => new Promise(resolve => {
          const lezer = new FileReader();
          lezer.onload = () => resolve(lezer.result.split(',')[1]);
          lezer.readAsDataURL(blob);
        }));
      };
    });
    await knop('#knopBeeld');
    await pagina.waitForFunction(() => window.testPng, { timeout: 90000 });
    const png = Buffer.from(await pagina.evaluate(() => window.testPng), 'base64');
    assert.equal(png.readUInt32BE(16), 3840);
    assert.equal(png.readUInt32BE(20), 2160);
    await fs.writeFile(path.join(uitvoer, 'export-ultra-4k.png'), png);
    console.log('PNG:', png.readUInt32BE(16), '×', png.readUInt32BE(20));
    assert.equal(await pagina.$eval('#foutbalk', b => b.hidden), true);
    assert.deepEqual(fouten, []);
  } finally {
    await browser.close();
  }
}

test().catch(error => { console.error(error); process.exitCode = 1; });

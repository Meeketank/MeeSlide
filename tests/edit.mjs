import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1440,height:900}});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const ok=(n,c)=>console.log(c?'ok  ':'FAIL',n);
await p.goto('http://localhost:4173/'); await p.waitForTimeout(1500); await p.click('text=New presentation'); await p.waitForTimeout(600);
const title=p.locator('.cv-stage .el.k-text').first();
await title.dblclick({force:true}); await p.waitForTimeout(300);
await p.keyboard.press('Control+A');
await p.keyboard.press('Shift+ArrowLeft'); // collapse partial? select all again
await p.keyboard.press('Control+A');
await p.fill('input[aria-label="Font size"]','90'); await p.press('input[aria-label="Font size"]','Enter');
await p.waitForTimeout(200);
await p.selectOption('select[aria-label="Font"]','Caveat'); await p.waitForTimeout(200);
await p.mouse.click(700,820); await p.waitForTimeout(500);
const st = await title.evaluate(n=>{const s=n.querySelector('.tx span[style]'); return s?s.getAttribute('style'):n.innerHTML.slice(0,200)});
console.log('style:',st); ok('inline size/font', /90px/.test(st)&&/Caveat/.test(st));
await p.screenshot({path:'/tmp/shots2/edit1.png'});
// group
await p.keyboard.press('Control+A'); await p.keyboard.press('Control+g'); await p.waitForTimeout(200);
await p.locator('.cv-stage .el').first().click({force:true}); await p.waitForTimeout(200);
console.log('selected boxes', await p.locator('.selbox').count());
// find/replace
await p.keyboard.press('Control+f'); await p.waitForTimeout(300); await p.fill('input[aria-label="Find"]','big'); await p.waitForTimeout(200);
console.log(await p.locator('.fr .hint').textContent());
await p.fill('input[aria-label="Replace with"]','huge'); await p.click('text=Replace all'); await p.waitForTimeout(300);
await p.screenshot({path:'/tmp/shots2/edit2.png'});
console.log(errs.join('\n')||'no errors'); await b.close();

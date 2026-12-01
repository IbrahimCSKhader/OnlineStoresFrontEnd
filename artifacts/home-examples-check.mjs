import { chromium } from 'file:///C:/Users/wesal/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser = await chromium.launch({headless:true,channel:'msedge'});
try {
 const page=await browser.newPage();
 for (const width of [1440,390]) {
  await page.setViewportSize({width,height:1000});
  await page.goto('http://127.0.0.1:5178/');
  await page.locator('.page-home__examples .store-card').first().waitFor();
  assert.equal(await page.locator('.page-home__examples .store-card').count(),4);
  assert.equal(await page.getByText('منتجات مختارة',{exact:true}).count(),0);
  for(const slug of ['jubeh-office-furniture','eman','animal-kingdom','fragrance-secret']) assert.equal(await page.locator(`.page-home__examples a[href="/market/${slug}"]`).count(),1);
  await page.locator('.page-home__examples').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);
  await page.screenshot({path:`artifacts/home-examples-${width}.png`,fullPage:true});
  await page.goto('http://127.0.0.1:5178/market/fragrance-secret');
  await page.locator('.page-store-details__category-tile-image').first().waitFor();
  const layout=await page.locator('.page-store-details__categories-grid').evaluate(grid=>{
   const boxes=[...grid.children].map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}});
   return {count:boxes.length,overlap:boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.x<b.right-1 && a.right>b.x+1 && a.y<b.bottom-1 && a.bottom>b.y+1)),overflow:document.documentElement.scrollWidth>innerWidth};
  });
  assert.ok(layout.count>6);assert.equal(layout.overlap,false);assert.equal(layout.overflow,false);
  await page.locator('.page-store-details__categories-grid').scrollIntoViewIfNeeded();
  const dismiss=page.getByRole('button',{name:'לא עכשיו'});
  if(await dismiss.isVisible()) await dismiss.click();
  await page.waitForTimeout(2000);
  await page.screenshot({path:`artifacts/categories-fixed-${width}.png`});
  console.log(width,layout);
 }
} finally { await browser.close(); }

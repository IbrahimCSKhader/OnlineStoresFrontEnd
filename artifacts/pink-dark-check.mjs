import {chromium} from 'file:///C:/Users/wesal/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'msedge'});
function rgb(value){return value.match(/[\d.]+/g).slice(0,3).map(Number);}
function luminance(value){return rgb(value).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
function contrast(a,b){const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.addInitScript(()=>localStorage.setItem('online-store.store-theme-variants',JSON.stringify({'6c4b9a3c-5a97-4b8f-8120-a23d2456ebfe':'pink-dark'})));
 await context.route('**/api/**',async route=>route.request().method()==='GET'?route.continue():route.fulfill({status:200,contentType:'application/json',body:'{}'}));
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:5188/market/thepinkworld');
 await page.locator('html[data-theme-template="pink"][data-theme-mode="dark"]').waitFor();
 const hero=page.locator('.page-store-details__hero');await hero.waitFor();
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('.page-store-details__hero img')).every(i=>i.complete));
 const metrics=await hero.evaluate(el=>{const style=s=>getComputedStyle(el.querySelector(s));return{title:style('.storefront-title').color,subtitle:style('.storefront-subtitle').color,label:style('.storefront-metric__label').color,value:style('.storefront-metric__value').color,panel:style('.storefront-metric').backgroundColor,button:style('.app-button--ghost').color,buttonBackground:style('.app-button--ghost').backgroundColor};});
 const measured={metricLabel:contrast(metrics.label,metrics.panel),metricValue:contrast(metrics.value,metrics.panel),secondaryButton:contrast(metrics.button,metrics.buttonBackground),heroSubtitleOnBrightestCover:contrast(metrics.subtitle,'rgb(73,61,69)'),heroTitleOnBrightestCover:contrast(metrics.title,'rgb(73,61,69)')};
 for(const [label,ratio]of Object.entries(measured))assert.ok(ratio>=4.5,`${label}: ${ratio}`);
 await page.screenshot({path:'artifacts/pink-dark-desktop.png',fullPage:false});
 await hero.screenshot({path:'artifacts/pink-dark-hero.png'});
 const product=page.locator('.product-card').first();
 if(await product.count()){
  await product.scrollIntoViewIfNeeded();
  const colors=await product.evaluate(el=>({background:getComputedStyle(el).backgroundColor,text:getComputedStyle(el.querySelector('.product-card__title')).color,price:getComputedStyle(el.querySelector('.product-card__price')).color}));
  assert.ok(contrast(colors.text,colors.background)>=4.5);assert.ok(contrast(colors.price,colors.background)>=4.5);
  await product.screenshot({path:'artifacts/pink-dark-product.png'});
 }
 await page.getByRole('button',{name:'الثيمات',exact:true}).click();await page.getByRole('button',{name:'صباحي',exact:true}).click();
 await page.locator('html[data-theme-mode="light"]').waitFor();
 assert.equal(await hero.locator('.storefront-title').evaluate(el=>getComputedStyle(el).color),'rgb(36, 24, 33)');
 await hero.screenshot({path:'artifacts/pink-light-hero.png'});
 await page.getByRole('button',{name:'الثيمات',exact:true}).click();await page.getByRole('button',{name:'ليلي',exact:true}).click();
 await page.locator('html[data-theme-mode="dark"]').waitFor();
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:'artifacts/pink-dark-mobile.png',fullPage:false});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile overflow');
 console.log(JSON.stringify({contrast:measured,themeSwitching:'passed',mobile:'passed'},null,2));
}finally{await browser.close();}

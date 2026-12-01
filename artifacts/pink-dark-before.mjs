import { chromium } from 'file:///C:/Users/wesal/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const browser = await chromium.launch({headless:true,channel:'msedge'});
try {
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.addInitScript(()=>localStorage.setItem('online-store.store-theme-variants',JSON.stringify({'6c4b9a3c-5a97-4b8f-8120-a23d2456ebfe':'pink-dark'})));
 await context.route('**/api/**',async route=>route.request().method()==='GET'?route.continue():route.fulfill({status:200,contentType:'application/json',body:'{}'}));
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:5188/market/thepinkworld');
 await page.locator('html[data-theme-template="pink"][data-theme-mode="dark"]').waitFor();
 await page.locator('.page-store-details__hero .storefront-title').waitFor();
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('.page-store-details__hero img')).every(i=>i.complete));
 await page.screenshot({path:'artifacts/pink-dark-before.png',fullPage:true});
 console.log(await page.locator('.page-store-details__hero').evaluate(el=>({title:getComputedStyle(el.querySelector('.storefront-title')).color,label:getComputedStyle(el.querySelector('.storefront-metric__label')).color,panel:getComputedStyle(el.querySelector('.storefront-metric')).backgroundColor})));
}finally{await browser.close();}

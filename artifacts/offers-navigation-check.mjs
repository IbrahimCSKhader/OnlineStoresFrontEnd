import {chromium} from 'file:///C:/Users/wesal/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 for(const isCatalog of [false,true])for(const hasOffers of [false,true]){
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const offers=hasOffers?Array.from({length:6},(_,i)=>({id:'o'+i,name:'Bundle '+i,type:1,bundlePrice:20,availableBundles:10,items:[{productId:'p',productName:'Product',requiredQuantity:1}]})):[];
 await context.route('**/api/**',async route=>{
 const path=new URL(route.request().url()).pathname;let data=[];
 if(path==='/api/Store/slug/shop')data={id:'s',slug:'shop',name:'Shop',language:'A',isActive:true,isCatalog};
 if(path.includes('/offer/store/s'))data=offers;
 await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 const page=await context.newPage();await page.goto('http://127.0.0.1:5174/market/shop');
 const nav=page.getByRole('navigation',{name:'التنقل الرئيسي'});await nav.waitFor();
 if(hasOffers){
 await nav.getByRole('link',{name:'العروض',exact:true}).waitFor();
 assert.equal(await nav.getByRole('link',{name:'العروض',exact:true}).getAttribute('href'),'/market/shop/offers');
 const footer=page.locator('.store-offers__footer');await footer.getByRole('link',{name:'عرض كل العروض'}).waitFor();
 const bounds=await page.locator('.store-offers').evaluate(s=>({grid:s.querySelector('.store-offers__grid').getBoundingClientRect().bottom,button:s.querySelector('.store-offers__footer').getBoundingClientRect().top}));assert.ok(bounds.button>=bounds.grid);
 await footer.getByRole('link',{name:'عرض كل العروض'}).click();await page.getByRole('heading',{name:'كل العروض',exact:true}).waitFor();assert.equal(await page.locator('.bundle-card').count(),6);
 }else{
 await page.getByText('ترقبوا عروضات المتجر قريباً',{exact:true}).waitFor();assert.equal(await nav.getByRole('link',{name:'العروض',exact:true}).count(),0);assert.equal(await page.locator('.store-offers__footer').count(),0);
 }
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'فتح القائمة',exact:true}).click();
 if(hasOffers)await page.locator('.store-navbar__drawer').getByRole('link',{name:'العروض',exact:true}).waitFor();
 else assert.equal(await page.locator('.store-navbar__drawer').getByRole('link',{name:'العروض',exact:true}).count(),0);
 if(hasOffers&&!isCatalog)await page.screenshot({path:'artifacts/offers-header-mobile.png',fullPage:true});
 console.log('Verified catalog='+isCatalog+', offers='+hasOffers+', desktop and mobile menu.');await context.close();
 }
}finally{await browser.close();}

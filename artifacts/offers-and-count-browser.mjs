import {chromium} from 'file:///C:/Users/wesal/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 const context=await browser.newContext({viewport:{width:1366,height:950}});
 const offers=Array.from({length:7},(_,i)=>({id:'offer-'+i,name:'Bundle '+i,type:1,bundlePrice:20,isActive:true,items:[{productId:'p',productName:'Product',requiredQuantity:1,unitPrice:30}]}));
 let count=0; const seen=new Set();
 await context.addInitScript(()=>{
 const token=btoa(JSON.stringify({alg:'none'}))+'.'+btoa(JSON.stringify({sub:'owner',role:'StoreOwner',exp:Math.floor(Date.now()/1000)+3600}))+'.test';
 localStorage.setItem('online-store.platform-auth-token',token);localStorage.setItem('online-store.platform-auth-role','StoreOwner');localStorage.setItem('online-store.platform-auth-user',JSON.stringify({id:'owner',firstName:'Test',lastName:'Owner',storeId:'s',storeSlug:'shop',role:'StoreOwner'}));
 });
 await context.route('**/api/**',async route=>{
 const path=new URL(route.request().url()).pathname;let data=[];
 if(/^\/api\/Store\/(s|owned|slug\/shop)$/.test(path))data={id:'s',name:'متجر تجريبي',slug:'shop',language:'A',isActive:true};
 if(path.includes('/offer/store/s'))data=offers;
 if(path==='/api/order-invoice-prints/store/s')data=count?[{orderId:'o',printCount:count,lastPrintedAt:'2026-10-25T11:00:00Z'}]:[];
 if(path==='/api/order-invoice-prints/store/s/o'){
 const id=route.request().postDataJSON().requestId;if(!seen.has(id)){seen.add(id);count++;}data={orderId:'o',printCount:count,lastPrintedAt:'2026-10-25T11:00:00Z'};
 }
 if(path==='/api/Order/store/s/o')data={id:'o',orderNumber:'ORD-1',createdAt:'2026-10-25T11:00:00',items:[],subTotal:10,totalAmount:10};
 await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:5174/market/shop');
 await page.getByRole('heading',{name:'Bundle 0',exact:true}).waitFor();
 assert.equal(await page.locator('.bundle-card').count(),4);
 await page.getByRole('link',{name:'كل العروض',exact:true}).click();
 await page.getByRole('heading',{name:'Bundle 6',exact:true}).waitFor();
 assert.equal(await page.locator('.bundle-card').count(),7);
 await page.screenshot({path:'artifacts/all-offers-page.png',fullPage:true});
 await page.goto('http://127.0.0.1:5174/owner/orders/o?print=1');
 await page.getByRole('dialog').waitFor();
 const frame=page.frameLocator('iframe[title="فاتورة الطلب"]');await frame.getByRole('heading',{name:'فاتورة الطلب'}).waitFor();
 assert.equal(count,0);
 const iframe=page.frames().find(f=>f.url()==='about:srcdoc');await iframe.evaluate(()=>{window.print=()=>{};});
 await page.getByRole('dialog').getByRole('button',{name:'طباعة الفاتورة',exact:true}).click();
 await page.waitForFunction(()=>document.body.textContent.includes('محاولات الطباعة: 1'));
 assert.equal(count,1);
 await page.getByRole('dialog').getByRole('button',{name:'إغلاق',exact:true}).click();
 await page.reload();
 await page.waitForFunction(()=>document.body.textContent.includes('محاولات الطباعة: 1'));
 assert.equal(count,1);
 console.log('Verified 4 homepage bundles, all 7 on offers page, no count on preview, one print count, and count persistence after reload.');
}finally{await browser.close();}

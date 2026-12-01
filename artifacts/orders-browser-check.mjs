import {chromium} from 'file:///C:/Users/wesal/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.addInitScript(()=>{
  const token=btoa(JSON.stringify({alg:'none',typ:'JWT'}))+'.'+btoa(JSON.stringify({sub:'owner',role:'StoreOwner',exp:Math.floor(Date.now()/1000)+3600}))+'.test';
  localStorage.setItem('online-store.platform-auth-token',token);
  localStorage.setItem('online-store.platform-auth-role','StoreOwner');
  localStorage.setItem('online-store.platform-auth-user',JSON.stringify({id:'owner',firstName:'Test',lastName:'Owner',storeId:'s',storeSlug:'shop',role:'StoreOwner'}));
 });
 const fixture=[{id:'1',orderNumber:'ORD-1',customerName:'Alice',customerEmail:'alice@example.com',storeCustomerId:'a',createdAt:'2026-10-25T23:59:59',status:0,subTotal:100,discountAmount:10,totalAmount:90,items:[{productId:'p1',productName:'طعام قطط',quantity:2,unitPrice:50,totalPrice:100}]},{id:'2',orderNumber:'ORD-2',customerName:'Bob',storeCustomerId:'b',createdAt:'2026-10-24T12:00:00',status:1,items:[],totalAmount:50}];
 await context.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname;
  let data=[];
  if(path==='/api/Store/s'||path==='/api/Store/owned')data={id:'s',slug:'shop',name:'متجر تجريبي',language:'A',isActive:true};
  if(path==='/api/Order/store/s')data=fixture;
  if(path==='/api/Order/store/s/1')data=fixture[0];
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:5174/owner/orders');
 await page.getByRole('link',{name:'ORD-1',exact:true}).waitFor();
 assert.equal(await page.getByRole('link',{name:'طباعة الفاتورة',exact:true}).count(),2);
 await page.screenshot({path:'artifacts/orders-desktop.png',fullPage:true});
 await page.getByLabel('البحث حسب العميل',{exact:true}).fill('Alice');
 assert.equal(await page.getByRole('link',{name:'ORD-2',exact:true}).count(),0);
 await page.getByRole('button',{name:'مسح فلاتر الطلبات'}).click();
 await page.getByRole('link',{name:'ORD-2',exact:true}).waitFor();
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'artifacts/orders-mobile.png',fullPage:true});
 await page.getByRole('link',{name:'طباعة الفاتورة',exact:true}).first().click();
 await page.getByRole('dialog').waitFor();
 await page.frameLocator('iframe[title="فاتورة الطلب"]').getByRole('heading',{name:'فاتورة الطلب',exact:true}).waitFor();
 await page.screenshot({path:'artifacts/orders-print-preview.png',fullPage:true});
 console.log('Desktop/mobile orders, customer filter, reset, and direct invoice preview verified.');
}finally{await browser.close();}

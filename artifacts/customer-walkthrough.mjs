import {chromium} from 'file:///C:/Users/wesal/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'msedge'});
try {
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.addInitScript(()=>{
  const token=btoa(JSON.stringify({alg:'none',typ:'JWT'}))+'.'+btoa(JSON.stringify({sub:'owner',role:'StoreOwner',exp:Math.floor(Date.now()/1000)+3600}))+'.test';
  localStorage.setItem('online-store.platform-auth-token',token);localStorage.setItem('online-store.platform-auth-role','StoreOwner');
  localStorage.setItem('online-store.platform-auth-user',JSON.stringify({id:'owner',storeId:'s',storeSlug:'shop',role:'StoreOwner'}));
 });
 const customer={id:'c',firstName:'أحمد',lastName:'محمد',phone:'0591234567',isGuestProfile:true};
 const account={customer,totalOrders:550,totalPayments:250,outstandingBalance:300,credit:0,unallocatedCredit:0,
  orders:[{id:'o',orderNumber:'ORD-101',charge:200,paidAmount:100,remainingAmount:100,credit:0,paymentStatus:'partial'},{id:'p',orderNumber:'ORD-125',charge:350,paidAmount:150,remainingAmount:200,credit:0,paymentStatus:'partial'}],
  statement:[{id:'e1',kind:'OrderCharge',amount:200,balance:200,orderId:'o',orderNumber:'ORD-101',date:'2026-10-01T10:00:00Z',allocations:[]},{id:'e2',kind:'Payment',amount:-100,balance:100,date:'2026-10-02T10:00:00Z',method:'نقدي',notes:'دفعة أولى',allocations:[{orderId:'o',orderNumber:'ORD-101',amount:100}]}]};
 let payload;
 await context.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname.toLowerCase();let data=[];
  if(path==='/api/store/s'||path==='/api/store/owned')data={id:'s',slug:'shop',name:'متجر موجة',language:'A',isActive:true};
  if(path==='/api/customerstore/store/s/accounts/c')data=account;
  if(path==='/api/customerstore/store/s/accounts')data={items:[customer],total:1};
  if(path.endsWith('/payments')){payload=route.request().postDataJSON();data={id:'new'};}
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5188/owner/customers/c');
 await page.getByRole('heading',{name:'حساب العميل: أحمد محمد'}).waitFor();
 await page.screenshot({path:'artifacts/customer-account-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'artifacts/customer-account-mobile.png',fullPage:true});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'mobile must fit');
 await page.setViewportSize({width:1440,height:1000});
 await page.getByRole('button',{name:'تسجيل دفعة',exact:true}).click();await page.getByLabel('المبلغ',{exact:false}).first().fill('50');await page.getByLabel('ORD-101').fill('50');
 await page.screenshot({path:'artifacts/customer-payment-desktop.png',fullPage:true});
 await page.getByRole('button',{name:'حفظ',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});
 assert.equal(payload.amount,50);assert.equal(payload.allocations[0].orderId,'o');assert.ok(payload.requestKey);
 await page.goto('http://127.0.0.1:5188/owner/customers');await page.getByRole('heading',{name:'العملاء وحساباتهم'}).waitFor();await page.getByRole('link',{name:'أحمد محمد'}).waitFor();
 await page.screenshot({path:'artifacts/customer-directory-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'إضافة عميل',exact:true}).click();await page.getByRole('dialog').waitFor();await page.screenshot({path:'artifacts/customer-create-mobile.png',fullPage:true});
 assert.equal(await page.getByLabel(/كلمة المرور/).count(),0);assert.deepEqual(errors,[]);
 console.log('Verified Arabic account, mobile viewport, allocated payment, directory, and guest profile form.');
}finally{await browser.close();}

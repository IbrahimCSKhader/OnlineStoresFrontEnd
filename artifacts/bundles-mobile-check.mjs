import {chromium} from 'file:///C:/Users/wesal/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 const page=await browser.newPage();
 const image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect x="20" y="10" width="60" height="80" rx="8" fill="#388060"/><text x="50" y="55" text-anchor="middle" fill="white">Pet food</text></svg>');
 const offers=Array.from({length:7},(_,i)=>({id:'offer-'+i,name:'باكيج طعام القطط والعناية '+(i+1),description:'تشكيلة طعام ومنتجات للعناية بالحيوانات الأليفة',type:1,bundlePrice:100,regularPrice:150,isActive:true,availableBundles:10,items:Array.from({length:4},(_,j)=>({id:'i'+j,productId:'p'+j,productName:'طعام قطط بالدجاج عالي الجودة',requiredQuantity:2,unitPrice:50,productImageUrl:image}))}));
 await page.route('**/api/**',async route=>{
 const path=new URL(route.request().url()).pathname;let data=[];
 if(path==='/api/Store/slug/shop')data={id:'s',name:'متجر الحيوانات',slug:'shop',language:'A',isActive:true};
 if(path.includes('/offer/store/s'))data=offers;
 await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 for(const width of [320,375,430,600]){
  await page.setViewportSize({width,height:900});
  await page.goto('http://127.0.0.1:5174/market/shop/offers');
  await page.locator('.bundle-card').first().waitFor();
  const boxes=await page.locator('.bundle-card').evaluateAll(cards=>cards.slice(0,2).map(c=>({x:c.getBoundingClientRect().x,y:c.getBoundingClientRect().y,w:c.getBoundingClientRect().width})));
  assert.equal(boxes[0].y,boxes[1].y,'Two cards on one row at '+width);
  assert.notEqual(boxes[0].x,boxes[1].x);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No page overflow at '+width);
  assert.equal(await page.locator('.bundle-card').evaluateAll(cards=>cards.some(c=>c.scrollWidth>c.clientWidth+1)),false,'No card overflow at '+width);
  if(width===375)await page.screenshot({path:'artifacts/bundles-two-columns-mobile.png',fullPage:true});
 }
 await page.setViewportSize({width:1440,height:1000});await page.reload();await page.locator('.bundle-card').first().waitFor();
 assert.ok((await page.locator('.store-offers__grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length))>=3);
 console.log('Two-column cards verified at 320, 375, 430 and 600px without overflow; desktop keeps its wider grid.');
}finally{await browser.close();}



import React from "react";
import {createRoot} from "react-dom/client";
import OrderInvoiceDialog from "/src/components/order/OrderInvoiceDialog.jsx";
const data={orderNumber:"معاينة",createdAt:"2026-10-31T12:00:00",customerName:"عميل تجريبي",subTotal:75,totalAmount:75,items:[{productId:"80dc453c-1b44-4797-b61a-e016d7e05e58",productName:"عصير حلا",quantity:1,unitPrice:25,effectiveVariantImageUrl:"/uploads/stores/3dee260c-c1d0-4995-97c9-271f54f1471e/products/80dc453c-1b44-4797-b61a-e016d7e05e58/1.jpg"},{productId:"b611ccc6-100e-4970-8f89-b76c647ac86c",productName:"عصير اكتيفيا",quantity:1,unitPrice:50,effectiveVariantImageUrl:"/uploads/stores/3dee260c-c1d0-4995-97c9-271f54f1471e/products/b611ccc6-100e-4970-8f89-b76c647ac86c/1.jpg"}]};
createRoot(document.getElementById("root")).render(<OrderInvoiceDialog autoOpen data={data} store={{name:"سكاكر ابو الأدهم"}} owner={{name:"التاجر"}}/>);


'use strict';
const P=[["Pork Belly","Meat",240,"images/pork.jpg",1],["Bananas","Fruits",67,"images/bananas.jpg",1],["Whole Chicken","Meat",370,"images/chicken.jpg",1],["Milkfish","Seafoods",150,"images/milkfish.jpg",1],["Tuna","Seafoods",500,"images/tuna.jpg",0],["Tilapia","Seafoods",60,"images/tilapia.jpg",1],["Cabbage","Vegetables",40,"images/cabbage.jpg",1],["Carrot","Vegetables",20,"images/carrot.jpg",1],["Eggplant","Vegetables",20,"images/eggplant.jpg",1],["Tomato","Vegetables",10,"images/tomato.jpg",1],["Papaya","Fruits",45,"images/papaya.jpg",0],["Avocado","Fruits",50,"images/avocado.jpg",1]].map((a,k)=>({id:k+1,n:a[0],c:a[1],p:a[2],i:a[3],s:a[4]}));
const products=P;
const CATS=['All','Fruits','Vegetables','Meat','Seafoods','Other'];
const money=v=>'₱'+Number(v).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const byId=id=>products.find(p=>p.id===Number(id));
let cart={};
try{cart=JSON.parse(localStorage.getItem('sora-market-cart')||'{}')||{}}catch{cart={}}
const saveCart=()=>{try{localStorage.setItem('sora-market-cart',JSON.stringify(cart))}catch{}};
const $=s=>document.querySelector(s);
const page=document.body.dataset.page;
const productCard=p=>`<article class="product-card">
 <a class="product-open" href="product.html?id=${p.id}" aria-label="View ${p.n} details"><img src="${p.i}" alt="${p.n}"></a>
 <div class="product-info"><span class="product-category">${p.c}</span><h3><a href="product.html?id=${p.id}">${p.n}</a></h3>
 <p class="product-price">${money(p.p)} <small>/kg</small></p>
 <div class="product-actions">${p.s?`<button class="btn btn-outline" data-add="${p.id}">Add to Cart</button><button class="btn" data-buy="${p.id}">Buy Now</button>`:'<span class="out-of-stock">Out of stock</span>'}</div></div></article>`;
function drawHome(){
 const root=$('#top-picks');if(root)root.innerHTML=products.slice(0,4).map(productCard).join('');
}
function drawProducts(){
 const root=$('#product-list');if(!root)return;
 const form=$('#filters'),data=new FormData(form);
 const min=Number(data.get('min'))||0,max=Number(data.get('max'))||Infinity;
 const inStock=data.has('in'),outStock=data.has('out');
 const category=data.get('category')||'All',sort=data.get('sort')||'pop';
 const query=new URLSearchParams(location.search).get('q')||'';
 const filtered=products.filter(p=>(category==='All'||p.c===category)&&p.p>=min&&p.p<=max&&p.n.toLowerCase().includes(query.toLowerCase())&&
   (inStock&&!outStock?p.s:outStock&&!inStock?!p.s:true));
 filtered.sort((a,b)=>sort==='lo'?a.p-b.p:sort==='hi'?b.p-a.p:sort==='new'?b.id-a.id:a.id-b.id);
 root.innerHTML=filtered.map(productCard).join('');
 $('#result-count').textContent=`${filtered.length} ${filtered.length===1?'product':'products'} found`;
 $('#empty-state').hidden=filtered.length>0;
}
function setupFilters(){
 const root=$('#category-options');if(!root)return;
 root.innerHTML=CATS.map(c=>`<label><input type="radio" name="category" value="${c}" ${c==='All'?'checked':''}> ${c}</label>`).join('');
 const params=new URLSearchParams(location.search),q=params.get('q')||'';
 const search=$('#search-input');if(search)search.value=q;
 $('#filters').addEventListener('input',drawProducts);
 $('#filters').addEventListener('submit',e=>{e.preventDefault();$('#filters').classList.remove('open');$('#filter-toggle').setAttribute('aria-expanded','false');drawProducts()});
 $('#filters').addEventListener('reset',()=>setTimeout(drawProducts,0));
 $('#filter-toggle').addEventListener('click',()=>{const open=$('#filters').classList.toggle('open');$('#filter-toggle').setAttribute('aria-expanded',String(open))});
}
function cartEntries(){
 return Object.keys(cart).filter(id=>byId(id)&&cart[id]>0).map(id=>({p:byId(id),qty:Number(cart[id])}));
}
function cartTotals(){
 const items=cartEntries(),subtotal=items.reduce((sum,x)=>sum+x.p.p*x.qty,0);
 return {items,subtotal,shipping:items.length?50:0,total:subtotal+(items.length?50:0)};
}
function drawCartPage(){
 const root=$('#cart-page-items');if(!root)return;
 const {items,subtotal,shipping,total}=cartTotals();
 if(!items.length){
  root.innerHTML='<div class="empty-cart"><div style="font-size:3rem">🛒</div><h2>Your cart is empty</h2><p style="color:var(--muted)">Looks like you haven’t added anything yet.</p><a class="btn" href="products.html">Browse Products</a></div>';
 }else{
  root.innerHTML=items.map(({p,qty})=>`<article class="cart-line">
   <img src="${p.i}" alt="${p.n}">
   <div><h3>${p.n}</h3><p>🌿 Fresh &amp; ${p.c==='Meat'?'Quality':'Natural'}</p><div class="cart-line-price">${money(p.p)} <small>/kg</small></div>
   <div class="cart-line-actions"><div class="quantity-control"><button data-quantity="${p.id}:-1" aria-label="Decrease ${p.n}">−</button><output>${qty}</output><button data-quantity="${p.id}:1" aria-label="Increase ${p.n}">+</button></div><button class="remove-link" data-remove="${p.id}">Remove</button></div></div>
   <strong class="cart-line-total">${money(p.p*qty)}</strong>
  </article>`).join('');
 }
 $('#cart-subtotal').textContent=money(subtotal);
 $('#cart-shipping').textContent=money(shipping);
 $('#cart-total').textContent=money(total);
 const checkout=$('#checkout-button');if(checkout)checkout.disabled=!items.length;
}
function drawCart(){
 const count=Object.values(cart).reduce((sum,n)=>sum+Number(n),0);
 const badge=$('#cart-count');if(badge){badge.hidden=count===0;badge.textContent=count}
 const ids=Object.keys(cart).filter(id=>byId(id)&&cart[id]>0);
 const total=ids.reduce((sum,id)=>sum+byId(id).p*cart[id],0);
 const root=$('#cart-items');
 if(root){
  if(!ids.length){root.innerHTML='<p style="margin:18px 0;color:var(--muted)">Your cart is empty. Add something from the Products page.</p><a class="btn" href="products.html">Browse Products</a>';saveCart()}
  else{
   root.innerHTML=ids.map(id=>{const p=byId(id);return `<div class="cart-item">
    <img src="${p.i}" alt="${p.n}"><div><div class="cart-item-name">${p.n}</div><div class="cart-item-price">${money(p.p)} / kg</div><button class="remove-item" data-remove="${id}">Remove</button></div>
    <div class="quantity"><button data-quantity="${id}:-1" aria-label="Decrease quantity">−</button><span>${cart[id]}</span><button data-quantity="${id}:1" aria-label="Increase quantity">+</button></div></div>`}).join('')+
    `<div class="cart-total"><span>Total</span><span>${money(total)}</span></div><button class="btn" style="width:100%;padding:12px" id="checkout-button">Proceed to Checkout</button><p id="checkout-message" class="cart-message"></p>`;
   saveCart();
  }
 }
 drawCartPage();
}
function drawProductDetail(){
 const root=$('#product-detail');if(!root)return;
 const id=new URLSearchParams(location.search).get('id')||'2',p=byId(id);
 if(!p){root.innerHTML='<div class="empty-cart"><h2>Product not found</h2><a class="btn" href="products.html">Back to Products</a></div>';return}
 document.title=p.n+' | Sora Market';
 root.innerHTML=`<div class="detail-gallery"><img src="${p.i}" alt="${p.n}"><div class="detail-thumbs"><img src="${p.i}" alt="${p.n} view 1"><img src="${p.i}" alt="${p.n} view 2"><img src="${p.i}" alt="${p.n} fresh market"><img src="${p.i}" alt="${p.n} close-up"></div></div>
 <div class="detail-info"><span class="fresh-pill">🌿 ${p.s?'Fresh':'Currently unavailable'}</span><h1>${p.n}</h1><p class="detail-subtitle">Fresh from local markets. Perfect for everyday meals!</p>
 <p class="detail-rating">⭐ <strong>4.8</strong> (Customer favorite) &nbsp; | &nbsp; 🌿 100% Fresh</p><div class="detail-price">${money(p.p)} <small>/kg</small></div>
 <p class="detail-description">Carefully selected for freshness and quality. A delicious everyday market essential, sourced to bring great value to your kitchen.</p>
 <div class="quantity-row"><strong>Quantity:</strong><div class="quantity-control"><button type="button" data-detail-qty="-1" aria-label="Decrease quantity">−</button><output id="detail-qty">1</output><button type="button" data-detail-qty="1" aria-label="Increase quantity">+</button></div></div>
 <div class="detail-actions"><button class="btn" data-detail-add="${p.id}" ${p.s?'':'disabled'}>🛒 Add to Cart</button><button class="btn btn-outline" data-detail-buy="${p.id}" ${p.s?'':'disabled'}>⚡ Buy Now</button></div><p id="detail-status" class="cart-message" role="status"></p></div>`;
 const related=$('#related-products');if(related)related.innerHTML=products.filter(x=>x.id!==p.id).slice(0,4).map(productCard).join('');
}
function addToCart(id,qty=1){const p=byId(id);if(!p||!p.s)return;cart[id]=(cart[id]||0)+qty;drawCart()}
function setLoginMode(mode){
 document.querySelectorAll('[data-login-mode]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.loginMode===mode)));
 $('#login-title').textContent=mode==='signup'?'Create your account':'Welcome back!';
 $('#login-subtitle').textContent=mode==='signup'?'Sign up to start shopping':'Sign in to continue shopping';
 $('#login-submit').textContent=mode==='signup'?'Create Account':'Login →';$('#login-status').textContent='';
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;
 if(t.dataset.add){addToCart(t.dataset.add);return}
 if(t.dataset.buy){addToCart(t.dataset.buy);location.href='cart.html';return}
 if(t.dataset.detailQty){const q=$('#detail-qty');q.textContent=Math.max(1,Number(q.textContent)+Number(t.dataset.detailQty));return}
 if(t.dataset.detailAdd||t.dataset.detailBuy){const id=t.dataset.detailAdd||t.dataset.detailBuy;const qty=Math.max(1,Number($('#detail-qty').textContent)||1);addToCart(id,qty);$('#detail-status').textContent='Added to your cart.';if(t.dataset.detailBuy)location.href='cart.html';return}
 if(t.dataset.quantity){const [id,delta]=t.dataset.quantity.split(':');cart[id]=(cart[id]||0)+Number(delta);if(cart[id]<=0)delete cart[id];drawCart();return}
 if(t.dataset.remove){delete cart[t.dataset.remove];drawCart();return}
 if(t.hasAttribute('data-open-cart')){$('#cart-dialog').showModal();return}
 if(t.hasAttribute('data-open-login')){$('#login-dialog').showModal();return}
 if(t.hasAttribute('data-close-dialog')){t.closest('dialog').close();return}
 if(t.dataset.loginMode){setLoginMode(t.dataset.loginMode);return}
 if(t.id==='mobile-menu'){const open=$('#main-nav').classList.toggle('open');t.setAttribute('aria-expanded',String(open));return}
 if(t.id==='checkout-button'){const msg=$('#checkout-message');if(msg)msg.textContent='Your cart is ready. Online checkout is not connected yet; no order has been submitted.';return}
 if(t.id==='forgot-password'||t.hasAttribute('data-social')){e.preventDefault();$('#login-status').textContent='Account sign-in is not connected yet.';return}
});
$('#site-search').addEventListener('submit',e=>{e.preventDefault();location.href='products.html?q='+encodeURIComponent($('#search-input').value.trim())});
$('#login-form').addEventListener('submit',e=>{e.preventDefault();$('#login-status').textContent='Account sign-in is not connected yet. No account details were saved.'});
if(page==='home')drawHome();
if(page==='products'){setupFilters();drawProducts()}
if(page==='detail'){drawProductDetail()}
drawCart();

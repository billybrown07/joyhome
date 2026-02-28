/**************  Config  **************/
const PHONE = "+233268949780";
const EMAIL = "Lampteywilliam48@gmail.com";
const PER_PAGE = 8;
const SLIDE_MS = 4200; // hero autoplay

/**************  State  **************/
let products = [...(window.JH_PRODUCTS || [])];
let currentProducts = [];
let currentCategory = "All";
let currentQuery = "";
let cursor = 0;
let cart = {};
let currentProduct = null;

/**************  Elements  **************/
const productList = document.getElementById("productList");
const loadMoreBtn = document.getElementById("loadMore");
const searchInput = document.getElementById("searchInput");
const searchSuggest = document.getElementById("searchSuggest");
const catRow = document.getElementById("catRow");
const cartBtn = document.getElementById("cartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const closeCartBtn = document.getElementById("closeCart");
const summaryItems = document.getElementById("summaryItems");
const summaryTotal = document.getElementById("summaryTotal");
const cartCountEl = document.getElementById("cartCount");

const productModal = document.getElementById("productModal");
const closeProductModalBtn = document.getElementById("closeProductModal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalType = document.getElementById("modalType");
const modalDesc = document.getElementById("modalDesc");
const modalPrice = document.getElementById("modalPrice");
const modalAddBtn = document.getElementById("modalAddBtn");
const similarProductsContainer = document.getElementById("similarProducts");

const customerModal = document.getElementById("customerModal");
const cancelCustomerBtn = document.getElementById("cancelCustomer");
const customerForm = document.getElementById("customerForm");

// Hero slider
const heroTrack = document.getElementById("heroTrack");
const heroPrev = document.getElementById("heroPrev");
const heroNext = document.getElementById("heroNext");
const heroDots = document.getElementById("heroDots");
let heroIndex = 1; // start after prepended clone
let heroTimer = null;
let heroSlides = []; // with clones
let heroCount = 0;

/**************  Helpers  **************/
function shuffle(arr){
  for(let i = arr.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function formatMoney(n){ return `GHS ${Number(n).toFixed(2)}`; }
function lockBody(lock){
  document.body.classList.toggle("body-lock", !!lock);
}

/* Drawer open/close */
function openDrawer(){
  cartDrawer.setAttribute("data-open", "true");
  lockBody(true);
}
function closeDrawer(){
  cartDrawer.removeAttribute("data-open");
  lockBody(false);
}

/* Modal open/close using data-open attribute (unified) */
function openModal(m){
  m.setAttribute("data-open", "true");
  lockBody(true);
}
function closeModal(m){
  m.removeAttribute("data-open");
  lockBody(false);
}

/**************  Cards & Grid  **************/
function createCard(p){
  const div = document.createElement("div");
  div.className = "card";
  div.innerHTML = `
    <img class="card__img" src="images/${p.img}" alt="${p.title}" loading="lazy">
    <div class="card__body">
      <div class="card__meta">${p.type === 'digital' ? 'Digital' : 'Physical'}</div>
      <div class="card__title">${p.title}</div>
      <div class="card__desc">${p.desc}</div>
      <div class="card__row">
        <div class="card__price">${formatMoney(p.price)}</div>
        <button class="btn-mini">Add</button>
      </div>
    </div>
  `;
  // Tiny iOS-ish "mini" button style without global class
  div.querySelector(".btn-mini").style.cssText = "border:1px solid #e6e7eb;background:#fff;color:#000;padding:8px 10px;border-radius:10px;font-weight:600";
  div.addEventListener("click",(e)=>{
    if(e.target.classList.contains("btn-mini")) return;
    openProductModal(p.id);
  });
  div.querySelector(".btn-mini").addEventListener("click",(e)=>{
    e.stopPropagation();
    addToCart(p.id);
    openDrawer();
  });
  return div;
}

function renderBatch(){
  const end = Math.min(cursor + PER_PAGE, currentProducts.length);
  for(let i = cursor; i < end; i++){
    productList.appendChild(createCard(currentProducts[i]));
  }
  cursor = end;
  if(cursor >= currentProducts.length){
    loadMoreBtn.classList.add("hidden");
  } else {
    loadMoreBtn.classList.remove("hidden");
  }
}

/**************  Filters & Search  **************/
function applyFilters(){
  const q = currentQuery.trim().toLowerCase();
  currentProducts = products.filter(p =>
    (currentCategory === "All" || p.category === currentCategory) &&
    (!q || p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || (p.category && p.category.toLowerCase().includes(q)))
  );
  productList.innerHTML = "";
  cursor = 0;
  renderBatch();
}

function setCategory(cat){
  currentCategory = cat;
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("chip--active", c.dataset.cat === cat));
  applyFilters();
}

let searchDebounce = null;
searchInput.addEventListener("input", (e)=>{
  currentQuery = e.target.value;
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(()=>{
    const q = currentQuery.trim().toLowerCase();
    if(!q){ searchSuggest.classList.add("hidden"); searchSuggest.innerHTML=""; applyFilters(); return; }
    const matches = products.filter(p =>
      p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || (p.category||"").toLowerCase().includes(q)
    ).slice(0,6);
    if(matches.length === 0){
      searchSuggest.classList.add("hidden"); searchSuggest.innerHTML=""; applyFilters(); return;
    }
    searchSuggest.innerHTML = matches.map(m => `<div class="suggest-item" data-id="${m.id}">${m.title}</div>`).join("");
    searchSuggest.classList.remove("hidden");
    applyFilters();
  }, 120);
});

searchSuggest.addEventListener("click",(e)=>{
  const item = e.target.closest(".suggest-item"); if(!item) return;
  const p = products.find(x=>x.id === Number(item.dataset.id));
  if(p){ searchInput.value = p.title; currentQuery = p.title; applyFilters(); searchSuggest.classList.add("hidden"); }
});

catRow.addEventListener("click",(e)=>{
  const chip = e.target.closest(".chip"); if(!chip) return;
  setCategory(chip.dataset.cat);
});

loadMoreBtn.addEventListener("click", renderBatch);

/**************  Modal: Product Detail  **************/
function openProductModal(productId){
  const product = products.find(p => p.id === productId);
  if(!product) return;

  currentProduct = product;

  // Populate modal
  modalImage.src = "images/" + product.img;
  modalTitle.textContent = product.title;
  modalType.textContent = product.type === 'digital' ? 'Digital Product' : 'Physical Product';
  modalDesc.textContent = product.desc;
  modalPrice.textContent = formatMoney(product.price);

  // Similar products by category
  similarProductsContainer.innerHTML = "";
  const sims = products.filter(p => (p.category === currentProduct.category) && p.id !== currentProduct.id).slice(0,4);
  if(sims.length === 0){
    similarProductsContainer.innerHTML = `<div class="suggest-item" style="border-radius:10px">No similar products</div>`;
  } else {
    sims.forEach(p=>{
      const c = document.createElement("div");
      c.className = "card";
      c.innerHTML = `
        <img class="card__img" src="images/${p.img}" alt="${p.title}" />
        <div class="card__body">
          <div class="card__title">${p.title}</div>
          <div class="card__row">
            <div class="card__price">${formatMoney(p.price)}</div>
            <button class="btn-mini" data-id="${p.id}">Add</button>
          </div>
        </div>
      `;
      c.querySelector(".btn-mini").style.cssText = "border:1px solid #e6e7eb;background:#fff;color:#000;padding:8px 10px;border-radius:10px;font-weight:600";
      c.addEventListener("click", (e)=>{
        if(e.target.classList.contains("btn-mini")) return;
        openProductModal(p.id);
      });
      c.querySelector(".btn-mini").addEventListener("click", (e)=>{
        e.stopPropagation(); addToCart(p.id);
      });
      similarProductsContainer.appendChild(c);
    });
  }

  openModal(productModal);
}

// Close modal listeners
closeProductModalBtn.addEventListener("click", ()=> closeModal(productModal));
productModal.addEventListener("click",(e)=>{ if(e.target === productModal) closeModal(productModal); });

// modal add button
modalAddBtn.addEventListener("click", ()=>{
  if(!currentProduct) return;
  addToCart(currentProduct.id);
  // keep modal open on add (per your earlier behavior)
});

/**************  Cart  **************/
function updateCartCount(){
  const count = Object.values(cart).reduce((s,v)=>s+v,0);
  cartCountEl.textContent = count;
}
function addToCart(id){
  cart[id] = (cart[id] || 0) + 1;
  updateCartCount();
  updateSummary();
}
function removeFromCart(id){
  delete cart[id];
  updateCartCount();
  updateSummary();
}
function updateSummary(){
  summaryItems.innerHTML = "";
  let subtotal = 0;
  Object.keys(cart).forEach(idStr=>{
    const id = Number(idStr);
    const p = products.find(x=>x.id===id);
    const qty = cart[id];
    const line = p.price * qty; subtotal += line;

    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="images/${p.img}" alt="${p.title}">
      <div style="flex:1">
        <div style="font-weight:600; font-size:14px">${p.title}</div>
        <div style="color:#6b7280; font-size:12px">${formatMoney(p.price)} each</div>
      </div>
      <div class="qty">
        <button data-act="dec" data-id="${id}">−</button>
        <div>${qty}</div>
        <button data-act="inc" data-id="${id}">+</button>
      </div>
      <div style="font-weight:700; min-width:76px; text-align:right">${formatMoney(line)}</div>
      <button class="icon-btn" aria-label="Remove" data-act="rm" data-id="${id}">🗑️</button>
    `;
    summaryItems.appendChild(row);
  });

  summaryItems.querySelectorAll("button[data-act]").forEach(btn=>{
    const id = Number(btn.dataset.id);
    const act = btn.dataset.act;
    btn.addEventListener("click", ()=>{
      if(act === "inc"){ cart[id] = (cart[id]||1)+1; }
      if(act === "dec"){ cart[id] = (cart[id]||1)-1; if(cart[id] <= 0) delete cart[id]; }
      if(act === "rm"){ removeFromCart(id); }
      updateCartCount(); updateSummary();
    });
  });

  summaryTotal.textContent = formatMoney(subtotal);
}

/* Drawer open/close bindings */
cartBtn.addEventListener("click", openDrawer);
closeCartBtn.addEventListener("click", closeDrawer);
cartDrawer.addEventListener("click",(e)=>{ if(e.target === cartDrawer) closeDrawer(); });

/**************  Checkout (WhatsApp + Email) **************/
document.getElementById("checkoutBtn").addEventListener("click", ()=>{
  if(Object.keys(cart).length === 0){ alert("Cart is empty"); return; }
  openModal(customerModal);
});
cancelCustomerBtn.addEventListener("click", ()=> closeModal(customerModal));
customerModal.addEventListener("click",(e)=>{ if(e.target === customerModal) closeModal(customerModal); });

customerForm.addEventListener("submit",(e)=>{
  e.preventDefault();
  const fd = new FormData(customerForm);
  const details = {
    name: fd.get("name"),
    phone: fd.get("phone"),
    email: fd.get("email"),
    address: fd.get("address"),
    payment: fd.get("payment")
  };
  sendOrder(details);
});

function sendOrder(details){
  let msg = `JOY HOME ORDER%0AName: ${encodeURIComponent(details.name)}%0APhone: ${encodeURIComponent(details.phone)}%0AEmail: ${encodeURIComponent(details.email)}%0AAddress: ${encodeURIComponent(details.address)}%0APayment: ${encodeURIComponent(details.payment)}%0A%0AProducts:%0A`;
  let bodyForMail = `JOY HOME ORDER\nName: ${details.name}\nPhone: ${details.phone}\nEmail: ${details.email}\nAddress: ${details.address}\nPayment: ${details.payment}\n\nProducts:\n`;
  let subtotal = 0;
  for(const idStr in cart){
    const id = Number(idStr);
    const p = products.find(x=>x.id===id);
    const qty = cart[id];
    const line = p.price * qty; subtotal += line;
    msg += `- ${encodeURIComponent(p.title)} (Qty: ${qty}) - ${formatMoney(line)}%0A`;
    bodyForMail += `- ${p.title} (Qty: ${qty}) - ${formatMoney(line)}\n`;
  }
  msg += `%0ATotal: ${formatMoney(subtotal)}`;
  bodyForMail += `\nTotal: ${formatMoney(subtotal)}\n\n--\nSent via Joy Home`;

  const waUrl = `https://wa.me/${PHONE.replace('+','')}?text=${msg}`;
  window.open(waUrl, "_blank");

  const mailUrl = `mailto:${EMAIL}?subject=${encodeURIComponent('Joy Home Order from ' + details.name)}&body=${encodeURIComponent(bodyForMail)}`;
  window.open(mailUrl, "_blank");

  closeModal(customerModal);
  closeDrawer();
  cart = {}; updateCartCount(); updateSummary();
  alert("Order draft opened in WhatsApp and Email. Review and send both messages to submit your order.");
}

/**************  Hero Slider (Loop + Autoplay) **************/
function buildHero(){
  // pick featured: prefer items tagged New, fallback to first 5
  const featureSrc = products.filter(p => p.tag === "New" || p.category === "New");
  const featured = (featureSrc.length ? featureSrc : products.slice(0,5)).slice(0,5);

  // Build slides with clones for infinite
  heroTrack.innerHTML = "";
  const slides = [];
  featured.forEach(p=>{
    const s = document.createElement("div");
    s.className = "hero__slide";
    s.innerHTML = `
      <img class="hero__img" src="images/${p.img}" alt="${p.title}">
      <div class="hero__caption">
        <div class="hero__name">${p.title}</div>
        <div class="hero__price">${formatMoney(p.price)}</div>
      </div>
    `;
    s.addEventListener("click", ()=> openProductModal(p.id));
    slides.push(s);
  });

  if(slides.length === 0) return;

  // clones
  const firstClone = slides[0].cloneNode(true);
  const lastClone  = slides[slides.length-1].cloneNode(true);

  heroTrack.appendChild(lastClone);
  slides.forEach(s => heroTrack.appendChild(s));
  heroTrack.appendChild(firstClone);

  heroSlides = heroTrack.children;
  heroCount = slides.length;

  // set initial position
  setHeroTransition(false);
  setHeroTranslate(-100); // index = 1
  heroIndex = 1;

  buildDots(heroCount);
  startAutoplay();

  heroPrev.addEventListener("click", ()=> moveHero(-1));
  heroNext.addEventListener("click", ()=> moveHero(1));

  // touch swipe
  let startX=0, deltaX=0, dragging=false;
  heroTrack.addEventListener("touchstart", (e)=>{ dragging=true; startX=e.touches[0].clientX; clearInterval(heroTimer); setHeroTransition(false); });
  heroTrack.addEventListener("touchmove", (e)=>{ if(!dragging) return; deltaX = e.touches[0].clientX - startX; setHeroTranslate((-heroIndex*100) + (deltaX/window.innerWidth*100)); });
  heroTrack.addEventListener("touchend", ()=>{
    dragging=false;
    setHeroTransition(true);
    if(Math.abs(deltaX) > 50){ moveHero(deltaX<0 ? 1 : -1); } else { setHeroTranslate(-heroIndex*100); }
    startAutoplay();
    deltaX=0;
  });
}
function setHeroTransition(on){ heroTrack.style.transition = on ? "transform .45s ease" : "none"; }
function setHeroTranslate(percent){ heroTrack.style.transform = `translateX(${percent}%)`; }
function updateDots(){
  [...heroDots.children].forEach((d,i)=> d.classList.toggle("hero__dot--active", i===((heroIndex-1+heroCount)%heroCount)));
}
function buildDots(n){
  heroDots.innerHTML = "";
  for(let i=0;i<n;i++){
    const d = document.createElement("div");
    d.className = "hero__dot" + (i===0?" hero__dot--active":"");
    d.addEventListener("click", ()=>{
      heroIndex = i+1;
      setHeroTransition(true);
      setHeroTranslate(-heroIndex*100);
      updateDots();
      restartAutoplay();
    });
    heroDots.appendChild(d);
  }
}
function moveHero(step){
  heroIndex += step;
  setHeroTransition(true);
  setHeroTranslate(-heroIndex*100);
  updateDots();

  heroTrack.addEventListener("transitionend", handleHeroLoopFix, { once:true });
}
function handleHeroLoopFix(){
  // loop correction
  if(heroIndex === heroSlides.length - 1){
    heroIndex = 1; setHeroTransition(false); setHeroTranslate(-100);
  }
  if(heroIndex === 0){
    heroIndex = heroSlides.length - 2; setHeroTransition(false); setHeroTranslate(-heroIndex*100);
  }
  updateDots();
}
function startAutoplay(){
  heroTimer = setInterval(()=> moveHero(1), SLIDE_MS);
}
function restartAutoplay(){ clearInterval(heroTimer); startAutoplay(); }

/**************  Live Sale Popup **************/
const salePopup = document.getElementById('salePopup');
const saleThumb = document.getElementById('saleThumb');
const saleName = document.getElementById('saleName');
const saleMsg = document.getElementById('saleMsg');

const SALE_NAMES = ["Kofi","William","demdead","Esi","Kojo","Nana","Adjoa",
  "Michael","Amina","Samuel", "KasoaBoy", "Fred11", "Billy", "TownBoy", "Jackie", "Derrick", "Faceoff" ,
  "Reuben"
];
let saleTimerId = null;

function showSaleOnce(){
  // Skip if modal or drawer open
  if(document.body.classList.contains('body-lock')) return;

  const product = products[Math.floor(Math.random() * products.length)];
  const name = SALE_NAMES[Math.floor(Math.random() * SALE_NAMES.length)];
  if(!product) return;

  saleThumb.src = "images/" + product.img;
  saleName.textContent = name;
  saleMsg.textContent = `just bought ${product.title}`;

  salePopup.classList.add('show');

  // hide after 4.2s
  setTimeout(()=> salePopup.classList.remove('show'), 6000);
}

function scheduleNextSale(){
  const min = 14000;
  const max = 32000;
  const next = Math.floor(Math.random() * (max - min + 1)) + min;
  saleTimerId = setTimeout(()=>{
    showSaleOnce();
    scheduleNextSale();
  }, next);
}
function startSales(){ scheduleNextSale(); }
function stopSales(){ if(saleTimerId) clearTimeout(saleTimerId); saleTimerId = null; }

// stop showing while drawer/modal open
const observer = new MutationObserver(()=>{ 
  // if body locked, remove show and pause sales temporarily
  if(document.body.classList.contains('body-lock')){
    salePopup.classList.remove('show');
  }
});
observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });


/**************  Init **************/
(function init(){
  // shuffle on every load for authenticity
  shuffle(products);

  // initial product render
  applyFilters();

  // build hero slider after shuffle
  buildHero();

  // start live sale popup loop
  startSales();
})();


const SUPABASE_URL = "https://xkmrtubtcvmjqitxcdsp.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_xCeQTESabYfT0qxKGkVfbQ_Cao6d97k";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// TEST SUPABASE CONNECTION

async function testSupabaseConnection() {
    const { data, error } = await db
        .from("categories")
        .select("name");

    if (error) {
        console.error("Supabase connection failed:", error.message);
    } else {
        console.log("Supabase connected successfully!");
        console.log("Trackom categories:", data);
    }
}

testSupabaseConnection();

const products=[
{id:1,name:'Golden Hour Necklace',category:'Necklaces',price:1850,tag:'Bestseller',image:'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85'},
{id:2,name:'Everyday Hoops',category:'Earrings',price:1200,tag:'Everyday',image:'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85'},
{id:3,name:'Sculpted Gold Bracelet',category:'Bracelets',price:1650,tag:'New',image:'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85'},
{id:4,name:'Classic Stack Ring',category:'Rings',price:950,tag:'',image:'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85'},
{id:5,name:'The Layering Set',category:'Sets',price:2800,tag:'Gift idea',image:'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=85'},
{id:6,name:'Pearl Drop Earrings',category:'Earrings',price:1450,tag:'',image:'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=800&q=85'},
{id:7,name:'Delicate Chain',category:'Necklaces',price:1350,tag:'',image:'https://images.unsplash.com/photo-1611652022419-a9419f0a9f4e?auto=format&fit=crop&w=800&q=85'},
{id:8,name:'Modern Signet Ring',category:'Rings',price:1100,tag:'New',image:'https://images.unsplash.com/photo-1603561596112-0a132b757442?auto=format&fit=crop&w=800&q=85'}
];

let activeFilter='All',cart=[];
const money=n=>'KSh '+n.toLocaleString('en-KE');

function renderProducts(){
const q=document.getElementById('search').value.trim().toLowerCase();
const shown=products.filter(p=>(activeFilter==='All'||p.category===activeFilter)&&(p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)));
document.getElementById('products').innerHTML=shown.length?shown.map(p=>`<article class="product"><div class="product-photo"><img src="${p.image}" alt="${p.name}" loading="lazy">${p.tag?`<span class="tag">${p.tag}</span>`:''}<button class="quick-add" onclick="addToCart(${p.id})">Add to bag +</button></div><div class="product-info"><h3>${p.name}</h3><p>${p.category}</p><p class="price">${money(p.price)}</p></div></article>`).join(''):'<div class="empty">No pieces found. Try another search or category.</div>';
}

function addToCart(id){
const item=cart.find(x=>x.id===id);
if(item)item.qty++;
else cart.push({id,qty:1});
renderCart();
showToast('Added to your bag');
}

function renderCart(){
const count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+x.qty*products.find(p=>p.id===x.id).price,0);
document.getElementById('cartCount').textContent=count;
document.getElementById('cartTotal').textContent=money(total);
document.getElementById('cartItems').innerHTML=cart.length?cart.map(x=>{const p=products.find(y=>y.id===x.id);return `<div class="cart-row"><img src="${p.image}" alt=""><div><strong>${p.name}</strong><small>${money(p.price)} × ${x.qty}</small></div><button class="remove" onclick="removeItem(${p.id})">Remove</button></div>`}).join(''):'<p style="color:var(--muted);font-size:13px">Your bag is empty. Find something you love.</p>';
}

function removeItem(id){
cart=cart.filter(x=>x.id!==id);
renderCart();
}

function toggleCart(open){
document.getElementById('overlay').classList.toggle('open',open);
document.getElementById('cartPanel').classList.toggle('open',open);
}

let toastTimer;
function showToast(msg){
const t=document.getElementById('toast');
t.textContent=msg;
t.classList.add('show');
clearTimeout(toastTimer);
toastTimer=setTimeout(()=>t.classList.remove('show'),2200);
}

document.getElementById('filters').addEventListener('click',e=>{
const b=e.target.closest('[data-filter]');
if(!b)return;
activeFilter=b.dataset.filter;
document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));
renderProducts();
});

document.querySelectorAll('[data-category-link]').forEach(a=>a.addEventListener('click',()=>{
activeFilter=a.dataset.categoryLink;
document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x.dataset.filter===activeFilter));
renderProducts();
}));

document.getElementById('search').addEventListener('input',renderProducts);

document.getElementById('openCart').onclick=()=>toggleCart(true);
document.getElementById('closeCart').onclick=()=>toggleCart(false);
document.getElementById('overlay').onclick=()=>toggleCart(false);

document.getElementById('checkout').onclick=()=>showToast(cart.length?'Next we will connect WhatsApp or M-Pesa checkout.':'Your bag is empty.');

document.getElementById('newsletterForm').addEventListener('submit',e=>{
e.preventDefault();
showToast('Thanks for your interest! Newsletter signup will be connected soon.');
e.target.reset();
});

document.getElementById('menuToggle').onclick=()=>document.getElementById('navLinks').classList.toggle('open');
document.querySelectorAll('.navlinks a').forEach(a=>a.addEventListener('click',()=>document.getElementById('navLinks').classList.remove('open')));

document.getElementById('year').textContent=new Date().getFullYear();
renderProducts();
renderCart();



const SUPABASE_URL = "https://xkmrtubtcvmjqitxcdsp.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_xCeQTESabYfT0qxKGkVfbQ_Cao6d97k";

// Trackom Jewelry WhatsApp checkout number
const WHATSAPP_NUMBER = "254707410350";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// Temporary image fallbacks, until we upload images to Supabase Storage.
const fallbackImages = {
    TRK001: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85",
    TRK002: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
    TRK003: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85",
    TRK004: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85",
    TRK005: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=85",
    TRK006: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=800&q=85",
    TRK007: "https://images.unsplash.com/photo-1611652022419-a9419f0a9f4e?auto=format&fit=crop&w=800&q=85",
    TRK008: "https://images.unsplash.com/photo-1603561596112-0a132b757442?auto=format&fit=crop&w=800&q=85"
};

const productTags = {
    TRK001: "Bestseller",
    TRK002: "Everyday",
    TRK003: "New",
    TRK005: "Gift idea",
    TRK008: "New"
};

let products = [];
let activeFilter = "All";
let cart = [];

const money = n => "KSh " + Number(n).toLocaleString("en-KE");

// FETCH PRODUCTS FROM SUPABASE

async function loadProducts() {
    const container = document.getElementById("products");

    container.innerHTML = '<div class="empty">Loading our collection...</div>';

    const { data, error } = await db
        .from("products")
        .select(`
            id,
            sku,
            name,
            description,
            price_kes,
            image_url,
            categories(name)
        `)
        .eq("is_active", true)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Product loading failed:", error.message);
        container.innerHTML =
            '<div class="empty">Unable to load products. Please try again later.</div>';
        return;
    }

    products = data.map(p => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        category: p.categories?.name || "Accessories",
        price: Number(p.price_kes),
        tag: productTags[p.sku] || "",
        image: p.image_url || fallbackImages[p.sku] || ""
    }));

    renderProducts();
    renderCart();

    console.log("Products loaded from Supabase:", products);
}

// DISPLAY PRODUCTS

function renderProducts() {
    const q = document.getElementById("search").value.trim().toLowerCase();

    const shown = products.filter(p =>
        (activeFilter === "All" || p.category === activeFilter) &&
        (p.name.toLowerCase().includes(q) ||
         p.category.toLowerCase().includes(q))
    );

    document.getElementById("products").innerHTML = shown.length
        ? shown.map(p => `
            <article class="product">
                <div class="product-photo">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                    ${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
                    <button class="quick-add" onclick="addToCart('${p.id}')">
                        Add to bag +
                    </button>
                </div>
                <div class="product-info">
                    <h3>${p.name}</h3>
                    <p>${p.category}</p>
                    <p class="price">${money(p.price)}</p>
                </div>
            </article>
        `).join("")
        : '<div class="empty">No pieces found. Try another search or category.</div>';
}

// CART TOTALS AND PROMOTIONS

function getCartSummary() {
    let subtotal = 0;
    let ringQuantity = 0;

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        subtotal += product.price * item.qty;

        if (product.category.toLowerCase() === "rings") {
            ringQuantity += item.qty;
        }
    });

    // Every 3 rings cost KSh 1,000 instead of KSh 1,200.
    const ringDiscount = Math.floor(ringQuantity / 3) * 200;

    const total = subtotal - ringDiscount;

    return {
        subtotal,
        ringQuantity,
        ringDiscount,
        total
    };
}

// SHOPPING CART

function addToCart(id) {
    const item = cart.find(x => x.id === id);

    if (item) {
        item.qty++;
    } else {
        cart.push({ id, qty: 1 });
    }

    renderCart();
    showToast("Added to your bag");
}

function renderCart() {
    const count = cart.reduce((s, x) => s + x.qty, 0);
    const summary = getCartSummary();

    document.getElementById("cartCount").textContent = count;
    document.getElementById("cartTotal").textContent = money(summary.total);

    document.getElementById("cartItems").innerHTML = cart.length
        ? cart.map(x => {
            const p = products.find(y => y.id === x.id);

            if (!p) return "";

            return `
                <div class="cart-row">
                    <img src="${p.image}" alt="${p.name}">
                    <div>
                        <strong>${p.name}</strong>
                        <small>${money(p.price)} × ${x.qty}</small>
                    </div>
                    <button class="remove" onclick="removeItem('${p.id}')">
                        Remove
                    </button>
                </div>
            `;
        }).join("") +
        (summary.ringDiscount > 0
            ? `<p style="font-size:13px;color:green;padding:8px 0;">
                Three-ring promotion applied: You save ${money(summary.ringDiscount)}.
               </p>`
            : "")
        : '<p style="color:var(--muted);font-size:13px">Your bag is empty. Find something you love.</p>';
}

function removeItem(id) {
    cart = cart.filter(x => x.id !== id);
    renderCart();
}

// CART PANEL

function toggleCart(open) {
    document.getElementById("overlay").classList.toggle("open", open);
    document.getElementById("cartPanel").classList.toggle("open", open);
}

// NOTIFICATIONS

let toastTimer;

function showToast(msg) {
    const t = document.getElementById("toast");

    t.textContent = msg;
    t.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(
        () => t.classList.remove("show"),
        2200
    );
}

// WHATSAPP CHECKOUT

function checkoutWithWhatsApp() {
    if (cart.length === 0) {
        showToast("Your bag is empty.");
        return;
    }

    const summary = getCartSummary();

    let message = "Hello Trackom Jewelry! I would like to place an order.\n\n";
    message += "*MY ORDER*\n";

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        message += `\n${product.name}`;
        message += `\nQuantity: ${item.qty}`;
        message += `\nUnit price: ${money(product.price)}`;
        message += `\nLine total: ${money(product.price * item.qty)}\n`;
    });

    message += "\n--------------------------\n";
    message += `Subtotal: ${money(summary.subtotal)}\n`;

    if (summary.ringDiscount > 0) {
        message += `Three-ring promotion discount: -${money(summary.ringDiscount)}\n`;
    }

    message += `*TOTAL: ${money(summary.total)}*\n`;
    message += "\nPlease confirm product availability and advise me on delivery or collection arrangements.";

    const whatsappURL =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
}

// CATEGORY FILTERS

document.getElementById("filters").addEventListener("click", e => {
    const b = e.target.closest("[data-filter]");

    if (!b) return;

    activeFilter = b.dataset.filter;

    document.querySelectorAll(".filter").forEach(x =>
        x.classList.toggle("active", x === b)
    );

    renderProducts();
});

document.querySelectorAll("[data-category-link]").forEach(a => {
    a.addEventListener("click", () => {
        activeFilter = a.dataset.categoryLink;

        document.querySelectorAll(".filter").forEach(x =>
            x.classList.toggle(
                "active",
                x.dataset.filter === activeFilter
            )
        );

        renderProducts();
    });
});

// SEARCH

document.getElementById("search").addEventListener("input", renderProducts);

// CART BUTTONS

document.getElementById("openCart").onclick = () => toggleCart(true);
document.getElementById("closeCart").onclick = () => toggleCart(false);
document.getElementById("overlay").onclick = () => toggleCart(false);

// WHATSAPP CHECKOUT BUTTON

document.getElementById("checkout").onclick = checkoutWithWhatsApp;

// NEWSLETTER PLACEHOLDER

document.getElementById("newsletterForm").addEventListener("submit", e => {
    e.preventDefault();

    showToast("Thanks for your interest! Newsletter signup will be connected soon.");

    e.target.reset();
});

// MOBILE MENU

document.getElementById("menuToggle").onclick = () =>
    document.getElementById("navLinks").classList.toggle("open");

document.querySelectorAll(".navlinks a").forEach(a =>
    a.addEventListener("click", () =>
        document.getElementById("navLinks").classList.remove("open")
    )
);

// FOOTER YEAR

document.getElementById("year").textContent = new Date().getFullYear();

// START WEBSITE

loadProducts();

/* ==========================================================================
   SKECHERS E-COMMERCE — ASOSIY JAVASCRIPT (main.js)
   ========================================================================== */

'use strict';

const PRODUCTS = [
    {
        id: 1,
        name: "Skechers Uno - Stand on Air",
        category: "ayollar",
        badge: "Bestseller",
        price: 950000,
        sizes: [36, 37, 38, 39, 40],
        img: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 2,
        name: "Skechers GO Walk 7",
        category: "erkaklar",
        badge: "Yangi",
        price: 1180000,
        sizes: [40, 41, 42, 43, 44],
        img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 3,
        name: "Skechers D'Lites Classic",
        category: "ayollar",
        badge: "Klassika",
        price: 1050000,
        sizes: [36, 37, 38, 39],
        img: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 4,
        name: "Skechers Max Cushioning",
        category: "sport",
        badge: "Sport",
        price: 1350000,
        sizes: [40, 41, 42, 43, 44],
        img: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 5,
        name: "Skechers Glide-Step Pro",
        category: "sport",
        badge: "Trend",
        price: 1120000,
        sizes: [39, 40, 41, 42, 43],
        img: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 6,
        name: "Skechers Arch Fit 2.0",
        category: "erkaklar",
        badge: "Ortopedik",
        price: 1290000,
        sizes: [40, 41, 42, 43, 44],
        img: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 7,
        name: "Skechers Summits Lite",
        category: "ayollar",
        badge: "Yengil",
        price: 820000,
        sizes: [36, 37, 38, 39, 40],
        img: "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 8,
        name: "Skechers Solar Fuse",
        category: "erkaklar",
        badge: "Kundalik",
        price: 890000,
        sizes: [40, 41, 42, 43],
        img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=80"
    }
];

const CART_KEY = 'skechers_cart';

let activeCategory = 'all';
let searchQuery = '';
let sortMode = 'default';
let selectedSizes = {};
let cart = [];

try {
    cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (!Array.isArray(cart)) cart = [];
} catch {
    cart = [];
}

const formatPrice = (n) => n.toLocaleString('ru-RU').replace(/,/g, ' ') + " so'm";

function saveCart() {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
        // Storage mavjud bo'lmasa xato bermaslik uchun
    }
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ==================== MAHSULOTLARNI CHIQARISH ==================== */
function renderProducts() {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;

    let list = PRODUCTS.filter((p) => {
        const matchCat = activeCategory === 'all' || p.category === activeCategory;
        const matchQ = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCat && matchQ;
    });

    if (sortMode === 'asc') list.sort((a, b) => a.price - b.price);
    if (sortMode === 'desc') list.sort((a, b) => b.price - a.price);

    if (!list.length) {
        productsGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#64748b;padding:40px;">Model topilmadi.</p>`;
        return;
    }

    productsGrid.innerHTML = list
        .map((p) => {
            const curSize = selectedSizes[p.id] || p.sizes[0];
            return `
                <article class="card">
                    <div class="card-media">
                        <img src="${p.img}" alt="${p.name}" loading="lazy">
                        <span class="badge">${p.badge}</span>
                    </div>
                    <div class="card-body">
                        <div class="card-cat">${p.category}</div>
                        <h3 class="card-title">${p.name}</h3>
                        <div class="sizes">
                            ${p.sizes
                                .map(
                                    (s) => `
                                <button type="button" class="size-btn ${s === curSize ? 'active' : ''}"
                                        onclick="pickSize(${p.id}, ${s})">${s}</button>
                            `
                                )
                                .join('')}
                        </div>
                        <div class="card-footer">
                            <span class="price">${formatPrice(p.price)}</span>
                            <button type="button" class="add-btn" onclick="addToCart(${p.id})">
                                <i class="fa-solid fa-plus"></i> Savatga
                            </button>
                        </div>
                    </div>
                </article>
            `;
        })
        .join('');
}

window.pickSize = (id, size) => {
    selectedSizes[id] = size;
    renderProducts();
};

/* ==================== SAVATCHA LOGIKASI ==================== */
window.addToCart = (id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;

    const size = selectedSizes[id] || p.sizes[0];
    const found = cart.find((i) => i.id === id && i.size === size);

    if (found) {
        found.qty += 1;
    } else {
        cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, size, qty: 1 });
    }

    saveCart();
    renderCart();
    showToast(`${p.name} (${size}) savatchaga qo'shildi`);
};

window.changeQty = (idx, delta) => {
    if (!cart[idx]) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
        cart.splice(idx, 1);
    }
    saveCart();
    renderCart();
};

function renderCart() {
    const cartBadge = document.getElementById('cartBadge');
    const cartBody = document.getElementById('cartBody');
    const cartTotal = document.getElementById('cartTotal');

    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    const totalSum = cart.reduce((s, i) => s + i.price * i.qty, 0);

    if (cartBadge) cartBadge.textContent = totalQty;
    if (cartTotal) cartTotal.textContent = formatPrice(totalSum);
    if (!cartBody) return;

    if (!cart.length) {
        cartBody.innerHTML = `<p style="text-align:center;color:#64748b;margin-top:40px;">Savatchangiz bo'sh</p>`;
        return;
    }

    cartBody.innerHTML = cart
        .map(
            (item, idx) => `
        <div class="cart-item">
            <img src="${item.img}" alt="${item.name}">
            <div>
                <h4>${item.name}</h4>
                <p>O'lcham: ${item.size} • ${formatPrice(item.price)}</p>
                <div class="qty-row">
                    <div class="qty-ctrl">
                        <button type="button" onclick="changeQty(${idx}, -1)">−</button>
                        <span>${item.qty}</span>
                        <button type="button" onclick="changeQty(${idx}, 1)">+</button>
                    </div>
                    <button type="button" onclick="changeQty(${idx}, -999)" style="color:#ef4444;" aria-label="O'chirish">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            </div>
        </div>
    `
        )
        .join('');
}

/* ==================== HODISALAR (EVENTS) ==================== */
document.addEventListener('DOMContentLoaded', () => {
    const filterTabs = document.getElementById('filterTabs');
    if (filterTabs) {
        filterTabs.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-btn');
            if (!btn) return;
            document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.dataset.cat;
            renderProducts();
        });
    }

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            renderProducts();
        });
    }

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            sortMode = e.target.value;
            renderProducts();
        });
    }

    const overlay = document.getElementById('overlay');
    const cartDrawer = document.getElementById('cartDrawer');
    const openCartBtn = document.getElementById('openCartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const checkoutBtn = document.getElementById('checkoutBtn');

    const toggleCart = (open) => {
        if (overlay) overlay.classList.toggle('open', open);
        if (cartDrawer) cartDrawer.classList.toggle('open', open);
    };

    if (openCartBtn) openCartBtn.addEventListener('click', () => toggleCart(true));
    if (closeCartBtn) closeCartBtn.addEventListener('click', () => toggleCart(false));
    if (overlay) overlay.addEventListener('click', () => toggleCart(false));

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (!cart.length) {
                showToast("Savatchangiz bo'sh!");
                return;
            }
            showToast("Buyurtmangiz qabul qilindi!");
            cart = [];
            saveCart();
            renderCart();
            toggleCart(false);
        });
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast("Xabaringiz yuborildi! Tez orada bog'lanamiz.");
            contactForm.reset();
        });
    }

    renderProducts();
    renderCart();
});
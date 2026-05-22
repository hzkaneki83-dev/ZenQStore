let cart = JSON.parse(localStorage.getItem('gearzone_cart')) || [];

function saveCart() {
    localStorage.setItem('gearzone_cart', JSON.stringify(cart));
}

function toggleMobileMenu() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    header.classList.toggle('mobile-open');
}

function toggleFilterPanel() {
    const shopPage = document.querySelector('.shop-page');
    if (!shopPage) return;
    shopPage.classList.toggle('filter-open');
}

window.addEventListener('resize', () => {
    if (window.innerWidth > 860) {
        document.querySelector('.site-header')?.classList.remove('mobile-open');
        document.querySelector('.shop-page')?.classList.remove('filter-open');
    }
});

// Tạo thẻ nội dung
function createProductCard(p) {
    const promoBadge = p.isPromo ? `
        <div class="fire-badge">
            <div><i class="fa-solid fa-fire"></i> Lửa đỏ -${Math.round((1 - p.price / p.originalPrice) * 100)}%</div>
            <div class="time time-val"><i class="fa-regular fa-clock"></i> 05:24:12</div>
        </div>
    ` : '';
    const originalPrice = p.isPromo ? `<span style="font-size: 0.8rem; text-decoration: line-through; opacity: 0.6;">${p.originalPrice.toLocaleString('vi-VN')}đ</span>` : '';
    
    return `
        <div class="card" onclick="window.location.href='chitiet.html?id=${p.id}'">
            ${promoBadge}
            <div class="card-img">
                <img src="${p.img}" alt="${p.title}">
            </div>
            <div class="card-content">
                <h3 class="card-title">${p.title}</h3>
                <span class="card-price">${p.price.toLocaleString('vi-VN')}đ</span>
                ${originalPrice}
                <button class="btn btn-primary btn-sm mt-3 w-full" style="padding: 0.5rem; text-transform: uppercase; font-size: 0.75rem;">MUA NGAY</button>
            </div>
        </div>
    `;
}

// Render ở Trang Chủ
function renderHomeProducts() {
    const grid = document.getElementById('home-products-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    const visibleItems = productsDB.slice(0, 8);
    visibleItems.forEach(p => {
        grid.innerHTML += createProductCard(p);
    });
}

function renderHomePromoProducts() {
    const grid = document.getElementById('home-promo-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    const promoItems = productsDB.filter(p => p.isPromo).slice(0, 4);
    promoItems.forEach(p => {
        grid.innerHTML += createProductCard(p);
    });
}

// Render ở Trang Shop (với bộ lọc)
function applyFilters() {
    const grid = document.getElementById('shop-products-grid');
    if (!grid) return;

    grid.innerHTML = '';
    
    const activeCategories = Array.from(document.querySelectorAll('.filter-category:checked')).map(el => el.value);
    const sortVal = document.getElementById('sort-select') ? document.getElementById('sort-select').value : 'default';
    const maxPrice = document.getElementById('price-range') ? parseInt(document.getElementById('price-range').value) : Infinity;

    let result = productsDB;

    // Lọc theo Giá tri
    if (activeCategories.length > 0) {
        result = result.filter(p => activeCategories.includes(p.category));
    } else {
        // Nếu không check box nào, có thể lấy URL param
        const params = new URLSearchParams(window.location.search);
        const catUrl = params.get('cat');
        if (catUrl) {
            result = result.filter(p => p.category === catUrl);
        }
    }

    // Lọc theo Giá
    if (maxPrice !== Infinity) {
        result = result.filter(p => p.price <= maxPrice);
    }

    // Sắp xếp
    if (sortVal === 'price-asc') {
        result.sort((a, b) => a.price - b.price);
    } else if (sortVal === 'price-desc') {
        result.sort((a, b) => b.price - a.price);
    }

    // Hiển thị số lượng kết quả
    const resultCount = document.getElementById('results-count');
    if (resultCount) {
        resultCount.innerText = `Đang hiển thị ${result.length} sản phẩm`;
    }

    // Render
    result.forEach(p => {
        grid.innerHTML += createProductCard(p);
    });
}

function updatePriceValue(val) {
    const display = document.getElementById('price-display');
    if (display) {
        display.innerText = `Dưới ${(parseInt(val) / 1000000).toFixed(1)}Tr`;
    }
}

function resetFilters() {
    document.querySelectorAll('.filter-category').forEach(el => el.checked = false);
    if(document.getElementById('sort-select')) {
        document.getElementById('sort-select').value = 'default';
    }
    if (document.getElementById('price-range')) {
        document.getElementById('price-range').value = 6000000;
        updatePriceValue(6000000);
    }
    // Remove query params
    window.history.pushState({}, document.title, window.location.pathname);
    applyFilters();
}

// Render trang chi tiết sản phẩm
function renderDetailProduct() {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    if (!id) return;

    const product = productsDB.find(p => p.id === id);
    if (!product) return;

    document.getElementById('detail-breadcrumb').innerText = product.title;
    document.getElementById('detail-main-img').src = product.img;
    document.getElementById('detail-title').innerText = product.title;
    document.getElementById('detail-price').innerText = product.price.toLocaleString('vi-VN') + 'đ';
    document.getElementById('detail-original-price').innerText = product.isPromo ? product.originalPrice.toLocaleString('vi-VN') + 'đ' : '';
    document.getElementById('detail-desc').innerText = product.desc;

    const catLabel = { keyboard: 'Bàn phím cơ', mouse: 'Chuột gaming', headset: 'Tai nghe audio' };
    document.getElementById('detail-cat-badge').innerText = catLabel[product.category] || product.category;

    const specsGrid = document.getElementById('detail-specs-grid');
    if (specsGrid) {
        specsGrid.innerHTML = `
            <div><span style="color: rgba(44, 62, 80, 0.5)">Kết nối:</span> ${product.specs.connection === 'wireless' ? 'Không dây' : 'Có dây'}</div>
            <div><span style="color: rgba(44, 62, 80, 0.5)">Công nghệ:</span> ${product.specs.switch}</div>
            <div><span style="color: rgba(44, 62, 80, 0.5)">Kích thước:</span> ${product.specs.size}</div>
        `;
    }

    // Trang thẻ mới
    const longImg = document.getElementById('detail-long-img');
    if (longImg) longImg.src = product.img;

    const tabConn = document.getElementById('detail-tab-conn');
    if (tabConn) tabConn.innerText = product.specs.connection === 'wireless' ? 'Không dây' : 'Có dây';

    const tabSize = document.getElementById('detail-tab-size');
    if (tabSize) tabSize.innerText = product.specs.size;

    const tabSwitch = document.getElementById('detail-tab-switch');
    if (tabSwitch) tabSwitch.innerText = product.specs.switch;
}

function changeQty(amt) {
    const input = document.getElementById('detail-qty');
    if (!input) return;
    let current = parseInt(input.value);
    current += amt;
    if (current < 1) current = 1;
    input.value = current;
}

function switchTab(tabId, btn) {
    // Ẩn tất cả nội dung tab
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    // Gỡ class active khỏi tất cả các nút
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    
    // Hiện tab được chọn
    const target = document.getElementById(`tab-${tabId}`);
    if (target) target.classList.remove('hidden');
    // Thêm class active cho nút được nhấn
    if (btn) btn.classList.add('active');
}

function addDetailToCart() {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const qtyInput = document.getElementById('detail-qty');
    const qty = qtyInput ? parseInt(qtyInput.value) : 1;
    if (id && qty) {
        addToCart(id, qty);
    }
}

// Logic Giỏ hàng và Thanh toán

function injectCartAndModal() {
    const html = `
    <!-- Giỏ hàng trượt ra -->
    <div id="cart-backdrop" class="cart-backdrop" onclick="toggleCart(false)"></div>
    <div id="cart-drawer" class="cart-drawer">
        <div class="cart-header">
            <h3 style="font-weight: 700;">Thanh vào giỏ</h3>
            <button onclick="toggleCart(false)"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div id="cart-items" class="cart-items">
            <!-- Items rendered via JS -->
        </div>
        <div class="cart-footer">
            <div class="flex justify-between items-center mb-4">
                <span style="font-weight: 700; font-size: 1.1rem;">Subtotal</span>
                <span id="cart-total" style="font-weight: bold; font-size: 1.1rem; color: var(--brand-text)">0đ</span>
            </div>
            <div class="flex items-center justify-center gap-4 mb-4" style="font-size: 0.85rem; color: var(--brand-text); font-weight: 600;">
                <div class="flex items-center gap-1"><i class="fa-regular fa-credit-card" style="color: #64748b;"></i> Credit Card</div>
                <div class="flex items-center gap-1"><i class="fa-brands fa-cc-visa" style="color: #1e3a8a;"></i> VNPay</div>
            </div>
            <button onclick="checkoutOrder()" class="btn btn-primary" style="width: 100%; border-radius: 20px;">
                Thanh toán
            </button>
        </div>
    </div>

    <!-- Modal Thanh Toán Thành Công -->
    <div id="success-modal" class="success-modal" style="display: none;">
        <div class="success-modal-content">
            <div class="success-icon"><i class="fa-solid fa-check"></i></div>
            <h2 style="font-size: 1.3rem; font-weight: 800; text-transform: uppercase; margin-bottom: 0.25rem;">Đơn Hàng Đã Hoàn Tất!</h2>
            <p style="margin-bottom: 1.5rem; color: rgba(44, 62, 80, 0.7); font-size: 0.85rem;">Số đăng 5170131571</p>
            <div class="success-details">
                <div class="flex justify-between mb-2"><span style="color: #64748b;">Tổng hạng mục</span> <span id="success-item-count" style="font-weight: bold;">0đ</span></div>
                <div class="flex justify-between"><span style="color: #64748b;">Tiếp tục mua sắm</span> <span id="success-total" style="color: var(--brand-text); font-weight: bold;">0đ</span></div>
            </div>
            <button onclick="closeSuccessModal()" class="btn btn-primary btn-sm" style="padding: 0.6rem 2rem; border-radius: 20px;">Tiếp tục mua sắm</button>
        </div>
    </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
}

function toggleCart(isOpen) {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    if (!drawer) return;
    
    if (isOpen) {
        drawer.classList.add('open');
        backdrop.classList.add('show');
    } else {
        drawer.classList.remove('open');
        backdrop.classList.remove('show');
    }
}

function addToCart(id, qty = 1) {
    const product = productsDB.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(item => item.product.id === id);
    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({ product, quantity: qty });
    }
    
    saveCart();
    renderCart();
    toggleCart(true);
}

function updateCartQty(id, amt) {
    const item = cart.find(item => item.product.id === id);
    if (!item) return;

    item.quantity += amt;
    if (item.quantity <= 0) {
        cart = cart.filter(item => item.product.id !== id);
    }
    saveCart();
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cart-items');
    if (!container) return;
    
    container.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = `
            <div style="height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; color: rgba(44, 62, 80, 0.4); text-align: center;">
                <i class="fa-solid fa-basket-shopping" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <span>Giỏ hàng của bạn đang trống!</span>
            </div>
        `;
    } else {
        cart.forEach(item => {
            total += item.product.price * item.quantity;
            container.innerHTML += `
                <div class="cart-item">
                    <div class="cart-item-img">
                        <img src="${item.product.img}" alt="${item.product.title}">
                    </div>
                    <div style="flex-grow: 1;">
                        <div class="flex justify-between items-start mb-2">
                            <h4 style="font-size: 0.85rem; font-weight: 600; width: 60%;">${item.product.title}</h4>
                            <span style="font-weight: 700; font-size: 0.85rem; color: var(--brand-text)">${item.product.price.toLocaleString('vi-VN')}đ</span>
                        </div>
                        <div class="flex items-center justify-between mt-2">
                            <div class="flex items-center gap-2" style="background-color: var(--brand-light); border-radius: 20px; padding: 0.2rem 0.5rem;">
                                <button onclick="updateCartQty(${item.product.id}, -1)" style="width: 20px; height: 20px; border: none; background: transparent; cursor: pointer; color: #64748b; font-weight: bold;">-</button>
                                <span style="font-size: 0.85rem; font-weight: bold; width: 20px; text-align: center;">${item.quantity}</span>
                                <button onclick="updateCartQty(${item.product.id}, 1)" style="width: 20px; height: 20px; border: none; background: transparent; cursor: pointer; color: #64748b; font-weight: bold;">+</button>
                            </div>
                            <button onclick="updateCartQty(${item.product.id}, -${item.quantity})" style="border: none; background: transparent; cursor: pointer; color: #94a3b8;"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    document.getElementById('cart-total').innerText = total.toLocaleString('vi-VN') + 'đ';

    // Cập nhật số lượng trên nút Giỏ hàng
    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn) {
        let totalItems = 0;
        cart.forEach(item => totalItems += item.quantity);
        cartBtn.innerHTML = `
            <i class="fa-solid fa-bag-shopping"></i> Giỏ Hàng
            ${totalItems > 0 ? `<span style="background-color: var(--danger); color: white; border-radius: var(--radius-full); padding: 0.15rem 0.45rem; font-size: 0.75rem; margin-left: 0.4rem; font-weight: bold;">${totalItems}</span>` : ''}
        `;
    }
}

function checkoutOrder() {
    if (cart.length === 0) {
        alert("Giỏ hàng của bạn đang trống!");
        return;
    }

    let total = 0;
    let totalItems = 0;
    cart.forEach(item => {
        total += item.product.price * item.quantity;
        totalItems += item.quantity;
    });

    toggleCart(false);
    
    document.getElementById('success-item-count').innerText = `${totalItems} món`;
    document.getElementById('success-total').innerText = total.toLocaleString('vi-VN') + 'đ';

    const modal = document.getElementById('success-modal');
    modal.style.display = 'flex';
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);

    // Xóa giỏ hàng
    cart = [];
    saveCart();
    renderCart();
}

function closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
        window.location.href = 'index.html';
    }, 300);
}

// Khởi chạy khi tải trang
let autoSlideInterval;
window.addEventListener('DOMContentLoaded', () => {
    // Inject components
    injectCartAndModal();
    renderCart();

    // Bind Cart Toggle
    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', () => toggleCart(true));
    }
    if (document.getElementById('home-products-grid')) {
        renderHomeProducts();
        renderHomePromoProducts();
        autoSlideInterval = setInterval(() => slideProducts('right'), 3000);
    }
    if (document.getElementById('shop-products-grid')) {
        // Đánh dấu checkbox nếu có URL param
        const params = new URLSearchParams(window.location.search);
        const catUrl = params.get('cat');
        if (catUrl) {
            const checkbox = document.querySelector(`.filter-category[value="${catUrl}"]`);
            if (checkbox) checkbox.checked = true;
        }
        applyFilters();
    }
    if (document.getElementById('detail-page')) {
        renderDetailProduct();
    }

    // Khởi chạy bộ đếm ngược ảo cho các badge khuyến mãi
    setInterval(() => {
        document.querySelectorAll('.fire-badge .time-val').forEach(el => {
            let parts = el.innerText.replace('<i class="fa-regular fa-clock"></i> ', '').trim().split(':');
            if (parts.length === 3) {
                let h = parseInt(parts[0]), m = parseInt(parts[1]), s = parseInt(parts[2]);
                s--;
                if (s < 0) { s = 59; m--; }
                if (m < 0) { m = 59; h--; }
                if (h < 0) h = 0;
                el.innerHTML = `<i class="fa-regular fa-clock"></i> ${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
            }
        });
    }, 1000);
});

// Logic trượt Slider
function slideProducts(dir, isManual = true) {
    const grid = document.getElementById('home-products-grid');
    if (!grid) return;
    
    // Nếu người dùng bấm tay, reset lại thời gian auto slide để tránh trượt liên tiếp
    if (isManual) {
        clearInterval(autoSlideInterval);
        autoSlideInterval = setInterval(() => slideProducts('right', false), 3000);
    }

    const scrollAmount = grid.offsetWidth; // trượt 1 lượng bằng đúng chiều rộng container hiện tại
    if (dir === 'left') {
        if (grid.scrollLeft <= 0) {
            grid.scrollTo({ left: grid.scrollWidth, behavior: 'smooth' });
        } else {
            grid.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        }
    } else {
        if (grid.scrollLeft + grid.offsetWidth >= grid.scrollWidth - 10) {
            grid.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            grid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    }
}

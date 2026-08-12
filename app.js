/* =============================================
   SPUNKS.INDIA — MAIN APP LOGIC
   Gen Z Streetwear Brand
   ============================================= */

'use strict';

// ========== STATE ==========
const state = {
  cart: JSON.parse(localStorage.getItem('spunks_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('spunks_wishlist') || '[]'),
  currentSlide: 0,
  totalSlides: 3,
  sliderInterval: null,
  sliderPaused: false,
};

// Product data map (for quick view / cart)
const products = {
  1: { id: 1, name: 'Blade Master Oversized Tee', price: 799, brand: 'Spunks Anime Squad', img: 'images/prod1.jpg', sizes: ['S','M','L','XL','2XL'] },
  2: { id: 2, name: 'Tie-Dye Chaos Oversized Hoodie', price: 1499, brand: 'Spunks Originals', img: 'images/prod2.jpg', sizes: ['S','M','L','XL'] },
  3: { id: 3, name: 'Tactical 8-Pocket Cargo Pants', price: 1299, brand: 'Spunks Street', img: 'images/prod3.jpg', sizes: ['28','30','32','34'] },
  4: { id: 4, name: 'Vibe Check Oversized Tee', price: 699, brand: 'Spunks Originals', img: null, sizes: ['S','M','L','XL','2XL'] },
  5: { id: 5, name: 'Dark Mode Zip-Up Hoodie', price: 1799, brand: 'Spunks Street', img: null, sizes: ['S','M','L','XL'] },
  6: { id: 6, name: 'Street Kit Accessories Bundle', price: 999, brand: 'Spunks Originals', img: 'images/cat_accessories.jpg', sizes: ['One Size'] },
  7: { id: 7, name: 'Chain Cargo Street Pants', price: 1199, brand: 'Spunks Street', img: 'images/cat_cargo.jpg', sizes: ['28','30','32','34'] },
  8: { id: 8, name: 'Graffiti Print Oversized Shirt', price: 1099, brand: 'Spunks Street', img: 'images/cat_shirts.jpg', sizes: ['S','M','L','XL'] },
  9: { id: 9, name: 'Rebel Soul Anime Oversized Tee', price: 849, brand: 'Spunks Anime Squad', img: 'images/cat_tshirts.jpg', sizes: ['S','M','L','XL','2XL'] },
  10: { id: 10, name: 'Olive Tactical Cargo Pants', price: 1399, brand: 'Spunks Street', img: 'images/prod3.jpg', sizes: ['28','30','32','34','36'] },
};

// ========== UTILS ==========
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const saveCart = () => localStorage.setItem('spunks_cart', JSON.stringify(state.cart));
const saveWishlist = () => localStorage.setItem('spunks_wishlist', JSON.stringify(state.wishlist));
const fmt = (n) => `₹${n.toLocaleString('en-IN')}`;

function showToast(msg, isError = false) {
  const toast = $('#toast');
  const msgEl = $('#toastMsg');
  const icon = toast.querySelector('i');
  msgEl.textContent = msg;
  icon.className = isError ? 'fas fa-times-circle' : 'fas fa-check-circle';
  icon.style.color = isError ? 'var(--pink)' : 'var(--green)';
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ========== ANNOUNCEMENT BAR ==========
(function initAnnounceBar() {
  const bar = $('#announceBar');
  const header = $('#header');
  const closeBtn = $('#announceClose');
  const heroSlider = $('#heroSlider');

  closeBtn.addEventListener('click', () => {
    bar.classList.add('hidden');
    header.classList.add('announce-gone');
    if (heroSlider) heroSlider.style.marginTop = 'var(--header-h)';
    // Remember for session
    sessionStorage.setItem('announceHidden', '1');
  });

  if (sessionStorage.getItem('announceHidden')) {
    bar.classList.add('hidden');
    header.classList.add('announce-gone');
    if (heroSlider) heroSlider.style.marginTop = 'var(--header-h)';
  }
})();

// ========== STICKY HEADER ==========
(function initStickyHeader() {
  const header = $('#header');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = scrollY;
  }, { passive: true });
})();

// ========== HERO SLIDER ==========
(function initHeroSlider() {
  const track = $('#sliderTrack');
  const slides = $$('.slide', track);
  const dots = $$('.dot');
  const prevBtn = $('#sliderPrev');
  const nextBtn = $('#sliderNext');
  const sliderEl = $('#heroSlider');

  if (!track || !slides.length) return;

  function goToSlide(idx) {
    state.currentSlide = (idx + state.totalSlides) % state.totalSlides;
    track.style.transform = `translateX(-${state.currentSlide * 100}%)`;
    slides.forEach((s, i) => s.classList.toggle('active', i === state.currentSlide));
    dots.forEach((d, i) => d.classList.toggle('active', i === state.currentSlide));
  }

  function nextSlide() { goToSlide(state.currentSlide + 1); }
  function prevSlide() { goToSlide(state.currentSlide - 1); }

  function startAutoplay() {
    clearInterval(state.sliderInterval);
    state.sliderInterval = setInterval(() => {
      if (!state.sliderPaused) nextSlide();
    }, 5000);
  }

  prevBtn.addEventListener('click', () => { prevSlide(); startAutoplay(); });
  nextBtn.addEventListener('click', () => { nextSlide(); startAutoplay(); });
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goToSlide(+dot.dataset.index);
      startAutoplay();
    });
  });

  // Pause on hover
  sliderEl.addEventListener('mouseenter', () => state.sliderPaused = true);
  sliderEl.addEventListener('mouseleave', () => state.sliderPaused = false);

  // Touch / swipe support
  let touchStartX = 0;
  sliderEl.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  sliderEl.addEventListener('touchend', e => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) {
      delta > 0 ? nextSlide() : prevSlide();
      startAutoplay();
    }
  });

  // Init first slide active
  goToSlide(0);
  startAutoplay();
})();

// ========== MOBILE MENU ==========
(function initMobileMenu() {
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const mobileOverlay = $('#mobileOverlay');
  const mobileClose = $('#mobileClose');

  function openMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    mobileOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    mobileOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  mobileClose.addEventListener('click', closeMenu);
  mobileOverlay.addEventListener('click', closeMenu);

  // Accordion
  $$('.mob-acc-header').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.mob-acc-item');
      const isOpen = item.classList.contains('open');
      $$('.mob-acc-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
})();

// ========== SEARCH ==========
(function initSearch() {
  const searchBtn = $('#searchBtn');
  const searchClose = $('#searchClose');
  const searchOverlay = $('#searchOverlay');
  const searchInput = $('#searchInput');

  function openSearch() {
    searchOverlay.classList.add('open');
    setTimeout(() => searchInput.focus(), 100);
  }
  function closeSearch() {
    searchOverlay.classList.remove('open');
    searchInput.value = '';
  }

  searchBtn.addEventListener('click', openSearch);
  searchClose.addEventListener('click', closeSearch);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSearch();
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openSearch(); }
  });
})();

// ========== FILTER TABS ==========
(function initFilterTabs() {
  const tabs = $$('.filter-tab');
  const cards = $$('.products-scroll .product-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.style.display = match ? 'block' : 'none';
        if (match) {
          card.style.animation = 'none';
          void card.offsetWidth; // reflow
          card.style.animation = 'fadeInUp 0.4s ease';
        }
      });
    });
  });
})();

// ========== PRODUCTS HORIZONTAL SCROLL ==========
(function initProductsScroll() {
  const scrollEl = $('#productsScroll');
  const leftBtn = $('#prodScrollLeft');
  const rightBtn = $('#prodScrollRight');
  if (!scrollEl) return;

  const scrollAmount = 560;
  leftBtn.addEventListener('click', () => scrollEl.scrollBy({ left: -scrollAmount, behavior: 'smooth' }));
  rightBtn.addEventListener('click', () => scrollEl.scrollBy({ left: scrollAmount, behavior: 'smooth' }));
})();

// ========== CART SYSTEM ==========
function renderCart() {
  const cartBody = $('#cartBody');
  const cartEmpty = $('#cartEmpty');
  const cartItems = $('#cartItems');
  const cartFooter = $('#cartFooter');
  const cartCount = $('#cartCount');
  const cartSubtotal = $('#cartSubtotal');
  const cartBadge = $('#cartBadge');
  const mainBadge = document.querySelectorAll('.cart-btn .badge');

  if (!state.cart.length) {
    cartEmpty.style.display = 'block';
    cartItems.innerHTML = '';
    cartFooter.style.display = 'none';
    cartCount.textContent = '0';
    cartBadge.textContent = '0';
    cartBadge.classList.remove('visible');
    return;
  }

  cartEmpty.style.display = 'none';
  cartFooter.style.display = 'flex';

  const totalItems = state.cart.reduce((s, i) => s + i.qty, 0);
  const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);

  cartCount.textContent = totalItems;
  cartBadge.textContent = totalItems;
  cartBadge.classList.add('visible');
  cartSubtotal.textContent = fmt(total);

  cartItems.innerHTML = state.cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-img">
        ${item.img ? `<img src="${item.img}" alt="${item.name}" loading="lazy" />` : `<div style="width:100%;height:100%;background:var(--dark-2);display:flex;align-items:center;justify-content:center;font-size:28px;">👕</div>`}
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${fmt(item.price * item.qty)}</div>
        <div class="cart-item-qty">
          <button class="qty-btn qty-minus" data-id="${item.id}">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
          <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove"><i class="fas fa-trash-can"></i></button>
        </div>
      </div>
    </div>
  `).join('');

  // Qty / remove events
  cartItems.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => adjustQty(+btn.dataset.id, 1));
  });
  cartItems.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => adjustQty(+btn.dataset.id, -1));
  });
  cartItems.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(+btn.dataset.id));
  });
}

function adjustQty(id, delta) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter(i => i.id !== id);
  }
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
  showToast('Item removed from cart');
}

function addToCart(id, name, price) {
  price = +price;
  const prod = products[id] || {};
  const img = prod.img || null;
  const existing = state.cart.find(i => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    state.cart.push({ id, name, price, img, qty: 1 });
  }
  saveCart();
  renderCart();
  // Animate cart icon
  const cartBtn = $('.cart-btn');
  cartBtn.style.transform = 'scale(1.3)';
  setTimeout(() => cartBtn.style.transform = '', 250);
}

// Cart open / close
(function initCart() {
  const cartBtn = $('#cartBtn');
  const cartClose = $('#cartClose');
  const cartOverlay = $('#cartOverlay');
  const cartSidebar = $('#cartSidebar');
  const checkoutBtn = $('#checkoutBtn');

  function openCart() {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);
  checkoutBtn.addEventListener('click', () => {
    showToast('Checkout coming soon! Stay tuned 🔥');
  });

  renderCart();
})();

// Add to Cart — all buttons
document.addEventListener('click', e => {
  const btn = e.target.closest('.add-to-cart-overlay');
  if (btn) {
    e.preventDefault();
    const { id, name, price } = btn.dataset;
    addToCart(+id, name, +price);
    showToast(`${name} added to cart! 🔥`);

    // Animate button
    btn.innerHTML = '<i class="fas fa-check"></i> Added!';
    btn.style.background = 'var(--green)';
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-bag-shopping"></i> Add to Cart';
      btn.style.background = '';
    }, 1500);
  }
});

// ========== WISHLIST ==========
function renderWishlistBadge() {
  const badge = $('#wishlistBadge');
  if (state.wishlist.length > 0) {
    badge.textContent = state.wishlist.length;
    badge.classList.add('visible');
  } else {
    badge.classList.remove('visible');
  }
}

document.addEventListener('click', e => {
  const btn = e.target.closest('.wishlist-toggle');
  if (!btn) return;
  e.preventDefault();
  const id = +btn.dataset.id;
  const icon = btn.querySelector('i');
  if (state.wishlist.includes(id)) {
    state.wishlist = state.wishlist.filter(w => w !== id);
    icon.className = 'far fa-heart';
    btn.classList.remove('liked');
    showToast('Removed from wishlist');
  } else {
    state.wishlist.push(id);
    icon.className = 'fas fa-heart';
    btn.style.color = 'var(--pink)';
    btn.classList.add('liked');
    showToast('Added to wishlist ❤️');

    // Pulse animation
    icon.style.transform = 'scale(1.4)';
    setTimeout(() => icon.style.transform = '', 300);
  }
  saveWishlist();
  renderWishlistBadge();
});

renderWishlistBadge();

// ========== QUICK VIEW MODAL ==========
(function initQuickView() {
  const overlay = $('#modalOverlay');
  const modal = $('#quickViewModal');
  const closeBtn = $('#modalClose');
  const body = $('#modalBody');

  function openModal(id) {
    const prod = products[id];
    if (!prod) return;

    body.innerHTML = `
      <div class="modal-product">
        <div class="modal-img">
          ${prod.img
            ? `<img src="${prod.img}" alt="${prod.name}" loading="lazy" />`
            : `<div style="width:100%;height:100%;background:linear-gradient(135deg,#1a1a2e,#0f3460);display:flex;align-items:center;justify-content:center;font-size:64px">👕</div>`
          }
        </div>
        <div class="modal-info">
          <p class="product-brand">${prod.brand}</p>
          <h3 class="product-name">${prod.name}</h3>
          <div class="product-price">
            <span class="price-current">${fmt(prod.price)}</span>
            <span class="price-original">${fmt(Math.round(prod.price * 1.4))}</span>
            <span class="price-discount">${Math.round((1 - prod.price / (prod.price * 1.4)) * 100)}% OFF</span>
          </div>
          <div class="product-rating">
            <span class="stars">★★★★★</span>
            <span class="rating-count">(${Math.floor(Math.random() * 400 + 80)})</span>
          </div>
          <p class="modal-size-label">Select Size</p>
          <div class="modal-sizes">
            ${prod.sizes.map((s, i) => `<button class="modal-size-btn${i === 0 ? ' active' : ''}" data-size="${s}">${s}</button>`).join('')}
          </div>
          <div class="modal-actions">
            <button class="btn btn-primary btn-full modal-cart-btn" data-id="${prod.id}" data-name="${prod.name}" data-price="${prod.price}">
              <i class="fas fa-bag-shopping"></i> Add to Cart
            </button>
            <button class="btn btn-ghost btn-full modal-wish-btn" data-id="${prod.id}">
              <i class="far fa-heart"></i> Add to Wishlist
            </button>
          </div>
        </div>
      </div>
    `;

    // Size selector
    body.querySelectorAll('.modal-size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        body.querySelectorAll('.modal-size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Add to cart from modal
    body.querySelector('.modal-cart-btn').addEventListener('click', (e) => {
      const { id, name, price } = e.currentTarget.dataset;
      addToCart(+id, name, +price);
      showToast(`${name} added to cart! 🔥`);
      closeModal();
    });

    // Wishlist from modal
    body.querySelector('.modal-wish-btn').addEventListener('click', (e) => {
      const id = +e.currentTarget.dataset.id;
      if (!state.wishlist.includes(id)) {
        state.wishlist.push(id);
        saveWishlist();
        renderWishlistBadge();
        showToast('Added to wishlist ❤️');
      } else {
        showToast('Already in your wishlist!');
      }
    });

    overlay.classList.add('open');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('open');
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // Trigger quick view
  document.addEventListener('click', e => {
    const btn = e.target.closest('.quick-view');
    if (btn) {
      e.preventDefault();
      openModal(+btn.dataset.id);
    }
  });
})();

// ========== NEWSLETTER ==========
(function initNewsletter() {
  const form = $('#newsletterForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#newsletterEmail').value.trim();
    if (!email) return;
    showToast(`Subscribed! Welcome to the crew 🔥`);
    form.reset();
  });
})();

// ========== BACK TO TOP ==========
(function initBackToTop() {
  const btn = $('#backToTop');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// ========== SCROLL REVEAL ==========
(function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  $$('.section, .cat-card, .product-card, .vibe-card, .trust-item, .collection-banner, .insta-item').forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
  });
})();

// ========== SIZE SELECTOR INTERACTION ==========
document.addEventListener('click', e => {
  const size = e.target.closest('.size-selector span');
  if (!size) return;
  const sel = size.closest('.size-selector');
  sel.querySelectorAll('span').forEach(s => s.removeAttribute('data-active'));
  size.dataset.active = 'true';
  size.style.background = 'var(--orange)';
  size.style.borderColor = 'var(--orange)';
  setTimeout(() => {
    size.style.background = '';
    size.style.borderColor = '';
  }, 500);
});

// ========== CATEGORY CARD HOVER EFFECT (Cursor tilt — desktop only) ==========
const isTouchDevice = () => window.matchMedia('(hover: none)').matches;

$$('.cat-card, .vibe-card').forEach(card => {
  if (isTouchDevice()) return; // skip on touch
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-6px) perspective(600px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
    setTimeout(() => card.style.transition = '', 500);
  });
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease';
  });
});

// ========== PRODUCT CARD — 3D TILT (desktop only) ==========
$$('.product-card').forEach(card => {
  if (isTouchDevice()) return; // skip on touch
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-6px) perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    card.style.transition = 'transform 0.1s ease';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
    setTimeout(() => { card.style.transition = ''; card.style.transform = ''; }, 500);
  });
});

// ========== INSTA ITEMS — smooth enter ==========
$$('.insta-item').forEach((el, i) => {
  el.style.transitionDelay = `${i * 60}ms`;
});

// ========== MOBILE: Horizontal scroll snap feedback ==========
(function initMobileScrollSnap() {
  const scroll = $('#productsScroll');
  if (!scroll) return;
  // Add padding so first/last card aren't flush to edge on mobile
  function updateScrollPadding() {
    if (window.innerWidth <= 768) {
      scroll.style.paddingLeft  = '16px';
      scroll.style.paddingRight = '16px';
    } else {
      scroll.style.paddingLeft  = '';
      scroll.style.paddingRight = '';
    }
  }
  updateScrollPadding();
  window.addEventListener('resize', updateScrollPadding, { passive: true });
})();

// ========== RESIZE: Re-evaluate touch device ==========
window.addEventListener('resize', () => {
  // If user resizes to desktop width, re-check tilt eligibility
  // (handled via CSS hover:none media query, JS just skips init)
}, { passive: true });

// ========== KEYBOARD NAVIGATION ==========
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') {
    const prev = document.getElementById('sliderPrev');
    if (prev) prev.click();
  }
  if (e.key === 'ArrowRight') {
    const next = document.getElementById('sliderNext');
    if (next) next.click();
  }
});

// ========== COLLECTION BANNER PARALLAX (desktop only) ==========
if (!isTouchDevice()) {
  window.addEventListener('scroll', () => {
    const banners = $$('.collection-banner');
    banners.forEach(banner => {
      const rect = banner.getBoundingClientRect();
      const img = banner.querySelector('img');
      if (!img) return;
      const progress = rect.top / window.innerHeight;
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        img.style.transform = `scale(1.05) translateY(${progress * -12}px)`;
      }
    });
  }, { passive: true });
}

// ========== ANNOUNCE BAR PAUSE ON HOVER ==========
(function() {
  const track = document.querySelector('.announce-track');
  if (!track) return;
  track.addEventListener('mouseenter', () => track.style.animationPlayState = 'paused');
  track.addEventListener('mouseleave', () => track.style.animationPlayState = 'running');
})();

// ========== CONSOLE BRANDING ==========
console.log(
  `%c spunks.india %c Street. Raw. Yours. 🔥`,
  'background: linear-gradient(135deg, #FF4D00, #FF1F6D); color: white; padding: 6px 14px; border-radius: 99px; font-weight: 800; font-size: 14px;',
  'color: #FF4D00; font-size: 13px; font-weight: 600;'
);

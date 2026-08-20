/* ============================================
   HEMM COLLECTION — MAIN SCRIPT
   ============================================ */

'use strict';

// ---------- State ----------
let cart = JSON.parse(localStorage.getItem('hemmCart') || '[]');

// ---------- DOM refs ----------
const header      = document.getElementById('header');
const menuBtn     = document.getElementById('menuBtn');
const closeMenu   = document.getElementById('closeMenu');
const mobileNav   = document.getElementById('mobileNav');
const cartBtn     = document.getElementById('cartBtn');
const cartClose   = document.getElementById('cartClose');
const cartDrawer  = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartCount   = document.getElementById('cartCount');
const cartBody    = document.getElementById('cartBody');
const cartItems   = document.getElementById('cartItems');
const cartEmpty   = document.getElementById('cartEmpty');
const cartFooter  = document.getElementById('cartFooter');
const cartTotal   = document.getElementById('cartTotal');
const clearCart   = document.getElementById('clearCartBtn');
const toast       = document.getElementById('toast');
const heroSlides  = document.querySelectorAll('.hero__slide');
const heroDots    = document.querySelectorAll('.hero__dot');
const heroPrev    = document.getElementById('heroPrev');
const heroNext    = document.getElementById('heroNext');
const newsletter  = document.getElementById('newsletterForm');

// ---------- Sticky Header ----------
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ---------- Mobile Nav ----------
function openMenu() {
  mobileNav.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  mobileNav.classList.remove('open');
  document.body.style.overflow = '';
}

menuBtn.addEventListener('click', openMenu);
closeMenu.addEventListener('click', closeMobileMenu);

mobileNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

// ---------- Hero Slider ----------
let currentSlide = 0;
let slideTimer;

function goToSlide(index) {
  heroSlides[currentSlide].classList.remove('active');
  heroDots[currentSlide].classList.remove('active');
  currentSlide = (index + heroSlides.length) % heroSlides.length;
  heroSlides[currentSlide].classList.add('active');
  heroDots[currentSlide].classList.add('active');
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

function startAutoplay() {
  slideTimer = setInterval(nextSlide, 5000);
}

function resetAutoplay() {
  clearInterval(slideTimer);
  startAutoplay();
}

heroNext.addEventListener('click', () => { nextSlide(); resetAutoplay(); });
heroPrev.addEventListener('click', () => { prevSlide(); resetAutoplay(); });

heroDots.forEach((dot, i) => {
  dot.addEventListener('click', () => { goToSlide(i); resetAutoplay(); });
});

startAutoplay();

// Pause on hover
document.querySelector('.hero').addEventListener('mouseenter', () => clearInterval(slideTimer));
document.querySelector('.hero').addEventListener('mouseleave', startAutoplay);

// Touch swipe support
let touchStartX = 0;
document.querySelector('.hero').addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });

document.querySelector('.hero').addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) {
    diff > 0 ? nextSlide() : prevSlide();
    resetAutoplay();
  }
}, { passive: true });

// ---------- Cart Helpers ----------
function saveCart() {
  localStorage.setItem('hemmCart', JSON.stringify(cart));
}

function updateCartUI() {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  cartCount.textContent = totalQty;
  cartCount.classList.toggle('visible', totalQty > 0);
  cartTotal.textContent = `$${total.toFixed(2)}`;

  if (cart.length === 0) {
    cartEmpty.style.display = 'flex';
    cartItems.style.display = 'none';
    cartFooter.style.display = 'none';
  } else {
    cartEmpty.style.display = 'none';
    cartItems.style.display = 'flex';
    cartFooter.style.display = 'flex';
    renderCartItems();
  }
}

function renderCartItems() {
  cartItems.innerHTML = cart.map((item, i) => `
    <li class="cart-item">
      <div class="cart-item__img"></div>
      <div class="cart-item__details">
        <p class="cart-item__name">${escapeHtml(item.name)}</p>
        <p class="cart-item__price">Qty: ${item.qty} &nbsp;|&nbsp; $${(item.price * item.qty).toFixed(2)}</p>
      </div>
      <button class="cart-item__remove" data-index="${i}" aria-label="Remove item">&times;</button>
    </li>
  `).join('');

  cartItems.querySelectorAll('.cart-item__remove').forEach(btn => {
    btn.addEventListener('click', () => {
      cart.splice(Number(btn.dataset.index), 1);
      saveCart();
      updateCartUI();
    });
  });
}

// Prevent XSS from any user-supplied data rendered into HTML
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price: parseFloat(price), qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`"${name}" added to cart`);
}

// ---------- Cart Drawer ----------
function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

clearCart.addEventListener('click', () => {
  cart = [];
  saveCart();
  updateCartUI();
});

// ---------- Add to Cart Buttons ----------
document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', e => {
    const card = btn.closest('.product-card');
    const name  = card.dataset.name;
    const price = card.dataset.price;
    addToCart(name, price);
  });
});

// ---------- Toast ----------
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---------- Newsletter ----------
newsletter.addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('newsletterEmail');
  const email = input.value.trim();

  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('Please enter a valid email address.');
    return;
  }

  showToast('Thank you for subscribing!');
  input.value = '';
});

// ---------- Smooth scroll for anchor links ----------
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---------- Scroll-reveal animation ----------
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll(
  '.product-card, .category-card, .feature, .about__image, .about__content, .lookbook__item'
).forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// Add reveal CSS inline to avoid a separate injection
const revealStyle = document.createElement('style');
revealStyle.textContent = `
  .reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.6s ease, transform 0.6s ease; }
  .reveal.revealed { opacity: 1; transform: none; }
`;
document.head.appendChild(revealStyle);

// ---------- Init ----------
updateCartUI();

/* Flipkart-clone - Vanilla JS single-file app logic
   Features:
    - Hash routing: #/, #/products, #/product?id=, #/cart, #/login, #/register
    - Simulated auth (register/login/logout) using localStorage
    - Products listing + product details
    - Cart: add, remove, clear, persisted in localStorage
*/

/* ---------- Data & storage keys ---------- */
const PRODUCTS = [
  { id: 1, title: 'Wireless Headphones', price: 1999, rating: 4.3, desc: 'Comfortable wireless headphones with long battery life', image: 'https://tse3.mm.bing.net/th/id/OIP.FCB33TXqP_3eepbjjans_AHaHa?pid=Api&P=0&h=180' },
  { id: 2, title: 'Smartphone', price: 14999, rating: 4.5, desc: '6.5" display, great camera, solid performance', image: 'https://tse4.mm.bing.net/th/id/OIP.uq51xRRlTwx0dyY3iBHtFgHaEK?pid=Api&P=0&h=180' },
  { id: 3, title: 'Laptop', price: 45999, rating: 4.6, desc: 'Lightweight laptop for everyday productivity', image: 'https://tse1.mm.bing.net/th/id/OIP.B0qQ-7ZyU4fMsJUEC0qokgHaEK?pid=Api&P=0&h=180' },
  { id: 4, title: 'Running Shoes', price: 2999, rating: 4.1, desc: 'Comfortable running shoes for daily jogs', image: 'https://tse2.mm.bing.net/th/id/OIP.wkURb5JMbqqDROhhgS7x8QHaEy?pid=Api&P=0&h=180' },
  { id: 5, title: 'Smartwatch', price: 4999, rating: 4.0, desc: 'Track fitness, heart rate and notifications', image: 'https://tse2.mm.bing.net/th/id/OIP.ucuEgvTEnzVxGAazopYXuwHaHa?pid=Api&P=0&h=180' },
];

const KEY_USERS = 'fk_users_v1';
const KEY_SESSION = 'fk_session_v1';
const KEY_CART = 'fk_cart_v1';

/* ---------- Simple global state helpers ---------- */
const store = {
  getUsers() { try { return JSON.parse(localStorage.getItem(KEY_USERS) || '[]'); } catch(e){ return []; } },
  saveUsers(u){ localStorage.setItem(KEY_USERS, JSON.stringify(u)); },
  getSession(){ try { return JSON.parse(localStorage.getItem(KEY_SESSION) || 'null'); } catch(e){ return null; } },
  setSession(s){ localStorage.setItem(KEY_SESSION, JSON.stringify(s)); },
  clearSession(){ localStorage.removeItem(KEY_SESSION); },
  getCart(){ try { return JSON.parse(localStorage.getItem(KEY_CART) || '[]'); } catch(e){ return []; } },
  saveCart(c){ localStorage.setItem(KEY_CART, JSON.stringify(c)); }
};

/* ---------- Auth functions ---------- */
function registerUser({ name, email, password }) {
  const users = store.getUsers();
  if (users.some(u => u.email === email)) throw new Error('Email already registered.');
  const newUser = { id: Date.now(), name, email, password };
  users.push(newUser);
  store.saveUsers(users);
  // auto-login
  const session = { id: newUser.id, name: newUser.name, email: newUser.email };
  store.setSession(session);
  return session;
}
function loginUser({ email, password }) {
  const users = store.getUsers();
  const found = users.find(u => u.email === email && u.password === password);
  if (!found) throw new Error('Invalid credentials.');
  const session = { id: found.id, name: found.name, email: found.email };
  store.setSession(session);
  return session;
}
function logoutUser() {
  store.clearSession();
}

/* ---------- Cart functions ---------- */
function getCart() { return store.getCart(); }
function setCart(c) { store.saveCart(c); }
function addToCart(productId, qty = 1) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  const cart = getCart();
  const found = cart.find(it => it.id === productId);
  if (found) found.qty += qty;
  else cart.push({ id: p.id, title: p.title, price: p.price, image: p.image, qty });
  setCart(cart);
}
function removeFromCart(productId) {
  const cart = getCart().filter(it => it.id !== productId);
  setCart(cart);
}
function clearCart() { setCart([]); }

/* ---------- Routing & rendering ---------- */
const app = document.getElementById('app');
const navLinksEl = document.getElementById('nav-links');
const brand = document.getElementById('brand');

brand.addEventListener('click', ()=> navigateTo('#/'));

function navigateTo(hash){ location.hash = hash; }

function renderNav() {
  const session = store.getSession();
  const cart = getCart();
  const count = cart.reduce((s,i)=> s + (i.qty||0), 0);
  navLinksEl.innerHTML = '';
  const links = [
    { href: '#/products', text: 'Products' },
    { href: '#/cart', text: Cart (${count}) }
  ];
  links.forEach(l => {
    const a = document.createElement('a');
    a.href = l.href; a.textContent = l.text;
    navLinksEl.appendChild(a);
  });

  if (session) {
    const span = document.createElement('span');
    span.className = 'nav-user';
    span.textContent = Hi, ${session.name};
    navLinksEl.appendChild(span);

    const btn = document.createElement('button');
    btn.className = 'btn small';
    btn.textContent = 'Logout';
    btn.addEventListener('click', () => {
      logoutUser(); renderNav(); navigateTo('#/login');
    });
    navLinksEl.appendChild(btn);
  } else {
    const a1 = document.createElement('a');
    a1.href = '#/login';
    a1.textContent = 'Login';
    navLinksEl.appendChild(a1);

    const a2 = document.createElement('a');
    a2.href = '#/register';
    a2.textContent = 'Register';
    navLinksEl.appendChild(a2);
  }
}

/* ---------- pages ---------- */
function pageHome() {
  return `
    <div>
      <h1>Welcome to Flipkart Clone</h1>
      <p class="kv">Browse products, view details, add to cart. Authentication and cart are saved locally in your browser.</p>
      <div style="margin-top:18px">
        <button class="btn" id="start-shopping">Start shopping</button>
      </div>
    </div>
  `;
}
function pageProducts() {
  return `
    <div>
      <h2>Products</h2>
      <div class="grid" id="products-grid">
        ${PRODUCTS.map(p => `
          <div class="card">
            <img src="${p.image}" alt="${escapeHtml(p.title)}" />
            <h3>${escapeHtml(p.title)}</h3>
            <div class="kv">Rating: ${p.rating} · ₹${p.price}</div>
            <div class="meta">
              <div class="actions">
                <button class="btn small view-btn" data-id="${p.id}">View</button>
                <button class="btn small add-btn" data-id="${p.id}">Add to cart</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
function pageProductDetails(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return <div><h3>Product not found</h3><p><a href="#/products">Back to products</a></p></div>;
  return `
    <div>
      <button class="link-like" id="back-to-products">&larr; Back to products</button>
      <div class="product-details">
        <img src="${p.image}" alt="${escapeHtml(p.title)}" />
        <div>
          <h2>${escapeHtml(p.title)}</h2>
          <p class="kv">Rating: ${p.rating}</p>
          <p style="margin-top:8px">${escapeHtml(p.desc)}</p>
          <p class="price" style="margin-top:12px">₹${p.price}</p>
          <div style="margin-top:12px;">
            <button class="btn" id="add-to-cart" data-id="${p.id}">Add to cart</button>
          </div>
        </div>
      </div>
    </div>
  `;
}
function pageCart() {
  const cart = getCart();
  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
  return `
    <div>
      <h2>Your Cart</h2>
      ${cart.length === 0 ? <p>Cart is empty. <a href="#/products">Start shopping</a></p> : `
        <ul class="cart-list">
          ${cart.map(it => `
            <li class="cart-item" data-id="${it.id}">
              <img src="${it.image}" alt="${escapeHtml(it.title)}"/>
              <div style="flex:1">
                <h4 style="margin:0">${escapeHtml(it.title)}</h4>
                <p class="kv">Qty: ${it.qty} · Price: ₹${it.price}</p>
                <p class="kv">Subtotal: ₹${it.price * it.qty}</p>
                <div style="margin-top:8px">
                  <button class="btn small remove-btn" data-id="${it.id}">Remove</button>
                </div>
              </div>
            </li>
          `).join('')}
        </ul>
        <div class="cart-summary">
          <div><strong>Total:</strong> ₹${total}</div>
          <div>
            <button class="btn" id="checkout-btn">Checkout</button>
            <button class="btn ghost small" id="clear-cart-btn">Clear</button>
          </div>
        </div>
      `}
    </div>
  `;
}
function pageLogin(message = '') {
  return `
    <div class="auth-form">
      <h3>Login</h3>
      ${message ? <div class="error">${escapeHtml(message)}</div> : ''}
      <form id="login-form">
        <label>Email
          <input type="email" name="email" required />
        </label>
        <label>Password
          <input type="password" name="password" required />
        </label>
        <div style="display:flex; gap:10px; align-items:center; margin-top:8px">
          <button class="btn" type="submit">Login</button>
          <a href="#/register" class="kv">Register instead</a>
        </div>
      </form>
    </div>
  `;
}
function pageRegister(message = '') {
  return `
    <div class="auth-form">
      <h3>Register</h3>
      ${message ? <div class="error">${escapeHtml(message)}</div> : ''}
      <form id="register-form">
        <label>Name
          <input type="text" name="name" required />
        </label>
        <label>Email
          <input type="email" name="email" required />
        </label>
        <label>Password
          <input type="password" name="password" required />
        </label>
        <div style="display:flex; gap:10px; align-items:center; margin-top:8px">
          <button class="btn" type="submit">Register & Login</button>
          <a href="#/login" class="kv">Already have account?</a>
        </div>
      </form>
    </div>
  `;
}

/* ---------- small utilities ---------- */
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, (m)=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]); }
function qs(el, sel){ return (el || document).querySelector(sel); }
function qsa(el, sel){ return (el || document).querySelectorAll(sel); }

/* ---------- main router ---------- */
function router(){
  renderNav();
  const hash = location.hash || '#/';
  const [path, rawQuery] = hash.slice(1).split('?'); // remove leading #
  const query = new URLSearchParams(rawQuery || '');
  if (path === '/') {
    app.innerHTML = pageHome();
    qs(app, '#start-shopping')?.addEventListener('click', ()=> navigateTo('#/products'));
  } else if (path === '/products') {
    app.innerHTML = pageProducts();
    // delegate product actions
    app.querySelectorAll('.add-btn').forEach(btn => btn.addEventListener('click', e => {
      const id = Number(e.currentTarget.dataset.id);
      addToCart(id, 1);
      renderNav();
      flashMessage('Added to cart');
    }));
    app.querySelectorAll('.view-btn').forEach(btn => btn.addEventListener('click', e => {
      const id = Number(e.currentTarget.dataset.id);
      navigateTo(#/product?id=${id});
    }));
  } else if (path === '/product') {
    const id = Number(query.get('id'));
    app.innerHTML = pageProductDetails(id);
    qs(app, '#add-to-cart')?.addEventListener('click', e => {
      const id = Number(e.currentTarget.dataset.id);
      addToCart(id, 1);
      renderNav();
      flashMessage('Added to cart');
    });
    qs(app, '#back-to-products')?.addEventListener('click', ()=> navigateTo('#/products'));
  } else if (path === '/cart') {
    const session = store.getSession();
    if (!session) {
      // redirect to login
      navigateTo('#/login');
      return;
    }
    app.innerHTML = pageCart();
    app.querySelectorAll('.remove-btn').forEach(b => b.addEventListener('click', e => {
      const id = Number(e.currentTarget.dataset.id);
      removeFromCart(id);
      renderNav();
      router(); // re-render
    }));
    qs(app, '#clear-cart-btn')?.addEventListener('click', () => {
      clearCart();
      renderNav(); router();
    });
    qs(app, '#checkout-btn')?.addEventListener('click', () => {
      alert('Checkout simulated. Thank you!');
      clearCart(); renderNav(); router();
    });
  } else if (path === '/login') {
    app.innerHTML = pageLogin();
    const form = qs(app, '#login-form');
    form?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const email = data.get('email').trim();
      const password = data.get('password').trim();
      try {
        loginUser({ email, password });
        renderNav();
        navigateTo('#/products');
      } catch (err) {
        app.innerHTML = pageLogin(err.message);
        // re-bind to show message
      }
    });
  } else if (path === '/register') {
    app.innerHTML = pageRegister();
    const form = qs(app, '#register-form');
    form?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const name = data.get('name').trim();
      const email = data.get('email').trim();
      const password = data.get('password').trim();
      try {
        registerUser({ name, email, password });
        renderNav();
        navigateTo('#/products');
      } catch (err) {
        app.innerHTML = pageRegister(err.message);
      }
    });
  } else {
    app.innerHTML = <div><h3>Page not found</h3><p><a href="#/products">Go to products</a></p></div>;
  }
}

/* ---------- small UI helpers ---------- */
let flashTimer = null;
function flashMessage(text){
  clearTimeout(flashTimer);
  const el = document.createElement('div');
  el.className = 'success';
  el.style.position = 'fixed';
  el.style.right = '20px';
  el.style.top = '80px';
  el.textContent = text;
  document.body.appendChild(el);
  flashTimer = setTimeout(()=> el.remove(), 1500);
}

/* ---------- initial boot ---------- */
window.addEventListener('hashchange', router);
window.addEventListener('load', ()=> {
  // Ensure keys exist
  if (!Array.isArray(store.getUsers())) store.saveUsers([]);
  if (!Array.isArray(store.getCart())) store.saveCart([]);
  renderNav();
  router();
});
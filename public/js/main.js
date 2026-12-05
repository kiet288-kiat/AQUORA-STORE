(() => {
  const CART_KEY = 'aquora_cart';

  const getCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (_) { return []; }
  };

  const saveCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  };

  const formatPrice = (value) => Number(value).toLocaleString('vi-VN') + 'đ';

  const updateCartCount = () => {
    const count = getCart().reduce((sum, item) => sum + Number(item.quantity || 1), 0);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = count);
  };

  const toast = (message) => {
    const el = document.querySelector('.toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(window.aquoraToastTimer);
    window.aquoraToastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  };

  let productsCache = null;
  const getProducts = async () => {
    const response = await fetch('/api/products');
    productsCache = await response.json();
    return productsCache;
  };

  const addToCart = async (id, quantity = 1, color) => {
    const products = await getProducts();
    const product = products.find(item => item.id === Number(id));
    if (!product) return;
    const cart = getCart();
    const selectedColor = color || product.color;
    const selectedImage = product.colorImages?.[selectedColor] || product.image;
    const existing = cart.find(item => item.id === product.id && item.color === selectedColor);
    if (existing) existing.quantity += Number(quantity);
    else cart.push({ id: product.id, name: product.name, price: product.price, image: selectedImage, category: product.category, color: selectedColor, quantity: Number(quantity) });
    saveCart(cart);
    toast(product.name + ' đã được thêm vào giỏ');
  };

  document.querySelectorAll('.quick-add').forEach(button => {
    button.addEventListener('click', (event) => {
      event.preventEvent?.();
      event.preventDefault();
      addToCart(button.dataset.id, 1);
    });
  });

  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  menuToggle?.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  document.querySelector('.search-trigger')?.addEventListener('click', () => {
    const panel = document.querySelector('.search-panel');
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) panel.querySelector('input')?.focus();
  });

  const detailQuantity = document.querySelector('.detail-quantity');
  document.querySelector('.qty-minus')?.addEventListener('click', () => {
    detailQuantity.value = Math.max(1, Number(detailQuantity.value) - 1);
  });
  document.querySelector('.qty-plus')?.addEventListener('click', () => {
    detailQuantity.value = Math.min(99, Number(detailQuantity.value) + 1);
  });

  document.querySelectorAll('.detail-color').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.detail-color').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      const vietnameseColor = { Cream: 'Kem', Red: 'Đỏ', Peach: 'Đào' }[button.dataset.color] || button.dataset.color;
      document.querySelector('.selected-color').textContent = vietnameseColor;
      const detailImage = document.querySelector('.detail-product-image');
      if (detailImage) {
        try {
          const colorImages = JSON.parse(detailImage.dataset.colorImages || '{}');
          const nextImage = colorImages[button.dataset.color];
          if (nextImage) {
            detailImage.src = nextImage;
            detailImage.alt = `AQUORA Cozy Bear Thermos màu ${button.dataset.color === 'Red' ? 'đỏ' : button.dataset.color === 'Peach' ? 'cam' : 'kem'}`;
          }
        } catch (_) {}
      }
    });
  });

  document.querySelector('.detail-add')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const selected = document.querySelector('.detail-color.active')?.dataset.color;
    await addToCart(button.dataset.id, Number(detailQuantity?.value || 1), selected);
  });

  const getUrlQuery = () => new URLSearchParams(window.location.search);
  const applyCatalogFilters = () => {
    const cards = [...document.querySelectorAll('.catalog-grid .product-card')];
    const category = document.querySelector('input[name="category"]:checked')?.value || 'all';
    const price = document.querySelector('input[name="price"]:checked')?.value || 'all';
    const q = (getUrlQuery().get('q') || '').trim().toLowerCase();

    cards.forEach(card => {
      let visible = category === 'all' || card.dataset.category === category;
      const value = Number(card.dataset.price);
      if (price === 'under250') visible = visible && value < 250000;
      if (price === '250to350') visible = visible && value >= 250000 && value <= 350000;
      if (price === 'over350') visible = visible && value > 350000;
      if (q) visible = visible && card.dataset.name.includes(q);
      card.hidden = !visible;
    });

    const visibleCount = cards.filter(card => !card.hidden).length;
    const count = document.querySelector('.catalog-toolbar p strong');
    if (count) count.textContent = visibleCount;
  };

  if (document.querySelector('.catalog')) {
    const query = getUrlQuery();
    const category = query.get('category');
    if (category) {
      const radio = document.querySelector(`input[name="category"][value="${CSS.escape(category)}"]`);
      if (radio) radio.checked = true;
    }
    document.querySelectorAll('.filters input').forEach(input => input.addEventListener('change', applyCatalogFilters));
    document.querySelector('.clear-filters')?.addEventListener('click', () => {
      document.querySelectorAll('.filters input').forEach(input => input.checked = input.value === 'all');
      applyCatalogFilters();
    });
    document.querySelector('.sort-products')?.addEventListener('change', (event) => {
      const grid = document.querySelector('.catalog-grid');
      const cards = [...grid.children];
      cards.sort((a, b) => {
        if (event.target.value === 'low') return Number(a.dataset.price) - Number(b.dataset.price);
        if (event.target.value === 'high') return Number(b.dataset.price) - Number(a.dataset.price);
        return 0;
      });
      cards.forEach(card => grid.appendChild(card));
    });
    applyCatalogFilters();
  }

  const renderCart = async () => {
    const cartItems = document.querySelector('.cart-items');
    if (!cartItems) return;
    let cart = getCart();
    const products = await getProducts();
    cart = cart.map(item => {
      const product = products.find(entry => entry.id === Number(item.id));
      if (!product) return null;
      return {
        ...item,
        name: product.name,
        price: product.price,
        regularPrice: product.regularPrice,
        image: product.colorImages?.[item.color] || item.image || product.image,
        category: product.category
      };
    }).filter(Boolean);
    saveCart(cart);
    const empty = document.querySelector('.cart-empty');
    const layout = document.querySelector('.cart-layout');
    if (!cart.length) {
      layout.hidden = true;
      empty.hidden = false;
    } else {
      layout.hidden = false;
      empty.hidden = true;
    }

    cartItems.innerHTML = cart.map((item, index) => `
      <article class="cart-item" data-index="${index}">
        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=90'">
        <div><h3>${item.name}</h3><small>Màu: ${({ Cream: 'Kem', Red: 'Đỏ', Peach: 'Đào' })[item.color] || item.color}</small></div>
        <div class="quantity-control"><button type="button" class="cart-minus">−</button><input value="${item.quantity}" min="1" max="99" aria-label="Số lượng"><button type="button" class="cart-plus">+</button></div>
        <button class="remove-item" type="button" aria-label="Xóa ${item.name}">×</button>
        <div class="cart-item-price"><strong>${formatPrice(item.price * item.quantity)}</strong></div>
      </article>`).join('');

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.querySelectorAll('.summary-subtotal').forEach(el => el.textContent = formatPrice(subtotal));
    document.querySelectorAll('.summary-total-value').forEach(el => el.textContent = formatPrice(subtotal));
    document.querySelector('.cart-title-count')?.replaceChildren(document.createTextNode(`(${cart.length})`));

    cartItems.querySelectorAll('.cart-item').forEach((row, index) => {
      row.querySelector('.cart-minus').addEventListener('click', () => changeQuantity(index, -1));
      row.querySelector('.cart-plus').addEventListener('click', () => changeQuantity(index, 1));
      row.querySelector('.remove-item').addEventListener('click', () => removeItem(index));
      row.querySelector('input').addEventListener('change', (event) => setQuantity(index, event.target.value));
    });
  };

  const changeQuantity = (index, delta) => {
    const cart = getCart();
    cart[index].quantity = Math.max(1, Math.min(99, cart[index].quantity + delta));
    saveCart(cart);
    renderCart();
  };

  const setQuantity = (index, value) => {
    const cart = getCart();
    cart[index].quantity = Math.max(1, Math.min(99, Number(value) || 1));
    saveCart(cart);
    renderCart();
  };

  const removeItem = (index) => {
    const cart = getCart();
    const removed = cart.splice(index, 1)[0];
    saveCart(cart);
    renderCart();
    toast(removed.name + ' đã được xóa');
  };

  renderCart();

  const checkoutItems = document.querySelector('.checkout-items');
  if (checkoutItems) {
    const cart = getCart();
    if (!cart.length) window.location.href = '/cart';
    getProducts().then(products => {
      const normalizedCart = cart.map(item => {
        const product = products.find(entry => entry.id === Number(item.id));
        return product ? { ...item, price: product.price, name: product.name, image: product.colorImages?.[item.color] || item.image || product.image } : null;
      }).filter(Boolean);
      checkoutItems.innerHTML = normalizedCart.map(item => `<div class="checkout-item"><img src="${item.image}" alt="${item.name}"><span>${item.name}<br><small>${item.quantity} × ${item.color}</small></span><strong>${formatPrice(item.price * item.quantity)}</strong></div>`).join('');
      const subtotal = normalizedCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      document.querySelectorAll('.summary-subtotal').forEach(el => el.textContent = formatPrice(subtotal));
      document.querySelectorAll('.summary-total-value').forEach(el => el.textContent = formatPrice(subtotal));
    });

    document.querySelector('#checkout-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      let valid = true;
      ['name', 'phone', 'address'].forEach(name => {
        const input = form.elements[name];
        const empty = !input.value.trim();
        input.classList.toggle('error-input', empty);
        if (empty) valid = false;
      });
      const phone = form.elements.phone.value.trim();
      if (!/^(0\d{9,10}|\+84\d{9,10})$/.test(phone.replace(/[\s.-]/g, ''))) {
        form.elements.phone.classList.add('error-input');
        valid = false;
      }
      if (!valid) {
        toast('Vui lòng nhập đầy đủ và đúng thông tin nhận hàng');
        form.querySelector('.error-input')?.focus();
        return;
      }
      try {
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: getCart() })
        });
        if (!response.ok) {
          toast('Không thể xác nhận giỏ hàng. Vui lòng thử lại.');
          return;
        }
        const result = await response.json();
        const orderCode = 'AQ' + String(Date.now()).slice(-8);
        localStorage.removeItem(CART_KEY);
        localStorage.setItem('aquora_last_order', orderCode);
        localStorage.setItem('aquora_last_order_total', String(result.total));
        window.location.href = '/success';
      } catch (_) {
        toast('Không thể kết nối máy chủ thanh toán');
      }
    });
  }

  const orderCode = document.querySelector('#order-code');
  if (orderCode) {
    orderCode.textContent = localStorage.getItem('aquora_last_order') || 'AQ' + String(Date.now()).slice(-8);
  }

  document.querySelector('.newsletter-form')?.addEventListener('submit', (event) => {
    event.preventEvent?.();
    event.preventDefault();
    toast('Cảm ơn bạn đã đăng ký nhận tin AQUORA');
    event.currentTarget.reset();
  });

  const heroColors = document.querySelectorAll('.hero-colors .color-dot');
  heroColors.forEach(button => {
    button.addEventListener('click', () => {
      heroColors.forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      const heroVisual = document.querySelector('.hero-visual');
      const tag = document.querySelector('.hero-product-tag strong');
      const color = button.dataset.color;
      const vietnameseColor = { Cream: 'Kem', Red: 'Đỏ', Peach: 'Đào' }[color] || color;
      if (heroVisual) {
        heroVisual.dataset.color = color;
        heroVisual.style.filter = 'none';
        const heroImage = heroVisual.querySelector('.hero-product-image');
        const heroImages = {
          Cream: '/images/Cozy Bear Christmas Thermos.png',
          Red: '/images/màu đỏ.webp',
          Peach: '/images/cam.webp'
        };
        if (heroImage && heroImages[color]) {
          heroImage.src = heroImages[color];
          heroImage.alt = `AQUORA Cozy Bear Thermos màu ${vietnameseColor}`;
        }
      }
      if (tag) tag.textContent = 'Cozy Bear · ' + vietnameseColor;
    });
  });

  const christmasBanner = document.querySelector('.christmas-banner');
  if (christmasBanner) {
    const start = Number(christmasBanner.dataset.start);
    const end = Number(christmasBanner.dataset.end);
    const countdown = christmasBanner.querySelector('.christmas-countdown');
    const updateCountdown = () => {
      const now = Date.now();
      const target = now < start ? start : end;
      let remaining = Math.max(0, target - now);
      if (now > end) remaining = 0;
      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      const values = { days, hours, minutes, seconds };
      Object.entries(values).forEach(([unit, value]) => {
        const element = countdown.querySelector(`[data-unit="${unit}"]`);
        if (element) element.textContent = String(value).padStart(2, '0');
      });
      if (now > end) countdown.classList.add('ended');
      else countdown.classList.toggle('started', now >= start);
    };
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  updateCartCount();
})();

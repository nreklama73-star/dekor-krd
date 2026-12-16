// DEKOR-KRD Shared Interactive Engine
document.addEventListener('DOMContentLoaded', () => {
  // 1. 3D Tilt & Laser Glow on Cards
  document.querySelectorAll('.tilt-card').forEach(card => {
    const glow = card.querySelector('.card-glow');
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y / rect.height) - 0.5) * -8;
      const rotateY = ((x / rect.width) - 0.5) * 8;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      if (glow) {
        glow.style.left = x + 'px';
        glow.style.top = y + 'px';
      }
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  // 2. Scroll Reveal
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // 3. Init service calculator if present
  if (typeof updateServiceCalc === 'function' && document.getElementById('calcType')) {
    updateServiceCalc();
  }
  // 4. Init goods calculator if present
  if (typeof updateGoodsCalc === 'function' && document.getElementById('goodsItem')) {
    updateGoodsCalc();
  }
});

// Gallery Filter
function filterGal(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.gal-item').forEach(item => {
    item.style.display = (cat === 'all' || item.getAttribute('data-cat') === cat) ? 'block' : 'none';
  });
}

// Lightbox
function openLightbox(el) {
  const img = el.tagName === 'IMG' ? el : el.querySelector('img');
  if (!img) return;
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  if (lb && lbImg) {
    lbImg.src = img.src;
    lb.style.display = 'flex';
  }
}

// Copy MAX Phone
function copyMax() {
  navigator.clipboard.writeText('+7 (927) 117-92-01');
  alert('Номер +7 (927) 117-92-01 скопирован для мессенджера MAX');
}

// Universal Service Calculator (with -15% First Client & Volume Discount)
function updateServiceCalc() {
  const sel = document.getElementById('calcType');
  if (!sel) return;
  const opt = sel.options[sel.selectedIndex];
  const rate = parseFloat(opt.value);
  const unit = opt.getAttribute('data-unit') || 'пог. м';
  const qtyLabel = document.getElementById('qtyLabel');
  if (qtyLabel) qtyLabel.textContent = 'Объём (' + unit + ')';

  const qty = Math.max(1, parseFloat(document.getElementById('calcQty').value) || 0);
  const mult = parseFloat(document.getElementById('calcUrgent')?.value || '1');
  const fileFee = parseFloat(document.getElementById('calcFile')?.value || '0');
  const isFirst = document.getElementById('firstClient')?.checked || false;

  let raw = rate * qty * mult + fileFee;
  let notes = [];

  if (unit === 'пог. м' && qty >= 500) {
    raw *= 0.9;
    notes.push('опт −10% от 500 пог. м');
  } else if (unit === 'кв. м' && qty >= 30) {
    raw *= 0.9;
    notes.push('объём −10% от 30 м²');
  }

  if (isFirst) {
    raw *= 0.85;
    notes.push('скидка −15% первому клиенту');
  }

  const total = Math.round(raw);
  document.getElementById('calcTotal').textContent = total.toLocaleString('ru-RU') + ' ₽';
  const noteEl = document.getElementById('discountNote');
  if (noteEl) {
    noteEl.textContent = notes.length ? ('Применено: ' + notes.join(' + ')) : 'Базовый тариф цеха';
  }

  const tgLink = document.getElementById('tgCalcLink');
  if (tgLink) {
    const pageTitle = document.title.split('—')[0].trim();
    const msg = encodeURIComponent(`Здравствуйте! Заявка со страницы «${pageTitle}»: ${opt.text}, объём ${qty} ${unit}, расчёт ~${total.toLocaleString('ru-RU')} ₽.`);
    tgLink.href = `https://t.me/+79271179201?text=${msg}`;
  }
}

// Universal Goods Calculator (with 10+ pcs Wholesale Discount & -15% First Order)
function updateGoodsCalc() {
  const sel = document.getElementById('goodsItem');
  if (!sel) return;
  const opt = sel.options[sel.selectedIndex];
  const price = parseFloat(opt.value);
  const qty = Math.max(1, parseInt(document.getElementById('goodsQty').value, 10) || 1);
  const engrave = document.getElementById('goodsEngrave')?.checked ? (150 * qty) : 0;
  const isFirst = document.getElementById('firstClientGoods')?.checked || false;

  let raw = price * qty + engrave;
  let notes = [];

  if (qty >= 10) {
    raw *= 0.88;
    notes.push('оптовая скидка −12% от 10 шт.');
  }
  if (isFirst) {
    raw *= 0.85;
    notes.push('скидка −15% на первый заказ');
  }

  const total = Math.round(raw);
  document.getElementById('goodsTotal').textContent = total.toLocaleString('ru-RU') + ' ₽';
  const noteEl = document.getElementById('goodsNote');
  if (noteEl) {
    noteEl.textContent = notes.length ? ('Применено: ' + notes.join(' + ')) : 'Розничная цена (от 10 шт. действует оптовая скидка)';
  }

  const tgLink = document.getElementById('tgGoodsLink');
  if (tgLink) {
    const msg = encodeURIComponent(`Здравствуйте! Заказ товара DEKOR-KRD: ${opt.text}, количество ${qty} шт., сумма ~${total.toLocaleString('ru-RU')} ₽.`);
    tgLink.href = `https://t.me/+79271179201?text=${msg}`;
  }
}

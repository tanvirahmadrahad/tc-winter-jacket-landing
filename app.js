const HERO_DATA = {
  white: {
    front: 'assets/studio3d_white.png',
    back: 'assets/white_back_3d.jpg',
    model: 'assets/model_white.jpg',
    cap: 'White BOSS • Full Back View',
    label: 'White BOSS',
  },
  black: {
    front: 'assets/studio3d_black.png',
    back: 'assets/black_back_cutout.png',
    model: 'assets/model_white.jpg',
    cap: 'Black 3-Stripe • Warm Tan Inner Collar',
    label: 'Black 3-Stripe',
  },
  beige: {
    front: 'assets/studio3d_beige.png',
    back: 'assets/beige_back_cutout.png',
    model: 'assets/model_beige.jpg',
    cap: 'Beige 3-Stripe • Royal Contrast Series',
    label: 'Beige 3-Stripe',
  },
  olive: {
    front: 'assets/studio3d_olive.png',
    back: 'assets/olive_back_fullres_cutout.png',
    model: 'assets/model_olive.jpg',
    cap: 'Olive 3-Stripe • Outdoor Series',
    label: 'Olive 3-Stripe',
  },
};

const DETAIL_TABS = {
  white: 'assets/editorial_split_01_white_boss.png',
  black: 'assets/editorial_split_02_black.png',
  beige: 'assets/editorial_split_03_beige.png',
  olive: 'assets/editorial_split_04_olive.png',
};

let currentHeroColor = 'white';
let currentHeroView = 'front';
let currentDetailColor = 'white';

const heroMainImg = document.getElementById('heroMainImg');
const heroCaption = document.getElementById('heroCaption');

function renderHeroImage() {
  const item = HERO_DATA[currentHeroColor];
  heroMainImg.src = item[currentHeroView];
  const viewText =
    currentHeroView === 'front'
      ? '3D Front View'
      : currentHeroView === 'model'
        ? 'Model View'
        : currentHeroColor === 'white'
          ? 'Full Back View'
          : 'Reverse Black Side';
  heroCaption.textContent = `${item.label} • ${viewText}`;
}

// Hero Swatches
document.querySelectorAll('#heroSwatches .swatch-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#heroSwatches .swatch-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentHeroColor = btn.dataset.color;
    renderHeroImage();
  });
});

// Hero Front / Back Toggle
document.querySelectorAll('#viewToggle .vt-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#viewToggle .vt-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentHeroView = btn.dataset.view;
    renderHeroImage();
  });
});

// Detail Tabs + Direct Order Button
const detailStageImg = document.getElementById('detailStageImg');
const orderThisColorBtn = document.getElementById('orderThisColorBtn');

document.querySelectorAll('#detailTabs .tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#detailTabs .tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentDetailColor = btn.dataset.tab;
    detailStageImg.src = DETAIL_TABS[currentDetailColor];
    orderThisColorBtn.textContent = `এই কালারটি (${HERO_DATA[currentDetailColor].label}) অর্ডার করুন`;
  });
});

window.v1HasCustomQty = false;

orderThisColorBtn.addEventListener('click', () => {
  const chosenId = currentDetailColor;
  document.querySelectorAll('#variantList .variant-item').forEach((item) => {
    const qtyEl = item.querySelector('.qty-val');
    if (!window.v1HasCustomQty) {
      qtyEl.textContent = item.dataset.id === chosenId ? '1' : '0';
    } else if (item.dataset.id === chosenId && parseInt(qtyEl.textContent, 10) === 0) {
      qtyEl.textContent = '1';
    }
  });
  updateSummary();
  const listEl = document.getElementById('sumItemsList');
  if (listEl) {
    const lines = [];
    document.querySelectorAll('#variantList .variant-item').forEach((item) => {
      const qty = parseInt(item.querySelector('.qty-val').textContent, 10);
      const size = item.querySelector('.v-size')?.value || 'L';
      const name = item.querySelector('.v-name').textContent;
      const price = parseInt(item.dataset.price, 10);
      item.classList.toggle('active-var', qty > 0);
      if (qty > 0) lines.push(`<div><span>${name} (${size}) × ${qty}</span><strong>${formatBDT(qty * price)}</strong></div>`);
    });
    listEl.innerHTML = lines.length ? lines.join('') : '<div>কোনো জ্যাকেট সিলেক্ট করা হয়নি</div>';
  }
  document.getElementById('variantErr')?.classList.remove('show');
  if (typeof window.showV1PickToast === 'function') {
    window.showV1PickToast(`✓ ${HERO_DATA[chosenId].label} সিলেক্ট করা হয়েছে`);
  }
  document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
});

// Countdown Timer
let remainingSeconds = 5 * 3600 + 42 * 60 + 18;
const timerEl = document.getElementById('offerTimer');
setInterval(() => {
  if (remainingSeconds > 0) remainingSeconds--;
  const h = String(Math.floor(remainingSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(remainingSeconds % 60).padStart(2, '0');
  if (timerEl) timerEl.textContent = `${h}:${m}:${s}`;
}, 1000);

// Checkout Calculator (Consistent Bengali Numerals)
function formatBDT(num) {
  return '৳ ' + Number(num).toLocaleString('bn-BD');
}

function updateSummary() {
  let totalQty = 0;
  let subtotal = 0;
  document.querySelectorAll('#variantList .variant-item').forEach((item) => {
    const qty = parseInt(item.querySelector('.qty-val').textContent, 10);
    const price = parseInt(item.dataset.price, 10);
    totalQty += qty;
    subtotal += qty * price;
  });

  const discount = totalQty >= 2 ? 200 : 0;
  const delInput = document.querySelector('input[name="delivery"]:checked');
  const delivery = totalQty > 0 && delInput ? parseInt(delInput.value, 10) : 0;
  const grandTotal = Math.max(0, subtotal - discount + delivery);

  document.getElementById('sumQty').textContent = totalQty.toLocaleString('bn-BD');
  document.getElementById('sumSub').textContent = formatBDT(subtotal);
  document.getElementById('discountRow').style.display = discount > 0 ? 'flex' : 'none';
  document.getElementById('sumDel').textContent = formatBDT(delivery);
  document.getElementById('sumTotal').textContent = formatBDT(grandTotal);
  document.getElementById('placeOrderBtn').textContent = `অর্ডার কনফার্ম করুন — ${formatBDT(grandTotal)}`;

  const msbPrice = document.querySelector('.mobile-sticky-bar .msb-price');
  if (msbPrice) {
    msbPrice.textContent = totalQty > 0 ? formatBDT(grandTotal) : '৳ ২,২০০';
  }

  const nudgeEl = document.getElementById('comboNudge');
  if (nudgeEl) {
    if (totalQty >= 2) {
      nudgeEl.className = 'combo-nudge applied';
      nudgeEl.textContent = '🎉 অভিনন্দন! ২+ জ্যাকেট নেওয়ায় ৳ ২০০ কম্বো ডিসকাউন্ট অ্যাপ্লাই হয়েছে!';
    } else if (totalQty === 1) {
      nudgeEl.className = 'combo-nudge';
      nudgeEl.textContent = '🔥 আর মাত্র ১টি জ্যাকেট যোগ করলেই পাচ্ছেন ৳ ২০০ কম্বো ডিসকাউন্ট!';
    } else {
      nudgeEl.className = 'combo-nudge';
      nudgeEl.textContent = 'কম্বো অফার: ২+ জ্যাকেট একসাথে নিলেই ৳ ২০০ ডিসকাউন্ট!';
    }
  }
}

document.querySelectorAll('#variantList .variant-item').forEach((item) => {
  const valEl = item.querySelector('.qty-val');
  item.querySelector('.minus').addEventListener('click', () => {
    window.v1HasCustomQty = true;
    const cur = parseInt(valEl.textContent, 10);
    if (cur > 0) {
      valEl.textContent = cur - 1;
      updateSummary();
    }
  });
  item.querySelector('.plus').addEventListener('click', () => {
    window.v1HasCustomQty = true;
    const cur = parseInt(valEl.textContent, 10);
    valEl.textContent = cur + 1;
    updateSummary();
  });
});

document.querySelectorAll('input[name="delivery"]').forEach((r) => {
  r.addEventListener('change', updateSummary);
});

// Order Submit -> Save to SQLite via /api/orders
const modal = document.getElementById('confirmModal');
document.getElementById('orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const items = [];
  let totalQty = 0;
  let subtotal = 0;
  document.querySelectorAll('#variantList .variant-item').forEach((item) => {
    const qty = parseInt(item.querySelector('.qty-val').textContent, 10);
    const price = parseInt(item.dataset.price, 10);
    if (qty > 0) {
      const szEl = item.querySelector('.v-size');
      const sz = szEl ? szEl.value : 'L';
      items.push({ id: item.dataset.id, name: item.querySelector('.v-name').textContent, size: sz, qty, price });
      totalQty += qty;
      subtotal += qty * price;
    }
  });

  if (typeof window.validateV1OrderForm === 'function') {
    if (!window.validateV1OrderForm()) return;
  }
  if (typeof window.cancelV1IncompleteTimer === 'function') {
    window.cancelV1IncompleteTimer();
  }

  const discount = totalQty >= 2 ? 200 : 0;
  const delivery = parseInt(document.querySelector('input[name="delivery"]:checked').value, 10);
  const grandTotal = Math.max(0, subtotal - discount + delivery);

  const phone = document.getElementById('custPhone').value.trim();

  const divVal = document.getElementById('custDivision')?.value || '';
  const distVal = document.getElementById('custDistrict')?.value || '';
  const thanaVal = document.getElementById('custThana')?.value.trim() || '';
  const altPhone = document.getElementById('custAltPhone')?.value.trim() || '';
  const noteVal = document.getElementById('custNote')?.value.trim() || '';
  const streetVal = document.getElementById('custAddress').value.trim();

  const fullAddress = `${streetVal}, ${thanaVal}, ${distVal}, ${divVal}` +
    (altPhone ? ` | বিকল্প: ${altPhone}` : '') +
    (noteVal ? ` | নোট: ${noteVal}` : '');

  const sizeSummary = items.map((it) => `${it.name} (${it.size} × ${it.qty})`).join(', ');
  const sizeLabel = [...new Set(items.map((it) => it.size))].join('/') || 'L';
  const payload = {
    customer_name: document.getElementById('custName').value.trim(),
    phone,
    alt_phone: altPhone,
    district: distVal,
    shipping_address: `${streetVal}, ${thanaVal}, ${distVal}, ${divVal}`,
    note: noteVal,
    address: fullAddress,
    size: sizeLabel,
    items,
    total_qty: totalQty,
    subtotal,
    discount,
    delivery,
    total: grandTotal,
  };

  let orderId = '';
  const submitBtn = document.getElementById('placeOrderBtn');
  const origBtnText = submitBtn ? submitBtn.textContent : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'অর্ডার জমা হচ্ছে...';
  }

  try {
    const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const isMainDomain = window.location.hostname.includes('trendandcomfort.com');
    const endpoint = isMainDomain ? 'submit-order.php' : (isLocalHost ? '/api/orders' : '');

    if (endpoint) {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const result = await res.json();
        if (result && (result.invoice_id || result.id)) {
          orderId = `#${result.invoice_id || result.id}`;
        }
      }
    }
  } catch (err) {
    // Graceful fallback if network hiccups; confirmation + WhatsApp handoff stays intact
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = origBtnText;
    }
  }

  if (!orderId) {
    orderId = `#TC-${Math.floor(100000 + Math.random() * 900000)}`;
  }

  window.v1LastIncompleteKey = '';

  trackMetaEvent('Purchase', {
    value: grandTotal,
    currency: 'BDT',
    num_items: totalQty,
    content_type: 'product',
    contents: items.map((it) => ({ id: it.id, quantity: it.qty, item_price: it.price })),
  });

  const delEta = delivery === 70 ? 'ঢাকার ভেতরে (২৪–৪৮ ঘণ্টা)' : 'ঢাকার বাইরে (২–৩ দিন)';
  document.getElementById('modalSummary').textContent =
    `অর্ডার ${orderId} নিশ্চিত হয়েছে — শীঘ্রই আমাদের টিম কনফার্মেশন কল দেবে।`;

  const receiptBox = document.getElementById('receiptBox');
  const receiptHtml = `
    <div><strong>অর্ডার আইডি:</strong> ${orderId}</div>
    <div><strong>ক্রেতা:</strong> ${payload.customer_name} (${payload.phone}${altPhone ? ', বিকল্প: ' + altPhone : ''})</div>
    <div><strong>ঠিকানা:</strong> ${streetVal}, ${thanaVal}, ${distVal}, ${divVal}</div>
    <div><strong>প্রোডাক্ট:</strong> ${sizeSummary}</div>
    <div><strong>ডেলিভারি:</strong> ${delEta} — ${formatBDT(delivery)}</div>
    ${discount > 0 ? `<div><strong>কম্বো ডিসকাউন্ট:</strong> - ${formatBDT(discount)}</div>` : ''}
    <div><strong>সর্বমোট (COD):</strong> <strong>${formatBDT(grandTotal)}</strong></div>
    ${noteVal ? `<div><strong>অর্ডার নোট:</strong> ${noteVal}</div>` : ''}
  `;
  if (receiptBox) receiptBox.innerHTML = receiptHtml;

  const waText = [
    `নতুন অর্ডার ${orderId} (T&C):`,
    `নাম: ${payload.customer_name}`,
    `মোবাইল: ${payload.phone}${altPhone ? ' | বিকল্প: ' + altPhone : ''}`,
    `ঠিকানা: ${streetVal}, ${thanaVal}, ${distVal}, ${divVal}`,
    `প্রোডাক্ট: ${sizeSummary}`,
    `সাবটোটাল: ${formatBDT(subtotal)}`,
    discount > 0 ? `কম্বো ডিসকাউন্ট: - ${formatBDT(discount)}` : '',
    `ডেলিভারি (${delEta}): ${formatBDT(delivery)}`,
    `সর্বমোট: ${formatBDT(grandTotal)} (ক্যাশ অন ডেলিভারি)`,
    noteVal ? `নোট: ${noteVal}` : '',
  ].filter(Boolean).join('\n');

  const waHref = `https://wa.me/8801773355222?text=${encodeURIComponent(waText)}`;
  const waBtn = document.getElementById('modalWaBtn');
  if (waBtn) waBtn.href = waHref;
  window.v1LastOrderText = waText;

  try {
    localStorage.setItem('tc_v1_last_order', JSON.stringify({
      orderId,
      summaryText: document.getElementById('modalSummary').textContent,
      receiptHtml,
      waText,
      waHref,
      total: formatBDT(grandTotal),
    }));
    if (typeof window.renderSavedV1Order === 'function') window.renderSavedV1Order();
  } catch (err) { /* ignore storage restrictions */ }

  modal.style.display = 'flex';
  e.target.reset();
  const divSel = document.getElementById('custDivision');
  if (divSel) divSel.dispatchEvent(new Event('change'));
  if (typeof window.resetV1OrderState === 'function') window.resetV1OrderState();
});

document.getElementById('closeModal').addEventListener('click', () => {
  modal.style.display = 'none';
});

updateSummary();

// Bangladesh 8 Divisions & 64 Districts
const BD_LOCATIONS = {
  "ঢাকা": ["ঢাকা", "গাজীপুর", "নারায়ণগঞ্জ", "টাঙ্গাইল", "কিশোরগঞ্জ", "মানিকগঞ্জ", "মুন্সিগঞ্জ", "নরসিংদী", "ফরিদপুর", "গোপালগঞ্জ", "মাদারীপুর", "রাজবাড়ী", "শরীয়তপুর"],
  "চট্টগ্রাম": ["চট্টগ্রাম", "কক্সবাজার", "কুমিল্লা", "ব্রাহ্মণবাড়িয়া", "চাঁদপুর", "ফেনী", "লক্ষ্মীপুর", "নোয়াখালী", "বান্দরবান", "খাগড়াছড়ি", "রাঙ্গামাটি"],
  "রাজশাহী": ["রাজশাহী", "বগুড়া", "পাবনা", "সিরাজগঞ্জ", "নাটোর", "নওগাঁ", "চাঁপাইনবাবগঞ্জ", "জয়পুরহাট"],
  "খুলনা": ["খুলনা", "যশোর", "সাতক্ষীরা", "বাগেরহাট", "ঝিনাইদহ", "কুষ্টিয়া", "মাগুরা", "মেহেরপুর", "নড়াইল", "চুয়াডাঙ্গা"],
  "সিলেট": ["সিলেট", "মৌলভীবাজার", "হবিগঞ্জ", "সুনামগঞ্জ"],
  "বরিশাল": ["বরিশাল", "পটুয়াখালী", "ভোলা", "পিরোজপুর", "বরগুনা", "ঝালকাঠি"],
  "রংপুর": ["রংপুর", "দিনাজপুর", "কুড়িগ্রাম", "গাইবান্ধা", "নীলফামারী", "লালমনিরহাট", "ঠাকুরগাঁও", "পঞ্চগড়"],
  "ময়মনসিংহ": ["ময়মনসিংহ", "জামালপুর", "নেত্রকোণা", "শেরপুর"]
};

const divSel = document.getElementById('custDivision');
const distSel = document.getElementById('custDistrict');

if (divSel && distSel) {
  Object.keys(BD_LOCATIONS).forEach((d) => {
    const opt = document.createElement('option');
    opt.value = d;
    opt.textContent = d;
    divSel.appendChild(opt);
  });

  function populateDistricts(division) {
    distSel.innerHTML = '';
    (BD_LOCATIONS[division] || []).forEach((dist) => {
      const opt = document.createElement('option');
      opt.value = dist;
      opt.textContent = dist;
      distSel.appendChild(opt);
    });
    syncDeliveryByDistrict();
  }

  function syncDeliveryByDistrict() {
    const isDhaka = distSel.value === 'ঢাকা';
    const targetVal = isDhaka ? '70' : '120';
    const radio = document.querySelector(`input[name="delivery"][value="${targetVal}"]`);
    if (radio) {
      radio.checked = true;
      updateSummary();
    }
  }

  divSel.addEventListener('change', () => populateDistricts(divSel.value));
  distSel.addEventListener('change', syncDeliveryByDistrict);
  populateDistricts('ঢাকা');
}

// Full-Screen Image Lightbox (Zoom on Click)
(function initLightbox() {
  const style = document.createElement('style');
  style.textContent = `
    .hero-card img, .detail-stage img { cursor: zoom-in; }
    #tcLightbox {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.92);
      display: none; align-items: center; justify-content: center;
      z-index: 9999; padding: 20px; cursor: zoom-out;
    }
    #tcLightbox img { max-width: 95vw; max-height: 92vh; object-fit: contain; border-radius: 12px; }
    #tcLightboxClose {
      position: absolute; top: 18px; right: 24px; background: #fff; color: #0f172a;
      border: none; width: 40px; height: 40px; border-radius: 50%; font-size: 20px;
      font-weight: 800; cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  const lb = document.createElement('div');
  lb.id = 'tcLightbox';
  lb.innerHTML = '<button id="tcLightboxClose" type="button">✕</button><img id="tcLightboxImg" src="" alt="Zoom" />';
  document.body.appendChild(lb);

  const lbImg = document.getElementById('tcLightboxImg');
  document.addEventListener('click', (e) => {
    if (e.target.matches('.hero-card img, .detail-stage img')) {
      lbImg.src = e.target.src;
      lb.style.display = 'flex';
    }
  });
  lb.addEventListener('click', (e) => {
    if (e.target === lb || e.target.id === 'tcLightboxClose') lb.style.display = 'none';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') lb.style.display = 'none';
  });
})();

// Step-by-Step Review Auto-Carousel (1 card slides out, 1 card slides in every 3.5s)
(function initReviewCarousel() {
  const track = document.querySelector('.rev-track');
  if (!track) return;
  const cards = track.querySelectorAll('.review-card');
  const totalUnique = Math.floor(cards.length / 2) || cards.length;
  let idx = 0;
  setInterval(() => {
    idx++;
    const step = (cards[0].offsetWidth || 340) + 20;
    track.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    track.style.transform = `translateX(-${idx * step}px)`;
    if (idx >= totalUnique) {
      setTimeout(() => {
        track.style.transition = 'none';
        idx = 0;
        track.style.transform = 'translateX(0)';
      }, 560);
    }
  }, 3500);
})();

// Update summary itemized list + 1-click WhatsApp Order
(function initCheckoutUpgrades() {
  const listEl = document.getElementById('sumItemsList');
  const waBtn = document.getElementById('waOrderBtn');
  if (!listEl || !waBtn) return;

  function refreshItemsList() {
    const lines = [];
    document.querySelectorAll('#variantList .variant-item').forEach((item) => {
      const qty = parseInt(item.querySelector('.qty-val').textContent, 10);
      const size = item.querySelector('.v-size')?.value || 'L';
      const name = item.querySelector('.v-name').textContent;
      const price = parseInt(item.dataset.price, 10);
      item.classList.toggle('active-var', qty > 0);
      if (qty > 0) {
        lines.push(`<div><span>${name} (${size}) × ${qty}</span><strong>${formatBDT(qty * price)}</strong></div>`);
      }
    });
    listEl.innerHTML = lines.length ? lines.join('') : '<div>কোনো জ্যাকেট সিলেক্ট করা হয়নি</div>';
  }

  document.querySelectorAll('#variantList .v-size, #variantList .qty-btn').forEach((el) => {
    el.addEventListener('change', refreshItemsList);
    el.addEventListener('click', () => setTimeout(refreshItemsList, 0));
  });
  refreshItemsList();

  waBtn.addEventListener('click', () => {
    if (typeof window.validateV1OrderForm === 'function' && !window.validateV1OrderForm()) return;
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const divVal = document.getElementById('custDivision')?.value || '';
    const distVal = document.getElementById('custDistrict')?.value || '';
    const thanaVal = document.getElementById('custThana')?.value.trim() || '';
    const altPhone = document.getElementById('custAltPhone')?.value.trim() || '';
    const noteVal = document.getElementById('custNote')?.value.trim() || '';
    const addr = document.getElementById('custAddress').value.trim();
    const items = [];
    let totalQty = 0;
    let subtotal = 0;
    document.querySelectorAll('#variantList .variant-item').forEach((item) => {
      const qty = parseInt(item.querySelector('.qty-val').textContent, 10);
      const price = parseInt(item.dataset.price, 10);
      if (qty > 0) {
        const size = item.querySelector('.v-size')?.value || 'L';
        items.push(`${item.querySelector('.v-name').textContent} (${size} × ${qty})`);
        totalQty += qty;
        subtotal += qty * price;
      }
    });
    if (!items.length) {
      if (typeof window.showV1VariantError === 'function') window.showV1VariantError();
      return;
    }
    const discount = totalQty >= 2 ? 200 : 0;
    const delVal = parseInt(document.querySelector('input[name="delivery"]:checked')?.value || '70', 10);
    const delEta = delVal === 70 ? 'ঢাকার ভেতরে (২৪–৪৮ ঘণ্টা)' : 'ঢাকার বাইরে (২–৩ দিন)';
    const grandTotal = Math.max(0, subtotal - discount + delVal);
    const msg = [
      `নতুন অর্ডার (T&C):`,
      `নাম: ${name}`,
      `মোবাইল: ${phone}${altPhone ? ' | বিকল্প: ' + altPhone : ''}`,
      `ঠিকানা: ${addr}, ${thanaVal}, ${distVal}, ${divVal}`,
      `প্রোডাক্ট: ${items.join(', ')}`,
      `সাবটোটাল: ${formatBDT(subtotal)}`,
      discount > 0 ? `কম্বো ডিসকাউন্ট: - ${formatBDT(discount)}` : '',
      `ডেলিভারি (${delEta}): ${formatBDT(delVal)}`,
      `সর্বমোট: ${formatBDT(grandTotal)} (ক্যাশ অন ডেলিভারি)`,
      noteVal ? `নোট: ${noteVal}` : '',
    ].filter(Boolean).join('\n');
    trackMetaEvent('InitiateCheckout', { currency: 'BDT', value: grandTotal, num_items: totalQty });
    if (window.location.hostname.includes('trendandcomfort.com')) {
      if (typeof window.cancelV1IncompleteTimer === 'function') window.cancelV1IncompleteTimer();
      const waItems = [];
      document.querySelectorAll('#variantList .variant-item').forEach((item) => {
        const q = parseInt(item.querySelector('.qty-val').textContent, 10);
        if (q > 0) waItems.push({ id: item.dataset.id, name: item.querySelector('.v-name').textContent, size: item.querySelector('.v-size')?.value || 'L', qty: q, price: parseInt(item.dataset.price, 10) });
      });
      fetch('submit-order.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          customer_name: name,
          phone,
          alt_phone: altPhone,
          district: distVal,
          shipping_address: `${addr}, ${thanaVal}, ${distVal}, ${divVal}`,
          note: noteVal,
          address: `${addr}, ${thanaVal}, ${distVal}, ${divVal}`,
          items: waItems,
          delivery: delVal,
        }),
      }).catch(() => {});
    }
    window.open(`https://wa.me/8801773355222?text=${encodeURIComponent(msg)}`, '_blank');
  });
})();

// 1-Tap Call Button & Live Social Proof Order Toast
(function initExtras() {
  const callBtn = document.createElement('a');
  callBtn.href = 'tel:+8801773355222';
  callBtn.className = 'call-float';
  callBtn.textContent = '📞 কল করুন';
  document.body.appendChild(callBtn);

  const toast = document.createElement('div');
  toast.id = 'tcOrderToast';
  document.body.appendChild(toast);

  const sampleOrders = [
    'তানভীর (মিরপুর-১০, ঢাকা) এইমাত্র White BOSS অর্ডার করেছেন',
    'রাফিউল (উত্তরা, ঢাকা) এইমাত্র ২টি জ্যাকেট কম্বো অর্ডার করেছেন',
    'সাকিব (ধানমন্ডি, ঢাকা) এইমাত্র Olive Twin অর্ডার করেছেন',
    'মাহমুদুল (মোহাম্মদপুর, ঢাকা) এইমাত্র Beige Twin অর্ডার করেছেন',
  ];
  let ti = 0;
  setInterval(() => {
    toast.textContent = '✅ ' + sampleOrders[ti % sampleOrders.length];
    toast.style.display = 'block';
    ti++;
    setTimeout(() => { toast.style.display = 'none'; }, 4500);
  }, 16000);
})();

// ==========================================
// META PIXEL & BD AD CONVERSION HELPERS
// ==========================================
// এখানে আপনার Meta Pixel ID (যেমন '123456789012345') বসালে অটোমেটিক PageView, ViewContent, InitiateCheckout ও Purchase ইভেন্ট ট্র্যাক হবে
const META_PIXEL_ID = '';

(function initMetaPixel() {
  if (!META_PIXEL_ID || typeof window.fbq === 'function') return;
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');
})();

function trackMetaEvent(eventName, params = {}) {
  if (typeof window.fbq === 'function') {
    window.fbq('track', eventName, params);
  }
}

(function initAdConversionPolish() {
  trackMetaEvent('ViewContent', {
    content_name: 'T&C Winter Jacket Collection',
    content_type: 'product_group',
    value: 2200,
    currency: 'BDT',
  });

  // Track InitiateCheckout once when user starts filling order form or clicks submit
  let checkoutTracked = false;
  const orderForm = document.getElementById('orderForm');
  if (orderForm) {
    orderForm.addEventListener('focusin', () => {
      if (!checkoutTracked) {
        checkoutTracked = true;
        trackMetaEvent('InitiateCheckout', { currency: 'BDT', value: 2200 });
      }
    }, { once: true });
  }

  // Normalize Bangladeshi phone inputs (+880, 880, spaces, dashes, Bengali digits ০-৯)
  function normalizeBdPhone(raw) {
    const bnMap = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    let v = (raw || '').replace(/[০-৯]/g, (d) => bnMap[d]);
    v = v.replace(/[\s\-()]/g, '');
    if (v.startsWith('+880')) v = '0' + v.slice(4);
    else if (v.startsWith('880')) v = '0' + v.slice(3);
    return v;
  }

  ['custPhone', 'custAltPhone'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => {
      const cleaned = normalizeBdPhone(el.value);
      if (cleaned !== el.value) el.value = cleaned;
    });
  });

  if (orderForm) {
    orderForm.addEventListener('submit', () => {
      ['custPhone', 'custAltPhone'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = normalizeBdPhone(el.value);
      });
    }, { capture: true });
  }

  // Real-time Pre-Submit Inline Validation (no native alert() popups)
  function setFieldState(inputEl, msgEl, state, text) {
    if (!inputEl || !msgEl) return;
    inputEl.classList.remove('is-invalid', 'is-valid');
    msgEl.className = 'field-msg';
    msgEl.textContent = text || '';
    if (state === 'err') {
      inputEl.classList.add('is-invalid');
      msgEl.classList.add('err');
    } else if (state === 'hint') {
      msgEl.classList.add('hint');
    } else if (state === 'ok') {
      inputEl.classList.add('is-valid');
      msgEl.classList.add('ok');
    }
  }

  function checkVariantQty(scrollOnError) {
    let q = 0;
    document.querySelectorAll('#variantList .qty-val').forEach((el) => {
      q += parseInt(el.textContent, 10) || 0;
    });
    const errEl = document.getElementById('variantErr');
    if (errEl) {
      errEl.classList.toggle('show', q < 1);
      if (q < 1 && scrollOnError) {
        document.getElementById('variantList')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    return q >= 1;
  }

  window.showV1VariantError = function () {
    checkVariantQty(true);
  };

  function validateBdPhoneInput(inputId, msgId, required, mode) {
    const el = document.getElementById(inputId);
    const msgEl = document.getElementById(msgId);
    if (!el || !msgEl) return true;
    const raw = el.value.trim();
    const v = normalizeBdPhone(raw);
    const isTransientIntl = mode === 'input' && (raw === '+' || raw === '+8' || raw === '+88' || raw === '8' || raw === '88');

    if (!v) {
      if (required && mode !== 'input') {
        setFieldState(el, msgEl, 'err', 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)');
        return false;
      }
      setFieldState(el, msgEl, '', '');
      return !required;
    }

    if (isTransientIntl) {
      setFieldState(el, msgEl, 'hint', 'বাকি নম্বর লিখুন (01 দিয়ে শুরু করে মোট ১১ ডিজিট)');
      return false;
    }

    if (/[^0-9]/.test(v)) {
      setFieldState(el, msgEl, 'err', 'শুধুমাত্র ইংরেজি বা বাংলা সংখ্যা ব্যবহার করুন (যেমন: 017XXXXXXXX)');
      return false;
    }

    if ((v.length === 1 && v !== '0') || (v.length >= 2 && !/^01[3-9]/.test(v))) {
      setFieldState(el, msgEl, 'err', 'নম্বর 013–019 দিয়ে শুরু হতে হবে (যেমন: 017XXXXXXXX)');
      return false;
    }

    if (v.length > 11) {
      setFieldState(el, msgEl, 'err', `১১ ডিজিটের বেশি হয়েছে (${v.length} ডিজিট) — সঠিক ১১ ডিজিট দিন`);
      return false;
    }

    if (v.length < 11) {
      if (mode === 'input') {
        setFieldState(el, msgEl, 'hint', `আরও ${11 - v.length}টি সংখ্যা দিন (মোট ১১ ডিজিট লাগবে)`);
      } else {
        setFieldState(el, msgEl, 'err', `সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন — আর ${11 - v.length}টি সংখ্যা বাকি`);
      }
      return false;
    }

    setFieldState(el, msgEl, 'ok', `✓ সঠিক মোবাইল নম্বর (${v})`);
    return true;
  }

  function validateTextField(inputId, msgId, minLen, errText, mode) {
    const el = document.getElementById(inputId);
    const msgEl = document.getElementById(msgId);
    if (!el || !msgEl) return true;
    const val = el.value.trim();
    if (val.length >= minLen) {
      setFieldState(el, msgEl, mode === 'submit' || val.length >= minLen ? 'ok' : '', '');
      if (mode === 'input') msgEl.className = 'field-msg';
      return true;
    }
    if (mode === 'input' && val.length === 0) {
      setFieldState(el, msgEl, '', '');
      return false;
    }
    if (mode !== 'input') {
      setFieldState(el, msgEl, 'err', errText);
    }
    return false;
  }

  const nameEl = document.getElementById('custName');
  const phoneEl = document.getElementById('custPhone');
  const altEl = document.getElementById('custAltPhone');
  const thanaEl = document.getElementById('custThana');
  const addrEl = document.getElementById('custAddress');

  nameEl?.addEventListener('blur', () => validateTextField('custName', 'errCustName', 2, 'অনুগ্রহ করে আপনার নাম লিখুন', 'blur'));
  nameEl?.addEventListener('input', () => validateTextField('custName', 'errCustName', 2, 'অনুগ্রহ করে আপনার নাম লিখুন', 'input'));

  phoneEl?.addEventListener('input', () => {
    validateBdPhoneInput('custPhone', 'errCustPhone', true, 'input');
    scheduleIncompleteCapture();
  });
  phoneEl?.addEventListener('blur', () => {
    validateBdPhoneInput('custPhone', 'errCustPhone', true, 'blur');
    scheduleIncompleteCapture();
  });
  nameEl?.addEventListener('blur', scheduleIncompleteCapture);
  addrEl?.addEventListener('blur', scheduleIncompleteCapture);

  let incompleteTimer = null;
  window.cancelV1IncompleteTimer = function () {
    clearTimeout(incompleteTimer);
  };
  function scheduleIncompleteCapture() {
    if (!window.location.hostname.includes('trendandcomfort.com')) return;
    clearTimeout(incompleteTimer);
    incompleteTimer = setTimeout(() => {
      const rawPhone = phoneEl ? normalizeBdPhone(phoneEl.value) : '';
      if (!/^01[3-9]\d{8}$/.test(rawPhone)) return;
      const items = [];
      let delVal = parseInt(document.querySelector('input[name="delivery"]:checked')?.value || '70', 10);
      document.querySelectorAll('#variantList .variant-item').forEach((item) => {
        const qty = parseInt(item.querySelector('.qty-val')?.textContent || '0', 10);
        if (qty > 0) {
          items.push({
            id: item.dataset.id,
            size: item.querySelector('.v-size')?.value || 'L',
            qty,
          });
        }
      });
      if (!items.length) return;
      const custName = nameEl ? nameEl.value.trim() : '';
      const custAddr = [addrEl?.value?.trim(), thanaEl?.value?.trim(), document.getElementById('custDistrict')?.value, document.getElementById('custDivision')?.value].filter(Boolean).join(', ');
      const dedupKey = `${rawPhone}|${custName}|${custAddr}|${delVal}|${JSON.stringify(items)}`;
      if (window.v1LastIncompleteKey === dedupKey) return;
      window.v1LastIncompleteKey = dedupKey;
      fetch('submit-order.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          action: 'incomplete',
          customer_name: custName,
          phone: rawPhone,
          address: custAddr,
          delivery: delVal,
          items,
        }),
      }).catch(() => {});
    }, 1100);
  }

  altEl?.addEventListener('input', () => validateBdPhoneInput('custAltPhone', 'errCustAlt', false, 'input'));
  altEl?.addEventListener('blur', () => validateBdPhoneInput('custAltPhone', 'errCustAlt', false, 'blur'));

  thanaEl?.addEventListener('blur', () => validateTextField('custThana', 'errCustThana', 2, 'উপজেলা বা থানার নাম লিখুন', 'blur'));
  thanaEl?.addEventListener('input', () => validateTextField('custThana', 'errCustThana', 2, 'উপজেলা বা থানার নাম লিখুন', 'input'));

  addrEl?.addEventListener('blur', () => validateTextField('custAddress', 'errCustAddress', 4, 'বিস্তারিত ঠিকানা (বাসা, রোড, এলাকা) লিখুন', 'blur'));
  addrEl?.addEventListener('input', () => validateTextField('custAddress', 'errCustAddress', 4, 'বিস্তারিত ঠিকানা (বাসা, রোড, এলাকা) লিখুন', 'input'));

  document.querySelectorAll('#variantList .qty-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTimeout(() => checkVariantQty(false), 0));
  });

  window.validateV1OrderForm = function () {
    const okQty = checkVariantQty(false);
    const okName = validateTextField('custName', 'errCustName', 2, 'অনুগ্রহ করে আপনার নাম লিখুন', 'submit');
    const okPhone = validateBdPhoneInput('custPhone', 'errCustPhone', true, 'submit');
    const okThana = validateTextField('custThana', 'errCustThana', 2, 'উপজেলা বা থানার নাম লিখুন', 'submit');
    const okAlt = validateBdPhoneInput('custAltPhone', 'errCustAlt', false, 'submit');
    const okAddr = validateTextField('custAddress', 'errCustAddress', 4, 'বিস্তারিত ঠিকানা (বাসা, রোড, এলাকা) লিখুন', 'submit');

    const firstInvalid =
      (!okQty && document.getElementById('variantErr')) ||
      (!okName && nameEl) ||
      (!okPhone && phoneEl) ||
      (!okThana && thanaEl) ||
      (!okAlt && altEl) ||
      (!okAddr && addrEl);

    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof firstInvalid.focus === 'function' && firstInvalid !== document.getElementById('variantErr')) {
        firstInvalid.focus();
      }
      return false;
    }
    return true;
  };

  // Reset variant qty cleanly back to 1 White BOSS when order completes
  window.resetV1OrderState = function () {
    window.v1HasCustomQty = false;
    document.querySelectorAll('#variantList .variant-item').forEach((row) => {
      const isWhite = row.dataset.id === 'white';
      const q = row.querySelector('.qty-val');
      if (q) q.textContent = isWhite ? '1' : '0';
      const sz = row.querySelector('.v-size');
      if (sz) sz.value = 'L';
      row.classList.toggle('active-var', isWhite);
    });
    document.querySelectorAll('#orderForm .field-msg').forEach((m) => {
      m.className = 'field-msg';
      m.textContent = '';
    });
    document.querySelectorAll('#orderForm .is-valid, #orderForm .is-invalid').forEach((el) => {
      el.classList.remove('is-valid', 'is-invalid');
    });
    document.getElementById('variantErr')?.classList.remove('show');
    if (typeof updateSummary === 'function') updateSummary();
    const firstSize = document.querySelector('#variantList .v-size');
    if (firstSize) firstSize.dispatchEvent(new Event('change', { bubbles: true }));
    const sumList = document.getElementById('sumItemsList');
    if (sumList) {
      sumList.innerHTML = '<div><span>White BOSS Jacket (L) × 1</span><strong>৳ ২,২০০</strong></div>';
    }
  };

  const closeModalBtn = document.getElementById('closeModal');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      const m = document.getElementById('confirmModal');
      if (m) m.style.display = 'none';
    });
  }
  const confirmModal = document.getElementById('confirmModal');
  if (confirmModal) {
    confirmModal.addEventListener('click', (ev) => {
      if (ev.target === confirmModal) {
        confirmModal.style.display = 'none';
      }
    });
  }

  // Copy order details button
  const copyBtn = document.getElementById('copyOrderBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = window.v1LastOrderText || document.getElementById('receiptBox')?.innerText || '';
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = '✓ অর্ডার ডিটেইলস কপি হয়েছে!';
        setTimeout(() => { copyBtn.textContent = '📋 অর্ডার ডিটেইলস কপি করুন'; }, 2200);
      } catch (e) {
        copyBtn.textContent = '✓ কপি করতে টেক্সট সিলেক্ট করুন';
      }
    });
  }

  // Saved Order Receipt Banner
  window.renderSavedV1Order = function () {
    const wrap = document.getElementById('savedOrderWrap');
    if (!wrap) return;
    try {
      const raw = localStorage.getItem('tc_v1_last_order');
      if (!raw) { wrap.style.display = 'none'; return; }
      const saved = JSON.parse(raw);
      wrap.innerHTML = `<span>📦 আপনার সর্বশেষ অর্ডার <strong>${saved.orderId}</strong> (${saved.total}) সংরক্ষিত আছে</span><button type="button" id="reopenLastOrderBtn">রিসিপ্ট দেখুন</button>`;
      wrap.style.display = 'flex';
      document.getElementById('reopenLastOrderBtn')?.addEventListener('click', () => {
        const m = document.getElementById('confirmModal');
        const ms = document.getElementById('modalSummary');
        const rb = document.getElementById('receiptBox');
        const wb = document.getElementById('modalWaBtn');
        if (ms) ms.textContent = saved.summaryText;
        if (rb) rb.innerHTML = saved.receiptHtml;
        if (wb) wb.href = saved.waHref;
        window.v1LastOrderText = saved.waText;
        if (m) m.style.display = 'flex';
      });
    } catch (e) { wrap.style.display = 'none'; }
  };
  window.renderSavedV1Order();

  // Toast when selecting color from hero/details
  const pickToast = document.createElement('div');
  pickToast.className = 'toast-pick';
  document.body.appendChild(pickToast);
  let pickTimer = null;
  window.showV1PickToast = function (msg) {
    pickToast.textContent = msg;
    pickToast.style.display = 'block';
    clearTimeout(pickTimer);
    pickTimer = setTimeout(() => { pickToast.style.display = 'none'; }, 2400);
  };

  // FAQ Accordion
  document.querySelectorAll('#faqList .faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      item.classList.toggle('open');
      const sp = btn.querySelector('span');
      if (sp) sp.textContent = item.classList.contains('open') ? '−' : '+';
    });
  });

  // Auto-hide mobile sticky bar when #orderForm or footer is in view
  const stickyBar = document.querySelector('.mobile-sticky-bar');
  const orderFormEl = document.getElementById('orderForm');
  if (stickyBar && orderFormEl && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const inView = entries[0]?.isIntersecting;
      stickyBar.classList.toggle('hide-sticky', !!inView);
      document.body.classList.toggle('sticky-hidden', !!inView);
    }, { threshold: 0.08 });
    io.observe(orderFormEl);
  }
})();

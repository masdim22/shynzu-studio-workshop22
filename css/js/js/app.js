function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

function getInitials(name) {
  const parts = name.replace(/"[^"]*"/g, '').trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getCategoryBannerClass(category) {
  switch (category) {
    case 'UI/UX': return 'cat-uiux';
    case 'Ilustrasi': return 'cat-ilustrasi';
    case 'Packaging': return 'cat-packaging';
    default: return '';
  }
}

function getWorkshops() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.WORKSHOPS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].title) {
        return parsed;
      }
    }
  } catch (e) {}
  try {
    localStorage.setItem(STORAGE_KEYS.WORKSHOPS, JSON.stringify(WORKSHOPS_DATA));
  } catch (e) {}
  return WORKSHOPS_DATA.slice();
}

function saveWorkshops(workshops) {
  try {
    localStorage.setItem(STORAGE_KEYS.WORKSHOPS, JSON.stringify(workshops));
  } catch (e) {}
}

function getBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}

  const sampleBooking = [
    {
      bookingCode: 'SZ-2026-1042',
      workshopId: 'WS-01',
      workshopTitle: 'Fundamental Tipografi & Layout Editorial',
      dateLabel: 'Sabtu, 19 Desember 2026',
      time: '09:00 - 12:30 WIB',
      location: 'Shynzu Studio, Jakarta Selatan',
      name: 'Dimas Abdul Khaliq',
      email: 'dimas.shynzu@example.com',
      phone: '081234567890',
      tier: 'reguler',
      tierLabel: 'Reguler',
      qty: 1,
      promoCode: '-',
      totalPrice: 175000,
      status: 'Terkonfirmasi',
      createdAt: '2026-12-10'
    }
  ];
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(sampleBooking));
  } catch (e) {}
  return sampleBooking;
}

function saveBookings(bookings) {
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  } catch (e) {}
  updateNavbarBadge();
}

function getQuotaStatus(workshop) {
  const remaining = workshop.quota - workshop.booked;
  const percent = Math.min(100, Math.round((workshop.booked / workshop.quota) * 100));
  if (remaining <= 0) {
    return { text: 'Penuh', badgeClass: 'badge-danger', remaining: 0, percent: 100 };
  } else if (remaining <= 5) {
    return { text: 'Sisa ' + remaining + ' kursi', badgeClass: 'badge-warning', remaining: remaining, percent: percent };
  } else {
    return { text: 'Tersedia (' + remaining + ')', badgeClass: 'badge-success', remaining: remaining, percent: percent };
  }
}

function updateNavbarBadge() {
  const badgeEl = document.getElementById('navTicketCount');
  if (!badgeEl) return;
  const activeCount = getBookings().filter(function (b) { return b.status === 'Terkonfirmasi'; }).length;
  badgeEl.textContent = activeCount;
  badgeEl.style.display = activeCount > 0 ? 'inline-block' : 'none';
}

let toastTimer = null;
function showToast(message) {
  const toastEl = document.getElementById('appToast');
  if (!toastEl) return;
  if (window.jQuery) {
    $('#appToast').text(message).stop(true, true).fadeIn(220).delay(2800).fadeOut(300);
  } else {
    toastEl.textContent = message;
    toastEl.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.style.display = 'none'; }, 3000);
  }
}

function buildWorkshopCardHtml(ws) {
  const status = getQuotaStatus(ws);
  const bannerClass = getCategoryBannerClass(ws.category);
  const actionBtn = status.remaining > 0
    ? `<a href="pendaftaran.html?id=${ws.id}" class="btn btn-primary btn-sm">Pesan Tiket</a>`
    : `<button type="button" class="btn btn-secondary btn-sm" disabled>Penuh</button>`;

  return `
    <article class="card">
      <div class="card-banner ${bannerClass}"></div>
      <div class="card-body">
        <div class="card-meta">
          <span class="badge badge-category">${escapeHtml(ws.category)} &bull; ${escapeHtml(ws.level)}</span>
          <span class="badge ${status.badgeClass}">${status.text}</span>
        </div>
        <h3>${escapeHtml(ws.title)}</h3>
        <p class="card-desc">${escapeHtml(ws.description)}</p>
        <div class="mentor-chip">
          <span class="mentor-avatar">${getInitials(ws.mentor)}</span>
          <strong style="color:var(--primary); font-size:0.84rem;">${escapeHtml(ws.mentor)}</strong>
        </div>
        <ul class="info-list">
          <li><strong>Jadwal:</strong> ${escapeHtml(ws.dateLabel)} (${escapeHtml(ws.time)})</li>
          <li><strong>Lokasi:</strong> ${escapeHtml(ws.location)}</li>
        </ul>
        <div class="quota-bar-wrap">
          <div class="quota-bar-label">
            <span>Terisi ${ws.booked} / ${ws.quota} peserta</span>
            <span>${status.percent}%</span>
          </div>
          <div class="quota-bar">
            <div class="quota-bar-fill" style="width:${status.percent}%;"></div>
          </div>
        </div>
      </div>
      <div class="card-footer">
        <span class="price-tag">${formatRupiah(ws.price)}</span>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm btn-detail" data-id="${ws.id}">Silabus</button>
          ${actionBtn}
        </div>
      </div>
    </article>
  `;
}

function initSyllabusModal() {
  const modal = document.getElementById('syllabusModal');
  if (!modal) return;

  function openModal(id) {
    const ws = getWorkshops().find(function (item) { return item.id === id; });
    if (!ws) return;

    const status = getQuotaStatus(ws);
    document.getElementById('modalCategory').textContent = ws.category + ' • ' + ws.level;
    document.getElementById('modalTitle').textContent = ws.title;
    document.getElementById('modalMentor').textContent = 'Mentor: ' + ws.mentor;
    document.getElementById('modalMeta').textContent = ws.dateLabel + ' | ' + ws.time + ' | ' + ws.location;
    document.getElementById('modalDesc').textContent = ws.description;
    document.getElementById('modalPrice').textContent = formatRupiah(ws.price) + ' (' + status.text + ')';

    document.getElementById('modalSyllabus').innerHTML = ws.syllabus.map(function (item) {
      return '<li>' + escapeHtml(item) + '</li>';
    }).join('');

    const regLink = document.getElementById('modalRegisterLink');
    if (status.remaining > 0) {
      regLink.href = 'pendaftaran.html?id=' + ws.id;
      regLink.style.display = 'inline-flex';
    } else {
      regLink.style.display = 'none';
    }

    if (window.jQuery) $('#syllabusModal').fadeIn(200);
    else modal.style.display = 'block';
  }

  function closeModal() {
    if (window.jQuery) $('#syllabusModal').fadeOut(180);
    else modal.style.display = 'none';
  }

  document.addEventListener('click', function (e) {
    const detailBtn = e.target.closest('.btn-detail');
    if (detailBtn) openModal(detailBtn.getAttribute('data-id'));
    if (e.target.id === 'closeModalBtn' || e.target === modal) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });
}

function initHomePage() {
  const grid = document.getElementById('featuredWorkshops');
  if (!grid) return;

  const workshops = getWorkshops();
  grid.innerHTML = workshops.filter(function (ws) { return ws.featured === true; }).map(buildWorkshopCardHtml).join('');

  const totalSeatsEl = document.getElementById('statTotalWorkshops');
  const totalBookingsEl = document.getElementById('statTotalBookings');
  if (totalSeatsEl) totalSeatsEl.textContent = workshops.length + ' Kelas';
  if (totalBookingsEl) {
    const activeCount = getBookings().filter(function (b) { return b.status === 'Terkonfirmasi'; }).length;
    totalBookingsEl.textContent = activeCount + ' Tiket';
  }
}

function initSchedulePage() {
  const tableBody = document.getElementById('scheduleTableBody');
  const cardView = document.getElementById('scheduleCardView');
  if (!tableBody || !cardView) return;

  const searchInput = document.getElementById('searchKeyword');
  const levelSelect = document.getElementById('filterLevel');
  const catPills = document.querySelectorAll('.cat-pill');
  const resetBtn = document.getElementById('resetFilterBtn');
  const resultCount = document.getElementById('scheduleCount');
  const tableViewWrap = document.getElementById('scheduleTableView');
  const btnViewCard = document.getElementById('btnViewCard');
  const btnViewTable = document.getElementById('btnViewTable');

  let activeCategory = 'all';

  function renderSchedule() {
    const workshops = getWorkshops();
    const keyword = searchInput.value.trim().toLowerCase();
    const level = levelSelect.value;

    const filtered = workshops.filter(function (ws) {
      const matchKeyword =
        ws.title.toLowerCase().includes(keyword) ||
        ws.mentor.toLowerCase().includes(keyword) ||
        ws.location.toLowerCase().includes(keyword);
      const matchCat = activeCategory === 'all' ? true : ws.category === activeCategory;
      const matchLevel = level === 'all' ? true : ws.level === level;
      return matchKeyword && matchCat && matchLevel;
    });

    if (resultCount) {
      resultCount.textContent = 'Menampilkan ' + filtered.length + ' dari ' + workshops.length + ' workshop';
    }

    if (filtered.length === 0) {
      cardView.innerHTML = '<div class="card" style="padding:36px; text-align:center;"><h3>Tidak ada workshop ditemukan</h3><p class="card-desc" style="margin-top:6px;">Coba ubah kata kunci atau reset filter kategori.</p></div>';
      tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:28px; color:#64748b;">Tidak ada workshop yang sesuai dengan filter Anda.</td></tr>';
      return;
    }

    let cardsHtml = '';
    let rowsHtml = '';

    filtered.forEach(function (ws) {
      cardsHtml += buildWorkshopCardHtml(ws);

      const status = getQuotaStatus(ws);
      const actionBtn = status.remaining > 0
        ? `<a href="pendaftaran.html?id=${ws.id}" class="btn btn-primary btn-sm">Daftar</a>`
        : `<button type="button" class="btn btn-secondary btn-sm" disabled>Penuh</button>`;

      rowsHtml += `
        <tr>
          <td><strong>${escapeHtml(ws.title)}</strong><br><small style="color:#64748b;">${escapeHtml(ws.mentor)}</small></td>
          <td><span class="badge badge-category">${escapeHtml(ws.category)}</span></td>
          <td>${escapeHtml(ws.level)}</td>
          <td>${escapeHtml(ws.dateLabel)}<br><small style="color:#64748b;">${escapeHtml(ws.time)}</small></td>
          <td><strong>${formatRupiah(ws.price)}</strong></td>
          <td><span class="badge ${status.badgeClass}">${status.text}</span></td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm btn-detail" data-id="${ws.id}">Silabus</button>
              ${actionBtn}
            </div>
          </td>
        </tr>
      `;
    });

    cardView.innerHTML = cardsHtml;
    tableBody.innerHTML = rowsHtml;
  }

  catPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      catPills.forEach(function (p) { p.classList.remove('active'); });
      pill.classList.add('active');
      activeCategory = pill.getAttribute('data-cat');
      renderSchedule();
    });
  });

  btnViewCard.addEventListener('click', function () {
    btnViewCard.classList.add('active');
    btnViewTable.classList.remove('active');
    cardView.style.display = 'grid';
    tableViewWrap.style.display = 'none';
  });

  btnViewTable.addEventListener('click', function () {
    btnViewTable.classList.add('active');
    btnViewCard.classList.remove('active');
    cardView.style.display = 'none';
    tableViewWrap.style.display = 'block';
  });

  searchInput.addEventListener('input', renderSchedule);
  levelSelect.addEventListener('change', renderSchedule);
  resetBtn.addEventListener('click', function () {
    searchInput.value = '';
    levelSelect.value = 'all';
    activeCategory = 'all';
    catPills.forEach(function (p) { p.classList.remove('active'); });
    catPills[0].classList.add('active');
    renderSchedule();
    showToast('Filter jadwal telah direset.');
  });

  renderSchedule();
}

function initBookingPage() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  const workshopSelect = document.getElementById('workshopId');
  const tierRadios = document.querySelectorAll('input[name="ticketTier"]');
  const tierCards = document.querySelectorAll('.tier-option');
  const qtyInput = document.getElementById('ticketQty');
  const promoInput = document.getElementById('promoCode');
  const applyPromoBtn = document.getElementById('applyPromoBtn');
  const promoChips = document.querySelectorAll('.promo-chip');
  const nameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const agreeCheckbox = document.getElementById('agreeTerms');

  let appliedPromo = '';
  let discountRate = 0;

  const workshops = getWorkshops();
  let optionsHtml = '<option value="">-- Pilih Workshop Desain Grafis --</option>';
  workshops.forEach(function (ws) {
    const status = getQuotaStatus(ws);
    const disabledAttr = status.remaining <= 0 ? 'disabled' : '';
    optionsHtml += `<option value="${ws.id}" ${disabledAttr}>${escapeHtml(ws.title)} (${escapeHtml(ws.dateLabel)}) — ${formatRupiah(ws.price)} [${status.text}]</option>`;
  });
  workshopSelect.innerHTML = optionsHtml;

  const urlParams = new URLSearchParams(window.location.search);
  const preselectedId = urlParams.get('id');
  if (preselectedId) {
    const targetOption = workshopSelect.querySelector(`option[value="${preselectedId}"]`);
    if (targetOption && !targetOption.disabled) workshopSelect.value = preselectedId;
  }

  function getSelectedTierKey() {
    const checked = document.querySelector('input[name="ticketTier"]:checked');
    return checked ? checked.value : 'reguler';
  }

  function calculateAndRenderSummary() {
    const selectedWs = getWorkshops().find(function (w) { return w.id === workshopSelect.value; });
    const tierKey = getSelectedTierKey();
    const tier = TICKET_TIERS[tierKey] || TICKET_TIERS.reguler;
    const qty = parseInt(qtyInput.value, 10) || 0;

    const sumWs = document.getElementById('sumWorkshop');
    const sumTier = document.getElementById('sumTier');
    const sumBenefit = document.getElementById('sumBenefit');
    const sumSubtotal = document.getElementById('sumSubtotal');
    const sumDiscount = document.getElementById('sumDiscount');
    const sumTotal = document.getElementById('sumTotal');

    if (!selectedWs) {
      sumWs.textContent = 'Belum dipilih';
      sumTier.textContent = tier.label + ' (' + qty + 'x)';
      sumBenefit.textContent = tier.benefit;
      sumSubtotal.textContent = 'Rp 0';
      sumDiscount.textContent = '- Rp 0';
      sumTotal.textContent = 'Rp 0';
      return { total: 0, workshop: null };
    }

    const unitPrice = Math.round(selectedWs.price * tier.multiplier);
    const subtotal = unitPrice * qty;
    const discountAmount = Math.round(subtotal * discountRate);
    const total = subtotal - discountAmount;

    sumWs.textContent = selectedWs.title;
    sumTier.textContent = tier.label + ' (' + qty + 'x)';
    sumBenefit.textContent = tier.benefit;
    sumSubtotal.textContent = formatRupiah(subtotal);
    sumDiscount.textContent = discountAmount > 0 ? '- ' + formatRupiah(discountAmount) + ' (' + appliedPromo + ')' : '- Rp 0';
    sumTotal.textContent = formatRupiah(total);

    return { total: total, workshop: selectedWs, tier: tier, tierKey: tierKey, qty: qty };
  }

  tierRadios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      tierCards.forEach(function (c) { c.classList.remove('selected'); });
      radio.closest('.tier-option').classList.add('selected');
      calculateAndRenderSummary();
    });
  });

  workshopSelect.addEventListener('change', calculateAndRenderSummary);
  qtyInput.addEventListener('input', calculateAndRenderSummary);

  function applyPromo(codeRaw) {
    const code = codeRaw.trim().toUpperCase();
    if (!code) {
      appliedPromo = '';
      discountRate = 0;
      showToast('Masukkan kode promo terlebih dahulu.');
    } else if (PROMO_CODES[code]) {
      appliedPromo = code;
      discountRate = PROMO_CODES[code];
      promoInput.value = code;
      showToast('Kode promo ' + code + ' diterapkan (Diskon ' + (discountRate * 100) + '%).');
    } else {
      appliedPromo = '';
      discountRate = 0;
      showToast('Kode promo tidak valid. Gunakan SHYNZU10 atau EARLYBIRD.');
    }
    calculateAndRenderSummary();
  }

  applyPromoBtn.addEventListener('click', function () { applyPromo(promoInput.value); });
  promoChips.forEach(function (chip) {
    chip.addEventListener('click', function () { applyPromo(chip.getAttribute('data-code')); });
  });

  function setFieldError(inputEl, errorId, message) {
    const errEl = document.getElementById(errorId);
    if (message) {
      inputEl.classList.remove('input-valid');
      inputEl.classList.add('input-error');
      errEl.textContent = message;
      return false;
    } else {
      inputEl.classList.remove('input-error');
      inputEl.classList.add('input-valid');
      errEl.textContent = '';
      return true;
    }
  }

  function validateBookingForm() {
    let isValid = true;
    const selectedWs = getWorkshops().find(function (w) { return w.id === workshopSelect.value; });

    isValid = (!selectedWs
      ? setFieldError(workshopSelect, 'errWorkshop', 'Silakan pilih kelas workshop.')
      : setFieldError(workshopSelect, 'errWorkshop', '')) && isValid;

    isValid = (nameInput.value.trim().length < 3
      ? setFieldError(nameInput, 'errName', 'Nama lengkap minimal 3 karakter.')
      : setFieldError(nameInput, 'errName', '')) && isValid;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    isValid = (!emailRegex.test(emailInput.value.trim())
      ? setFieldError(emailInput, 'errEmail', 'Format email tidak valid.')
      : setFieldError(emailInput, 'errEmail', '')) && isValid;

    const phoneRegex = /^[0-9]{10,14}$/;
    isValid = (!phoneRegex.test(phoneInput.value.trim())
      ? setFieldError(phoneInput, 'errPhone', 'Nomor WhatsApp harus 10–14 digit angka.')
      : setFieldError(phoneInput, 'errPhone', '')) && isValid;

    const qty = parseInt(qtyInput.value, 10);
    if (isNaN(qty) || qty < 1 || qty > 5) {
      isValid = setFieldError(qtyInput, 'errQty', 'Jumlah tiket antara 1 sampai 5.') && isValid;
    } else if (selectedWs && qty > (selectedWs.quota - selectedWs.booked)) {
      const sisa = selectedWs.quota - selectedWs.booked;
      isValid = setFieldError(qtyInput, 'errQty', 'Melebihi sisa kuota (' + sisa + ' kursi tersedia).') && isValid;
    } else {
      isValid = setFieldError(qtyInput, 'errQty', '') && isValid;
    }

    const errAgree = document.getElementById('errAgree');
    if (!agreeCheckbox.checked) {
      errAgree.textContent = 'Anda harus menyetujui ketentuan pendaftaran.';
      isValid = false;
    } else {
      errAgree.textContent = '';
    }

    return isValid;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateBookingForm()) {
      showToast('Periksa kembali isian formulir Anda.');
      return;
    }

    const summary = calculateAndRenderSummary();
    const bookingCode = 'SZ-2026-' + Math.floor(1000 + Math.random() * 9000);

    const newBooking = {
      bookingCode: bookingCode,
      workshopId: summary.workshop.id,
      workshopTitle: summary.workshop.title,
      dateLabel: summary.workshop.dateLabel,
      time: summary.workshop.time,
      location: summary.workshop.location,
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      tier: summary.tierKey,
      tierLabel: summary.tier.label,
      qty: summary.qty,
      promoCode: appliedPromo || '-',
      totalPrice: summary.total,
      status: 'Terkonfirmasi',
      createdAt: new Date().toISOString().slice(0, 10)
    };

    const bookings = getBookings();
    bookings.unshift(newBooking);
    saveBookings(bookings);

    const updatedWorkshops = getWorkshops().map(function (ws) {
      if (ws.id === summary.workshop.id) ws.booked += summary.qty;
      return ws;
    });
    saveWorkshops(updatedWorkshops);

    document.getElementById('step1Badge').classList.remove('active');
    document.getElementById('step2Badge').classList.add('active');
    document.getElementById('successBookingCode').textContent = bookingCode;
    form.style.display = 'none';
    document.getElementById('bookingSuccessBox').style.display = 'block';
    showToast('Pemesanan tiket berhasil disimpan!');
  });

  calculateAndRenderSummary();
}

function initTicketsPage() {
  const container = document.getElementById('ticketsContainer');
  if (!container) return;

  const filterSelect = document.getElementById('ticketStatusFilter');
  const searchInput = document.getElementById('ticketSearch');

  function renderTickets() {
    const bookings = getBookings();
    const statusFilter = filterSelect.value;
    const keyword = searchInput.value.trim().toLowerCase();

    const filtered = bookings.filter(function (b) {
      const matchStatus = statusFilter === 'all' ? true : b.status === statusFilter;
      const matchKey =
        b.bookingCode.toLowerCase().includes(keyword) ||
        b.workshopTitle.toLowerCase().includes(keyword) ||
        b.name.toLowerCase().includes(keyword);
      return matchStatus && matchKey;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="card" style="text-align:center; padding:42px;">
          <h3>Belum ada tiket yang sesuai</h3>
          <p class="card-desc" style="margin-top:8px;">Pesan tiket workshop Shynzu Studio untuk melihat e-tiket Anda di sini.</p>
          <div style="margin-top:18px;">
            <a href="pendaftaran.html" class="btn btn-primary">Pesan Tiket Sekarang</a>
          </div>
        </div>
      `;
      return;
    }

    let html = '';
    filtered.forEach(function (b) {
      const badgeClass = b.status === 'Terkonfirmasi' ? 'badge-success' : 'badge-danger';
      const actionBtn = b.status === 'Terkonfirmasi'
        ? `<button type="button" class="btn btn-danger btn-sm btn-cancel-ticket" data-code="${b.bookingCode}">Batalkan</button>`
        : `<button type="button" class="btn btn-secondary btn-sm btn-delete-ticket" data-code="${b.bookingCode}">Hapus</button>`;

      html += `
        <article class="ticket-card">
          <div class="ticket-main">
            <div class="ticket-top">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="ticket-code">${escapeHtml(b.bookingCode)}</span>
                <span class="badge ${badgeClass}">${escapeHtml(b.status)}</span>
              </div>
              <span style="font-size:0.82rem; color:var(--text-muted);">Dipesan: ${escapeHtml(b.createdAt)}</span>
            </div>
            <h3>${escapeHtml(b.workshopTitle)}</h3>
            <div class="ticket-details">
              <div><span>Peserta</span><strong>${escapeHtml(b.name)}</strong></div>
              <div><span>Jadwal</span><strong>${escapeHtml(b.dateLabel)}</strong><br><small>${escapeHtml(b.time)}</small></div>
              <div><span>Lokasi</span><strong>${escapeHtml(b.location)}</strong></div>
              <div><span>Kategori</span><strong>${escapeHtml(b.tierLabel)} &times; ${b.qty}</strong></div>
            </div>
          </div>
          <div class="ticket-stub">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="1.6" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/>
            </svg>
            <div>
              <span style="font-size:0.76rem; color:var(--text-muted); display:block;">Total Pembayaran</span>
              <strong class="price-tag" style="font-size:1.2rem;">${formatRupiah(b.totalPrice)}</strong>
            </div>
            <div class="ticket-actions">
              <button type="button" class="btn btn-secondary btn-sm btn-print-ticket">Cetak</button>
              ${actionBtn}
            </div>
          </div>
        </article>
      `;
    });

    container.innerHTML = html;
  }

  filterSelect.addEventListener('change', renderTickets);
  searchInput.addEventListener('input', renderTickets);

  container.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-print-ticket')) window.print();

    if (e.target.classList.contains('btn-cancel-ticket')) {
      const code = e.target.getAttribute('data-code');
      if (!confirm('Batalkan tiket ' + code + '? Kursi akan dikembalikan ke kuota kelas.')) return;

      const bookings = getBookings();
      let cancelledItem = null;

      for (let i = 0; i < bookings.length; i++) {
        if (bookings[i].bookingCode === code && bookings[i].status === 'Terkonfirmasi') {
          bookings[i].status = 'Dibatalkan';
          cancelledItem = bookings[i];
          break;
        }
      }

      if (cancelledItem) {
        saveBookings(bookings);
        const workshops = getWorkshops().map(function (ws) {
          if (ws.id === cancelledItem.workshopId) {
            ws.booked = Math.max(0, ws.booked - cancelledItem.qty);
          }
          return ws;
        });
        saveWorkshops(workshops);
        renderTickets();
        showToast('Tiket ' + code + ' dibatalkan & kuota dikembalikan.');
      }
    }

    if (e.target.classList.contains('btn-delete-ticket')) {
      const code = e.target.getAttribute('data-code');
      const remaining = getBookings().filter(function (b) { return b.bookingCode !== code; });
      saveBookings(remaining);
      renderTickets();
      showToast('Riwayat tiket ' + code + ' dihapus.');
    }
  });

  renderTickets();
}

function startApp() {
  updateNavbarBadge();
  initHomePage();
  initSchedulePage();
  initBookingPage();
  initTicketsPage();
  initSyllabusModal();

  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      navLinks.classList.toggle('open');
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}

if (window.jQuery) {
  $(function () {
    $('.faq-question').on('click', function () {
      const $btn = $(this);
      const $answer = $btn.next('.faq-answer');
      const $icon = $btn.find('.faq-icon');

      $('.faq-question').not($btn).removeClass('open');
      $('.faq-answer').not($answer).slideUp(200);
      $('.faq-icon').not($icon).text('+');

      $btn.toggleClass('open');
      $answer.slideToggle(200);
      $icon.text($btn.hasClass('open') ? '−' : '+');
    });
  });
}

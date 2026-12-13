/* =========================================================
   KarsaGrafis - Logika Utama (JS + DOM + EventListener + jQuery)
   ========================================================= */

// ---------- Helper Functions ----------
function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

function getWorkshops() {
  const saved = localStorage.getItem(STORAGE_KEYS.WORKSHOPS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return WORKSHOPS_DATA.slice();
    }
  }
  localStorage.setItem(STORAGE_KEYS.WORKSHOPS, JSON.stringify(WORKSHOPS_DATA));
  return WORKSHOPS_DATA.slice();
}

function saveWorkshops(workshops) {
  localStorage.setItem(STORAGE_KEYS.WORKSHOPS, JSON.stringify(workshops));
}

function getBookings() {
  const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return [];
    }
  }
  // Data contoh awal agar halaman Tiket Saya langsung informatif
  const sampleBooking = [
    {
      bookingCode: 'KG-2026-1042',
      workshopId: 'WS-01',
      workshopTitle: 'Fundamental Tipografi & Layout Editorial',
      dateLabel: 'Sabtu, 19 Desember 2026',
      time: '09:00 - 12:30 WIB',
      location: 'Studio KarsaGrafis, Jakarta Selatan',
      name: 'Rina Wijaya',
      email: 'rina.wijaya@example.com',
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
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(sampleBooking));
  return sampleBooking;
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
}

function getQuotaStatus(workshop) {
  const remaining = workshop.quota - workshop.booked;
  if (remaining <= 0) {
    return { text: 'Penuh', badgeClass: 'badge-danger', remaining: 0 };
  } else if (remaining <= 5) {
    return { text: 'Sisa ' + remaining + ' kursi', badgeClass: 'badge-warning', remaining: remaining };
  } else {
    return { text: 'Tersedia (' + remaining + ')', badgeClass: 'badge-success', remaining: remaining };
  }
}

// Notifikasi Toast menggunakan jQuery
function showToast(message) {
  if (window.jQuery) {
    const $toast = $('#appToast');
    $toast.text(message).stop(true, true).fadeIn(220).delay(2800).fadeOut(300);
  } else {
    alert(message);
  }
}

// ---------- 1. Halaman Beranda (index.html) ----------
function initHomePage() {
  const grid = document.getElementById('featuredWorkshops');
  if (!grid) return;

  const workshops = getWorkshops();
  const featuredList = workshops.filter(function (ws) {
    return ws.featured === true;
  });

  let html = '';
  for (let i = 0; i < featuredList.length; i++) {
    const ws = featuredList[i];
    const status = getQuotaStatus(ws);
    html += `
      <article class="card">
        <div>
          <div class="card-meta">
            <span class="badge badge-category">${ws.category}</span>
            <span class="badge ${status.badgeClass}">${status.text}</span>
          </div>
          <h3>${ws.title}</h3>
          <p class="card-desc">${ws.description}</p>
          <ul class="info-list">
            <li><strong>Tanggal:</strong> ${ws.dateLabel}</li>
            <li><strong>Waktu:</strong> ${ws.time}</li>
            <li><strong>Mentor:</strong> ${ws.mentor}</li>
          </ul>
        </div>
        <div class="card-footer">
          <span class="price-tag">${formatRupiah(ws.price)}</span>
          <a href="pendaftaran.html?id=${ws.id}" class="btn btn-primary btn-sm">Pesan Tiket</a>
        </div>
      </article>
    `;
  }
  grid.innerHTML = html;

  // Update statistik ringkas di hero
  const totalSeatsEl = document.getElementById('statTotalWorkshops');
  const totalBookingsEl = document.getElementById('statTotalBookings');
  if (totalSeatsEl) totalSeatsEl.textContent = workshops.length + ' Kelas';
  if (totalBookingsEl) totalBookingsEl.textContent = getBookings().length + ' Pesanan';
}

// ---------- 2. Halaman Jadwal Workshop (jadwal.html) ----------
function initSchedulePage() {
  const tableBody = document.getElementById('scheduleTableBody');
  if (!tableBody) return;

  const searchInput = document.getElementById('searchKeyword');
  const categorySelect = document.getElementById('filterCategory');
  const levelSelect = document.getElementById('filterLevel');
  const resetBtn = document.getElementById('resetFilterBtn');
  const resultCount = document.getElementById('scheduleCount');

  function renderScheduleTable() {
    const workshops = getWorkshops();
    const keyword = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;
    const level = levelSelect.value;

    const filtered = workshops.filter(function (ws) {
      const matchKeyword =
        ws.title.toLowerCase().includes(keyword) ||
        ws.mentor.toLowerCase().includes(keyword) ||
        ws.location.toLowerCase().includes(keyword);
      const matchCat = category === 'all' ? true : ws.category === category;
      const matchLevel = level === 'all' ? true : ws.level === level;
      return matchKeyword && matchCat && matchLevel;
    });

    if (resultCount) {
      resultCount.textContent = 'Menampilkan ' + filtered.length + ' dari ' + workshops.length + ' workshop';
    }

    if (filtered.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:28px; color:#6b7280;">Tidak ada workshop yang sesuai dengan filter Anda.</td></tr>';
      return;
    }

    let rows = '';
    filtered.forEach(function (ws) {
      const status = getQuotaStatus(ws);
      const actionBtn = status.remaining > 0
        ? `<a href="pendaftaran.html?id=${ws.id}" class="btn btn-primary btn-sm">Daftar</a>`
        : `<button class="btn btn-secondary btn-sm" disabled>Penuh</button>`;

      rows += `
        <tr>
          <td>
            <strong>${ws.title}</strong><br>
            <small style="color:#6b7280;">${ws.mentor}</small>
          </td>
          <td><span class="badge badge-category">${ws.category}</span></td>
          <td>${ws.level}</td>
          <td>${ws.dateLabel}<br><small style="color:#6b7280;">${ws.time}</small></td>
          <td>${formatRupiah(ws.price)}</td>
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

    tableBody.innerHTML = rows;
  }

  // EventListener untuk filter & pencarian
  searchInput.addEventListener('input', renderScheduleTable);
  categorySelect.addEventListener('change', renderScheduleTable);
  levelSelect.addEventListener('change', renderScheduleTable);
  resetBtn.addEventListener('click', function () {
    searchInput.value = '';
    categorySelect.value = 'all';
    levelSelect.value = 'all';
    renderScheduleTable();
    showToast('Filter jadwal telah direset.');
  });

  renderScheduleTable();

  // jQuery: Modal Detail Silabus
  if (window.jQuery) {
    $(document).on('click', '.btn-detail', function () {
      const id = $(this).data('id');
      const ws = getWorkshops().find(function (item) { return item.id === id; });
      if (!ws) return;

      $('#modalTitle').text(ws.title);
      $('#modalMeta').text(ws.dateLabel + ' | ' + ws.time + ' | ' + ws.location);
      $('#modalDesc').text(ws.description);

      let listHtml = '';
      for (let i = 0; i < ws.syllabus.length; i++) {
        listHtml += '<li>' + ws.syllabus[i] + '</li>';
      }
      $('#modalSyllabus').html(listHtml);
      $('#modalRegisterLink').attr('href', 'pendaftaran.html?id=' + ws.id);
      $('#syllabusModal').fadeIn(200);
    });

    $('#closeModalBtn, #syllabusModal').on('click', function (e) {
      if (e.target === this) {
        $('#syllabusModal').fadeOut(180);
      }
    });
  }
}

// ---------- 3. Halaman Pendaftaran & Pemesanan Tiket (pendaftaran.html) ----------
function initBookingPage() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  const workshopSelect = document.getElementById('workshopId');
  const tierSelect = document.getElementById('ticketTier');
  const qtyInput = document.getElementById('ticketQty');
  const promoInput = document.getElementById('promoCode');
  const applyPromoBtn = document.getElementById('applyPromoBtn');
  const nameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const agreeCheckbox = document.getElementById('agreeTerms');

  let appliedPromo = '';
  let discountRate = 0;

  // Isi dropdown workshop dari data
  const workshops = getWorkshops();
  let optionsHtml = '<option value="">-- Pilih Workshop Desain Grafis --</option>';
  workshops.forEach(function (ws) {
    const status = getQuotaStatus(ws);
    const disabledAttr = status.remaining <= 0 ? 'disabled' : '';
    optionsHtml += `<option value="${ws.id}" ${disabledAttr}>${ws.title} (${ws.dateLabel}) - ${status.text}</option>`;
  });
  workshopSelect.innerHTML = optionsHtml;

  // Cek query parameter ?id=WS-01
  const urlParams = new URLSearchParams(window.location.search);
  const preselectedId = urlParams.get('id');
  if (preselectedId) {
    const targetOption = workshopSelect.querySelector(`option[value="${preselectedId}"]`);
    if (targetOption && !targetOption.disabled) {
      workshopSelect.value = preselectedId;
    }
  }

  function calculateAndRenderSummary() {
    const selectedWs = getWorkshops().find(function (w) { return w.id === workshopSelect.value; });
    const tierKey = tierSelect.value;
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
      sumTier.textContent = tier.label;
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

    return { total: total, workshop: selectedWs, tier: tier, qty: qty };
  }

  // EventListener kalkulasi real-time
  workshopSelect.addEventListener('change', calculateAndRenderSummary);
  tierSelect.addEventListener('change', calculateAndRenderSummary);
  qtyInput.addEventListener('input', calculateAndRenderSummary);

  applyPromoBtn.addEventListener('click', function () {
    const code = promoInput.value.trim().toUpperCase();
    if (!code) {
      appliedPromo = '';
      discountRate = 0;
      showToast('Masukkan kode promo terlebih dahulu.');
    } else if (PROMO_CODES[code]) {
      appliedPromo = code;
      discountRate = PROMO_CODES[code];
      showToast('Kode promo ' + code + ' berhasil diterapkan (' + (discountRate * 100) + '%).');
    } else {
      appliedPromo = '';
      discountRate = 0;
      showToast('Kode promo tidak valid. Coba DESAIN10 atau EARLYBIRD.');
    }
    calculateAndRenderSummary();
  });

  function setFieldError(inputEl, errorId, message) {
    const errEl = document.getElementById(errorId);
    if (message) {
      inputEl.classList.add('input-error');
      errEl.textContent = message;
      return false;
    } else {
      inputEl.classList.remove('input-error');
      errEl.textContent = '';
      return true;
    }
  }

  function validateBookingForm() {
    let isValid = true;
    const currentWorkshops = getWorkshops();
    const selectedWs = currentWorkshops.find(function (w) { return w.id === workshopSelect.value; });

    // Validasi pilihan workshop
    if (!selectedWs) {
      isValid = setFieldError(workshopSelect, 'errWorkshop', 'Silakan pilih kelas workshop.') && isValid;
    } else {
      isValid = setFieldError(workshopSelect, 'errWorkshop', '') && isValid;
    }

    // Validasi nama lengkap
    const nameVal = nameInput.value.trim();
    if (nameVal.length < 3) {
      isValid = setFieldError(nameInput, 'errName', 'Nama lengkap minimal 3 karakter.') && isValid;
    } else {
      isValid = setFieldError(nameInput, 'errName', '') && isValid;
    }

    // Validasi email dengan regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      isValid = setFieldError(emailInput, 'errEmail', 'Format email tidak valid (contoh: nama@email.com).') && isValid;
    } else {
      isValid = setFieldError(emailInput, 'errEmail', '') && isValid;
    }

    // Validasi nomor WhatsApp (10 - 14 digit)
    const phoneRegex = /^[0-9]{10,14}$/;
    if (!phoneRegex.test(phoneInput.value.trim())) {
      isValid = setFieldError(phoneInput, 'errPhone', 'Nomor WhatsApp harus berupa 10–14 digit angka.') && isValid;
    } else {
      isValid = setFieldError(phoneInput, 'errPhone', '') && isValid;
    }

    // Validasi jumlah tiket & sisa kuota
    const qty = parseInt(qtyInput.value, 10);
    if (isNaN(qty) || qty < 1 || qty > 5) {
      isValid = setFieldError(qtyInput, 'errQty', 'Jumlah tiket antara 1 sampai 5.') && isValid;
    } else if (selectedWs && qty > (selectedWs.quota - selectedWs.booked)) {
      const sisa = selectedWs.quota - selectedWs.booked;
      isValid = setFieldError(qtyInput, 'errQty', 'Melebihi sisa kuota (' + sisa + ' kursi tersedia).') && isValid;
    } else {
      isValid = setFieldError(qtyInput, 'errQty', '') && isValid;
    }

    // Validasi checkbox persetujuan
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
    const bookingCode = 'KG-2026-' + Math.floor(1000 + Math.random() * 9000);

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
      tier: tierSelect.value,
      tierLabel: summary.tier.label,
      qty: summary.qty,
      promoCode: appliedPromo || '-',
      totalPrice: summary.total,
      status: 'Terkonfirmasi',
      createdAt: new Date().toISOString().slice(0, 10)
    };

    // Simpan ke localStorage & perbarui kuota workshop
    const bookings = getBookings();
    bookings.unshift(newBooking);
    saveBookings(bookings);

    const updatedWorkshops = getWorkshops().map(function (ws) {
      if (ws.id === summary.workshop.id) {
        ws.booked += summary.qty;
      }
      return ws;
    });
    saveWorkshops(updatedWorkshops);

    // Tampilkan konfirmasi sukses
    const resultBox = document.getElementById('bookingSuccessBox');
    document.getElementById('successBookingCode').textContent = bookingCode;
    form.style.display = 'none';
    resultBox.style.display = 'block';
    showToast('Pemesanan tiket berhasil disimpan!');
  });

  calculateAndRenderSummary();
}

// ---------- 4. Halaman Tiket Saya (tiket.html) ----------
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
        <div class="card" style="text-align:center; padding:36px;">
          <h3>Belum ada tiket yang sesuai</h3>
          <p class="card-desc" style="margin-top:8px;">Pesan tiket workshop desain grafis untuk melihat e-tiket Anda di sini.</p>
          <div style="margin-top:16px;">
            <a href="pendaftaran.html" class="btn btn-primary">Pesan Tiket Sekarang</a>
          </div>
        </div>
      `;
      return;
    }

    let html = '';
    filtered.forEach(function (b) {
      const badgeClass = b.status === 'Terkonfirmasi' ? 'badge-success' : 'badge-danger';
      const cancelBtn = b.status === 'Terkonfirmasi'
        ? `<button type="button" class="btn btn-danger btn-sm btn-cancel-ticket" data-code="${b.bookingCode}">Batalkan Tiket</button>`
        : '';

      html += `
        <article class="ticket-card">
          <div class="ticket-top">
            <div>
              <span class="ticket-code">${b.bookingCode}</span>
              <span class="badge ${badgeClass}" style="margin-left:8px;">${b.status}</span>
            </div>
            <strong class="price-tag">${formatRupiah(b.totalPrice)}</strong>
          </div>
          <h3>${b.workshopTitle}</h3>
          <div class="ticket-details">
            <div><strong>Peserta:</strong><br>${b.name}</div>
            <div><strong>Jadwal:</strong><br>${b.dateLabel} (${b.time})</div>
            <div><strong>Lokasi:</strong><br>${b.location}</div>
            <div><strong>Tiket:</strong><br>${b.tierLabel} &times; ${b.qty}</div>
          </div>
          <div class="ticket-actions">
            <button type="button" class="btn btn-secondary btn-sm btn-print-ticket">Cetak E-Tiket</button>
            ${cancelBtn}
          </div>
        </article>
      `;
    });

    container.innerHTML = html;
  }

  filterSelect.addEventListener('change', renderTickets);
  searchInput.addEventListener('input', renderTickets);

  // Delegasi event untuk cetak dan pembatalan tiket
  container.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-print-ticket')) {
      window.print();
    }

    if (e.target.classList.contains('btn-cancel-ticket')) {
      const code = e.target.getAttribute('data-code');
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
        // Kembalikan kuota workshop
        const workshops = getWorkshops().map(function (ws) {
          if (ws.id === cancelledItem.workshopId) {
            ws.booked = Math.max(0, ws.booked - cancelledItem.qty);
          }
          return ws;
        });
        saveWorkshops(workshops);
        renderTickets();
        showToast('Tiket ' + code + ' telah dibatalkan & kuota dikembalikan.');
      }
    }
  });

  renderTickets();
}

// ---------- Inisialisasi Global (DOM + jQuery) ----------
document.addEventListener('DOMContentLoaded', function () {
  initHomePage();
  initSchedulePage();
  initBookingPage();
  initTicketsPage();
});

if (window.jQuery) {
  $(function () {
    // 1. Toggle menu navigasi mobile dengan jQuery
    $('#navToggle').on('click', function () {
      $('#navLinks').slideToggle(200).toggleClass('open');
    });

    // 2. FAQ Accordion interaktif dengan jQuery
    $('.faq-question').on('click', function () {
      const $answer = $(this).next('.faq-answer');
      const $icon = $(this).find('.faq-icon');
      $('.faq-answer').not($answer).slideUp(200);
      $('.faq-icon').not($icon).text('+');
      $answer.slideToggle(200);
      $icon.text($icon.text() === '+' ? '−' : '+');
    });
  });
}

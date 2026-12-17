(() => {
  'use strict';

  const STORAGE_KEY = 'eduglass-students-v1';
  const DEMO_ACCOUNTS = [
    { email: 'admin@eduglass.sch.id', password: 'EduGlass2026!', role: 'admin' },
    { email: 'siswa@eduglass.sch.id', password: 'Siswa2026!', role: 'user' },
    { email: 'guru@eduglass.sch.id', password: 'Guru2026!', role: 'user' }
  ];
  const LOGIN_SESSION_KEY = 'eduglass-login-session';
  const sampleStudents = [
    { name: 'Alya Putri Ramadhan', nis: '2024001', className: 'XII IPA 1', gender: 'Perempuan', date: '2024-09-11', phone: '081234567801', birthDate: '2007-03-14', address: 'Jl. Melati No. 12' },
    { name: 'Bima Aditya Pratama', nis: '2024002', className: 'XI IPS 2', gender: 'Laki-laki', date: '2024-09-10', phone: '081234567802', birthDate: '2008-01-22', address: 'Jl. Kenanga No. 5' },
    { name: 'Citra Maharani', nis: '2024003', className: 'X IPA 2', gender: 'Perempuan', date: '2024-09-09', phone: '081234567803', birthDate: '2009-07-09', address: 'Jl. Anggrek No. 8' },
    { name: 'Daffa Rizky Saputra', nis: '2024004', className: 'XII IPS 1', gender: 'Laki-laki', date: '2024-09-08', phone: '081234567804', birthDate: '2007-11-17', address: 'Jl. Dahlia No. 20' },
    { name: 'Nadia Safitri', nis: '2024005', className: 'XI IPA 1', gender: 'Perempuan', date: '2024-09-07', phone: '081234567805', birthDate: '2008-05-30', address: 'Jl. Flamboyan No. 4' },
    { name: 'Rafi Ahmad Fauzan', nis: '2024006', className: 'X IPA 1', gender: 'Laki-laki', date: '2024-09-06', phone: '081234567806', birthDate: '2009-09-02', address: 'Jl. Cendana No. 17' }
  ];

  function readStudents() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleStudents));
    } catch (error) {
      console.warn('Penyimpanan lokal tidak tersedia; menggunakan data contoh.', error);
    }
    return sampleStudents.slice();
  }

  function writeStudents(students) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
      return true;
    } catch (error) {
      showToast('Data tidak dapat disimpan di browser ini.', 'error');
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();
  }

  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  }

  function showToast(message, type = '') {
    const region = document.getElementById('toastRegion');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`.trim();
    toast.textContent = message;
    region.append(toast);
    window.setTimeout(() => toast.remove(), 3200);
  }

  function getLoginAccount() {
    try {
      const email = sessionStorage.getItem(LOGIN_SESSION_KEY)?.toLocaleLowerCase('id-ID');
      return DEMO_ACCOUNTS.find((account) => account.email === email) || null;
    } catch (error) {
      console.error('Tidak dapat membaca sesi login demo.', error);
      return null;
    }
  }

  function studentRow(student, withActions = false) {
    const avatarStyles = ['avatar-purple', 'avatar-blue', 'avatar-green', 'avatar-orange'];
    const style = avatarStyles[Array.from(student.nis).reduce((total, char) => total + char.charCodeAt(0), 0) % avatarStyles.length];
    return `<tr>
      ${withActions ? '<td><input type="checkbox" aria-label="Pilih siswa"></td>' : ''}
      <td><div class="student-cell"><span class="student-avatar ${style}">${escapeHTML(initials(student.name))}</span><span>${escapeHTML(student.name)}</span></div></td>
      <td>${escapeHTML(student.nis)}</td><td>${escapeHTML(student.className)}</td>
      ${withActions ? `<td>${escapeHTML(student.gender || '—')}</td>` : ''}
      <td>${escapeHTML(formatDate(student.date))}</td><td><span class="status-pill">Aktif</span></td>
      ${withActions ? `<td><a class="row-action" href="form-siswa.html?nis=${encodeURIComponent(student.nis)}" aria-label="Edit ${escapeHTML(student.name)}" title="Edit">✎</a><button class="row-action delete" type="button" data-delete-nis="${escapeHTML(student.nis)}" aria-label="Hapus ${escapeHTML(student.name)}" title="Hapus">⌫</button></td>` : ''}
    </tr>`;
  }

  function updateCounters(students) {
    document.querySelectorAll('[data-student-count]').forEach((element) => { element.textContent = String(students.length); });
    // Baseline represents the remaining mock school records beyond the six visible examples.
    document.querySelectorAll('[data-total-students]').forEach((element) => {
      element.textContent = new Intl.NumberFormat('id-ID').format(Math.max(0, 1278 + students.length));
    });
  }

  function renderTables(students) {
    const recent = document.getElementById('recentStudents');
    if (recent) recent.innerHTML = students.slice(0, 5).map((student) => studentRow(student)).join('');
    const report = document.getElementById('reportStudents');
    if (report) report.innerHTML = students.slice(0, 5).map((student) => studentRow(student)).join('');
    const table = document.getElementById('studentsTable');
    if (!table) return;
    const query = (document.getElementById('studentSearch')?.value || '').trim().toLocaleLowerCase('id-ID');
    const selectedClass = document.getElementById('classFilter')?.value || '';
    const visible = students.filter((student) => {
      const matchesQuery = `${student.name} ${student.nis}`.toLocaleLowerCase('id-ID').includes(query);
      return matchesQuery && (!selectedClass || student.className === selectedClass);
    });
    table.innerHTML = visible.map((student) => studentRow(student, true)).join('');
    const count = document.getElementById('resultCount');
    if (count) count.textContent = `${visible.length} siswa`;
    const label = document.getElementById('paginationLabel');
    if (label) label.textContent = visible.length ? `Menampilkan ${visible.length} dari ${students.length} siswa` : 'Tidak ada data untuk ditampilkan';
    document.getElementById('emptyState')?.classList.toggle('hidden', visible.length !== 0);
  }

  function initStudents() {
    if (!document.querySelector('[data-student-count], [data-total-students], #recentStudents, #studentsTable, #reportStudents')) return;
    let students = readStudents();
    updateCounters(students);
    renderTables(students);
    document.getElementById('studentSearch')?.addEventListener('input', () => renderTables(students));
    document.getElementById('classFilter')?.addEventListener('change', () => renderTables(students));

    const modal = document.getElementById('deleteModal');
    let pendingNis = '';
    document.getElementById('studentsTable')?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-delete-nis]');
      if (!button || !modal) return;
      pendingNis = button.dataset.deleteNis || '';
      modal.classList.remove('hidden');
    });
    const closeModal = () => { modal?.classList.add('hidden'); pendingNis = ''; };
    document.getElementById('cancelDelete')?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
    document.getElementById('confirmDelete')?.addEventListener('click', () => {
      const deleted = students.find((student) => student.nis === pendingNis);
      students = students.filter((student) => student.nis !== pendingNis);
      if (writeStudents(students)) {
        updateCounters(students);
        renderTables(students);
        showToast(`${deleted?.name || 'Data siswa'} berhasil dihapus.`, 'success');
      }
      closeModal();
    });
  }

  function initForm() {
    const form = document.getElementById('studentForm');
    if (!form) return;
    const students = readStudents();
    const params = new URLSearchParams(window.location.search);
    const editNis = params.get('nis');
    const existing = editNis ? students.find((student) => student.nis === editNis) : null;
    const fields = ['fullName', 'nis', 'gender', 'birthDate', 'phone', 'studentClass', 'enrollmentDate', 'address'];
    const today = new Date().toISOString().slice(0, 10);

    document.getElementById('enrollmentDate').value = today;
    if (existing) {
      document.getElementById('formPageTitle').textContent = 'Edit Data Siswa';
      document.querySelector('.student-form .form-footer .button-primary').innerHTML = '<span>✓</span> Perbarui Data Siswa';
      document.getElementById('originalNis').value = existing.nis;
      const keys = { fullName: 'name', nis: 'nis', gender: 'gender', birthDate: 'birthDate', phone: 'phone', studentClass: 'className', enrollmentDate: 'date', address: 'address' };
      fields.forEach((id) => { document.getElementById(id).value = existing[keys[id]] || ''; });
    }

    form.addEventListener('reset', () => {
      window.setTimeout(() => form.querySelectorAll('.field').forEach((field) => field.classList.remove('invalid')), 0);
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let valid = true;
      form.querySelectorAll('.field').forEach((field) => {
        const input = field.querySelector('input:not([type=hidden]), select');
        const error = field.querySelector('.field-error');
        if (!input) return;
        let message = '';
        if (input.required && !input.value.trim()) message = 'Bagian ini wajib diisi.';
        else if (input.id === 'fullName' && input.value.trim().length < 3) message = 'Nama minimal terdiri dari 3 karakter.';
        else if (input.id === 'nis' && !/^\d{5,15}$/.test(input.value.trim())) message = 'NIS harus berupa 5–15 digit angka.';
        else if (input.id === 'phone' && input.value && !/^[0-9+() -]{8,20}$/.test(input.value.trim())) message = 'Nomor telepon tidak valid.';
        field.classList.toggle('invalid', Boolean(message));
        if (error) error.textContent = message;
        if (message) valid = false;
      });
      if (!valid) {
        form.querySelector('.field.invalid input, .field.invalid select')?.focus();
        showToast('Periksa kembali kolom yang ditandai.', 'error');
        return;
      }
      const newNis = document.getElementById('nis').value.trim();
      const originalNis = document.getElementById('originalNis').value;
      const duplicate = students.some((student) => student.nis === newNis && student.nis !== originalNis);
      if (duplicate) {
        const nisField = document.getElementById('nis').closest('.field');
        nisField.classList.add('invalid');
        nisField.querySelector('.field-error').textContent = 'NIS sudah terdaftar.';
        document.getElementById('nis').focus();
        showToast('NIS tersebut sudah digunakan.', 'error');
        return;
      }
      const student = {
        name: document.getElementById('fullName').value.trim(), nis: newNis,
        gender: document.getElementById('gender').value, birthDate: document.getElementById('birthDate').value,
        phone: document.getElementById('phone').value.trim(), className: document.getElementById('studentClass').value,
        date: document.getElementById('enrollmentDate').value, address: document.getElementById('address').value.trim()
      };
      const nextStudents = originalNis ? students.map((item) => item.nis === originalNis ? student : item) : [student, ...students];
      if (!writeStudents(nextStudents)) return;
      showToast(originalNis ? 'Data siswa berhasil diperbarui.' : 'Siswa baru berhasil ditambahkan.', 'success');
      window.setTimeout(() => { window.location.href = 'data-siswa.html'; }, 650);
    });
  }

  function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const email = document.getElementById('loginEmail').value.trim().toLocaleLowerCase('id-ID');
      const password = document.getElementById('loginPassword').value;
      const account = DEMO_ACCOUNTS.find((item) => item.email === email && item.password === password);
      if (!account) {
        showToast('Email atau kata sandi salah. Gunakan akun demo yang tercantum di halaman ini.', 'error');
        return;
      }
      try {
        sessionStorage.setItem(LOGIN_SESSION_KEY, account.email);
      } catch (error) {
        showToast('Status login tidak dapat disimpan di sesi browser ini.', 'error');
        console.error('Tidak dapat menyimpan sesi login demo.', error);
        return;
      }
      showToast('Login demo berhasil. Membuka dashboard...', 'success');
      window.setTimeout(() => { window.location.href = '../index.html'; }, 650);
    });
  }

  function initTeacherDirectory() {
    const table = document.getElementById('teachersTable');
    const search = document.getElementById('teacherSearch');
    if (!table || !search) return;
    const rows = Array.from(table.querySelectorAll('tr'));
    const count = document.getElementById('teacherResultCount');
    const emptyState = document.getElementById('teacherEmptyState');
    const render = () => {
      const query = search.value.trim().toLocaleLowerCase('id-ID');
      let visibleCount = 0;
      rows.forEach((row) => {
        const visible = row.textContent.toLocaleLowerCase('id-ID').includes(query);
        row.classList.toggle('hidden', !visible);
        if (visible) visibleCount += 1;
      });
      if (count) count.textContent = `${visibleCount} guru`;
      emptyState?.classList.toggle('hidden', visibleCount !== 0);
    };
    search.addEventListener('input', render);
    render();
  }

  function initScheduleDirectory() {
    const table = document.getElementById('scheduleTable');
    if (!table) return;
    const rows = Array.from(table.querySelectorAll('tr'));
    const classFilter = document.getElementById('scheduleClassFilter');
    const dayFilter = document.getElementById('scheduleDayFilter');
    const count = document.getElementById('scheduleResultCount');
    const emptyState = document.getElementById('scheduleEmptyState');
    const render = () => {
      let visibleCount = 0;
      rows.forEach((row) => {
        const matchesClass = !classFilter.value || row.dataset.class === classFilter.value;
        const matchesDay = !dayFilter.value || row.dataset.day === dayFilter.value;
        const visible = matchesClass && matchesDay;
        row.classList.toggle('hidden', !visible);
        if (visible) visibleCount += 1;
      });
      if (count) count.textContent = `${visibleCount} jadwal`;
      emptyState?.classList.toggle('hidden', visibleCount !== 0);
    };
    classFilter?.addEventListener('change', render);
    dayFilter?.addEventListener('change', render);
    render();
  }

  function initDirectoryFilters() {
    const tableId = document.body.dataset.directoryTable;
    if (!tableId) return;
    const table = document.getElementById(tableId);
    if (!table) return;
    const rows = Array.from(table.querySelectorAll('tr'));
    const search = document.getElementById('directorySearch');
    const filters = Array.from(document.querySelectorAll('[data-filter-key]'));
    const count = document.getElementById('directoryResultCount');
    const emptyState = document.getElementById('directoryEmptyState');
    const label = document.body.dataset.directoryLabel || 'data';
    const render = () => {
      const query = (search?.value || '').trim().toLocaleLowerCase('id-ID');
      let visibleCount = 0;
      rows.forEach((row) => {
        const matchesQuery = row.textContent.toLocaleLowerCase('id-ID').includes(query);
        const matchesFilters = filters.every((filter) => !filter.value || row.dataset[filter.dataset.filterKey] === filter.value);
        const visible = matchesQuery && matchesFilters;
        row.classList.toggle('hidden', !visible);
        if (visible) visibleCount += 1;
      });
      if (count) count.textContent = `${visibleCount} ${label}`;
      emptyState?.classList.toggle('hidden', visibleCount !== 0);
    };
    search?.addEventListener('input', render);
    filters.forEach((filter) => filter.addEventListener('change', render));
    render();
  }

  function drawAttendanceChart() {
    const canvas = document.getElementById('attendanceChart');
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const values = [76, 84, 81, 93, 87, 97, 90];
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const pad = { left: 31, right: 10, top: 12, bottom: 10 };
    const plotWidth = width - pad.left - pad.right;
    const plotHeight = height - pad.top - pad.bottom;
    const y = (value) => pad.top + (100 - value) / 50 * plotHeight;
    [50, 70, 90].forEach((mark) => {
      const lineY = y(mark);
      context.beginPath(); context.moveTo(pad.left, lineY); context.lineTo(width - pad.right, lineY);
      context.strokeStyle = 'rgba(180,198,235,.10)'; context.lineWidth = 1; context.stroke();
      context.fillStyle = '#7785a4'; context.font = '9px DM Sans, sans-serif'; context.textAlign = 'left';
      context.fillText(`${mark}%`, 0, lineY + 3);
    });
    const points = values.map((value, index) => ({ x: pad.left + (plotWidth / (values.length - 1)) * index, y: y(value) }));
    const gradient = context.createLinearGradient(0, pad.top, 0, height);
    gradient.addColorStop(0, 'rgba(168,138,255,.27)'); gradient.addColorStop(1, 'rgba(168,138,255,0)');
    context.beginPath();
    points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
    context.lineTo(points.at(-1).x, height); context.lineTo(points[0].x, height); context.closePath();
    context.fillStyle = gradient; context.fill();
    context.beginPath();
    points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
    context.strokeStyle = '#ad91ff'; context.lineWidth = 2.5; context.lineJoin = 'round'; context.lineCap = 'round'; context.stroke();
    points.forEach((point) => {
      context.beginPath(); context.arc(point.x, point.y, 3, 0, Math.PI * 2);
      context.fillStyle = '#c9b6ff'; context.fill(); context.strokeStyle = '#2b2850'; context.lineWidth = 2; context.stroke();
    });
  }

  function initShell() {
    const mainNav = document.querySelector('.main-nav[aria-label="Navigasi utama"]');
    const isPagesDirectory = window.location.pathname.split('/').includes('pages');
    const currentPage = isPagesDirectory ? window.location.pathname.split('/').pop() : 'index.html';
    const account = getLoginAccount();
    if (currentPage !== 'login.html') {
      if (!account) {
        window.location.replace(isPagesDirectory ? 'login.html' : 'pages/login.html');
        return;
      }
      const userAllowedPages = ['index.html', 'data-siswa.html', 'data-guru.html'];
      if (account.role !== 'admin' && !userAllowedPages.includes(currentPage)) {
        window.location.replace(isPagesDirectory ? '../index.html' : 'index.html');
        return;
      }
    }
    if (account) {
      const topActions = document.querySelector('.top-actions');
      if (topActions && !topActions.querySelector('[data-logout-action]')) {
        const logoutButton = document.createElement('button');
        logoutButton.className = 'icon-button';
        logoutButton.type = 'button';
        logoutButton.dataset.logoutAction = '';
        logoutButton.setAttribute('aria-label', 'Keluar dari akun');
        logoutButton.title = 'Keluar dari akun';
        logoutButton.textContent = 'Keluar';
        logoutButton.addEventListener('click', () => {
          try {
            sessionStorage.removeItem(LOGIN_SESSION_KEY);
            window.location.href = isPagesDirectory ? 'login.html' : 'pages/login.html';
          } catch (error) {
            showToast('Tidak dapat mengakhiri sesi login.', 'error');
            console.error('Tidak dapat menghapus sesi login demo.', error);
          }
        });
        topActions.append(logoutButton);
      }
    }
    if (mainNav) {
      const allItems = [
        { path: 'login.html', icon: '⇥', label: 'Login' },
        { path: 'index.html', icon: '◫', label: 'Dashboard' },
        { path: 'data-siswa.html', icon: '♙', label: 'Data Siswa' },
        { path: 'data-guru.html', icon: '♟', label: 'Data Guru' },
        { path: 'data-kelas.html', icon: '▦', label: 'Data Kelas' },
        { path: 'mata-pelajaran.html', icon: '▤', label: 'Mata Pelajaran' },
        { path: 'jadwal-kelas.html', icon: '◷', label: 'Jadwal' },
        { path: 'nilai.html', icon: '★', label: 'Nilai' },
        { path: 'absensi.html', icon: '✓', label: 'Absensi' },
        { path: 'laporan.html', icon: '▧', label: 'Laporan' }
      ];
      const items = account?.role === 'admin'
        ? allItems
        : allItems.filter((item) => ['login.html', 'index.html', 'data-siswa.html', 'data-guru.html'].includes(item.path));
      mainNav.replaceChildren();
      items.forEach((item) => {
        const href = isPagesDirectory
          ? (item.path === 'index.html' ? '../index.html' : item.path)
          : (item.path === 'index.html' ? 'index.html' : `pages/${item.path}`);
        const link = document.createElement('a');
        link.className = 'nav-link';
        if (item.path === currentPage) link.classList.add('active');
        link.href = href;
        const icon = document.createElement('span');
        icon.className = 'nav-icon';
        icon.textContent = item.icon;
        link.append(icon, document.createTextNode(item.label));
        mainNav.append(link);
      });
    }
    document.getElementById('menuToggle')?.addEventListener('click', () => document.getElementById('sidebar')?.classList.toggle('open'));
    document.querySelectorAll('[data-toast]').forEach((element) => element.addEventListener('click', (event) => {
      if (element.tagName === 'A') event.preventDefault();
      showToast(element.dataset.toast || 'Aksi berhasil.');
    }));
    document.getElementById('printReport')?.addEventListener('click', () => window.print());
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') document.getElementById('sidebar')?.classList.remove('open');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initShell();
    initStudents();
    initForm();
    initLogin();
    initTeacherDirectory();
    initScheduleDirectory();
    initDirectoryFilters();
    drawAttendanceChart();
    window.addEventListener('resize', drawAttendanceChart);
  });
})();

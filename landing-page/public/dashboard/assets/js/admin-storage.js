document.addEventListener('DOMContentLoaded', function () {
    const STORAGE_KEY = window.GreenTrashStore.key;
    const LEGACY_STORAGE_KEY = 'greentrash_admin_data_v1';
    const MAX_EVIDENCE_SIZE = 350 * 1024;
    const notice = document.querySelector('#admin-demo-notice');
    const activeRole = localStorage.getItem('bank_sampah_role');
    if (activeRole && activeRole !== 'admin') {
        window.location.replace(activeRole === 'collector' ? 'collector.html' : 'user.html');
        return;
    }

    function showNotice(message, type) {
        if (window.GreenTrashPopup) {
            window.GreenTrashPopup.notify(message, type);
            return;
        }
        if (!notice) return;
        notice.className = `alert alert-${type || 'info'}`;
        notice.setAttribute('role', 'status');
        notice.setAttribute('aria-live', 'polite');
        notice.textContent = message;
        notice.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function seedData() {
        return {
            version: 2,
            profile: {
                name: '',
                email: '',
                phone: '',
                address: '',
                role: 'Administrator',
                unit: ''
            },
            deposits: [],
            withdrawals: [],
            collectors: [],
            prices: [],
            userProfiles: {},
            balances: {}
        };
    }

    function isValidData(value) {
        const valid = value && value.version === 2 && value.profile &&
            Array.isArray(value.deposits) && Array.isArray(value.withdrawals) &&
            value.balances && typeof value.balances === 'object';
        if (valid && !Array.isArray(value.collectors)) value.collectors = [];
        if (valid && !Array.isArray(value.prices)) value.prices = [];
        if (valid && (!value.userProfiles || typeof value.userProfiles !== 'object' || Array.isArray(value.userProfiles))) value.userProfiles = {};
        return valid;
    }

    function saveData(nextData) {
        try {
            window.GreenTrashStore.save(nextData);
            state = nextData;
            return true;
        } catch (error) {
            console.error('Unable to save GreenTrash local data.', error);
            showNotice('Perubahan gagal disimpan di browser. Periksa ruang penyimpanan localStorage.', 'danger');
            return false;
        }
    }

    let state;
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === null) {
            state = seedData();
            if (!saveData(state)) return;
            localStorage.removeItem(LEGACY_STORAGE_KEY);
        } else {
            state = JSON.parse(stored);
            if (!isValidData(state)) {
                showNotice('Data localStorage GreenTrash tidak valid. Data tidak diubah agar tidak hilang.', 'danger');
                return;
            }
        }
    } catch (error) {
        console.error('Unable to read GreenTrash local data.', error);
        showNotice('Data local tidak bisa dibaca. Pastikan browser mengizinkan localStorage.', 'danger');
        return;
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[character];
        });
    }

    function formatMoney(value) {
        return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
    }

    function findPrice(data, category) {
        const normalizedCategory = String(category || '').trim().toLocaleLowerCase();
        return data.prices.find(price =>
            String(price.category || '').trim().toLocaleLowerCase() === normalizedCategory
        );
    }

    function statusLabel(status) {
        const labels = {
            menunggu_konfirmasi: 'Menunggu Konfirmasi',
            perlu_penugasan: 'Siap Ditugaskan',
            dijadwalkan: 'Dijadwalkan',
            diangkut: 'Diangkut ke Gudang',
            selesai: 'Selesai',
            ditolak: 'Ditolak',
            dibatalkan: 'Dibatalkan',
            menunggu: 'Menunggu',
            berhasil: 'Berhasil'
        };
        return labels[status] || status;
    }

    function statusBadge(status) {
        const color = status === 'selesai' || status === 'berhasil' ? 'success' :
            status === 'ditolak' || status === 'dibatalkan' ? 'danger' :
                status === 'diangkut' ? 'primary' :
                    status === 'dijadwalkan' || status === 'perlu_penugasan' ? 'info' : 'warning';
        const textColor = color === 'warning' || color === 'info' ? ' text-dark' : '';
        return `<span class="badge bg-${color}${textColor}">${escapeHtml(statusLabel(status))}</span>`;
    }

    function actionButton(action, id, label, icon, variant, disabled) {
        return `<button class="btn-custom ${variant || 'btn-custom-primary'} btn-custom-sm" type="button" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" data-admin-action="${action}" data-record-id="${escapeHtml(id)}"${disabled ? ' disabled' : ''}><i class="bi ${icon}" aria-hidden="true"></i></button>`;
    }

    function depositPhotoPreview(deposit) {
        const photoUrl = window.GreenTrashStore.photoUrl(deposit.photo);
        if (!photoUrl) return '<span class="text-muted">Tidak ada foto</span>';
        return `<button class="border-0 bg-transparent p-0" type="button" data-admin-action="view-deposit-photo" data-record-id="${escapeHtml(deposit.id)}" aria-label="Lihat foto pengajuan ${escapeHtml(deposit.id)}" title="Klik untuk melihat foto"><img src="${escapeHtml(photoUrl)}" alt="Foto sampah pengajuan ${escapeHtml(deposit.id)}" width="72" height="56" class="img-thumbnail" style="object-fit: cover;"></button>`;
    }

    function withdrawalEvidenceButton(withdrawal) {
        const evidence = withdrawal.evidence;
        if (!evidence || !evidence.dataUrl) return '<span class="table-user-sub">Bukti tidak tersedia</span>';
        return `<button class="btn-custom btn-custom-outline-secondary btn-custom-sm" type="button" data-admin-action="view-withdrawal-evidence" data-record-id="${escapeHtml(withdrawal.id)}" aria-label="Lihat bukti transfer ${escapeHtml(withdrawal.id)}"><i class="bi bi-image me-1" aria-hidden="true"></i>${escapeHtml(evidence.name || 'Lihat bukti')}</button>`;
    }

    function emptyRow(table, message) {
        const columnCount = table.querySelectorAll('thead th').length;
        return `<tr><td colspan="${columnCount}" class="text-center text-muted py-4">${escapeHtml(message)}</td></tr>`;
    }

    function renderRequests(table, compact) {
        const tbody = table.querySelector('tbody');
        const rows = state.deposits.filter(function (deposit) {
            return compact
                ? deposit.status === 'menunggu_konfirmasi'
                : deposit.status === 'menunggu_konfirmasi' || deposit.status === 'ditolak';
        });
        if (!rows.length) {
            tbody.innerHTML = emptyRow(table, 'Tidak ada pengajuan pada tahap ini.');
            return;
        }
        tbody.innerHTML = rows.map(function (deposit) {
            const detailsButton = actionButton('view-deposit', deposit.id, `Lihat pengajuan ${deposit.id}`, 'bi-eye', 'btn-custom-outline-secondary');
            if (compact) {
                return `<tr>
                    <td class="table-order-id">${escapeHtml(deposit.id)}</td>
                    <td><span class="table-user-name">${escapeHtml(deposit.customerName || deposit.customer)}</span></td>
                    <td>${escapeHtml(deposit.categories)}<span class="table-user-sub d-block">Estimasi ${escapeHtml(deposit.estimatedWeight)} kg</span></td>
                    <td><div class="d-flex align-items-center gap-2">${depositPhotoPreview(deposit)}${detailsButton}</div></td>
                    <td>${escapeHtml(deposit.schedule)}</td>
                    <td>${deposit.present ? '<span class="badge-table success">Bersedia hadir</span>' : '<span class="badge-table failed">Belum konfirmasi</span>'}</td>
                    <td>${statusBadge(deposit.status)}</td>
                    <td><div class="d-flex align-items-center gap-2">
                        ${actionButton('approve-deposit', deposit.id, 'Setujui kelayakan', 'bi-check-circle', 'btn-custom-outline-primary')}
                        ${actionButton('reject-deposit', deposit.id, 'Tolak pengajuan', 'bi-x-circle', 'btn-custom-outline-danger')}
                    </div><input class="form-control-custom form-control-custom-sm mt-2" type="text" maxlength="160" placeholder="Alasan jika ditolak" aria-label="Alasan penolakan ${escapeHtml(deposit.id)}" data-rejection-reason="${escapeHtml(deposit.id)}"></td>
                </tr>`;
            }
            const actions = deposit.status === 'menunggu_konfirmasi'
                ? `<div class="d-flex align-items-center gap-2">
                    ${actionButton('approve-deposit', deposit.id, 'Setujui kelayakan', 'bi-check-circle', 'btn-custom-outline-primary')}
                    ${actionButton('reject-deposit', deposit.id, 'Tolak pengajuan', 'bi-x-circle', 'btn-custom-outline-danger')}
                </div><input class="form-control-custom form-control-custom-sm mt-2" type="text" maxlength="160" placeholder="Alasan jika ditolak" aria-label="Alasan penolakan ${escapeHtml(deposit.id)}" data-rejection-reason="${escapeHtml(deposit.id)}">`
                : `<span class="table-user-sub">Alasan: ${escapeHtml(deposit.rejectionReason)}</span>`;
            return `<tr>
                <td><strong>${escapeHtml(deposit.id)}</strong><br><span class="text-muted">${escapeHtml(deposit.customerName || deposit.customer)}</span></td>
                <td>${escapeHtml(deposit.categories)}</td>
                <td>${escapeHtml(deposit.estimatedWeight)} kg</td>
                <td>${escapeHtml(deposit.schedule)}</td>
                <td>${statusBadge(deposit.status)}</td>
                <td><div class="d-flex flex-wrap align-items-center gap-2">${depositPhotoPreview(deposit)}${actions}</div></td>
            </tr>`;
        }).join('');
    }

    function renderAssignments(table) {
        const tbody = table.querySelector('tbody');
        const rows = state.deposits.filter(deposit => deposit.status === 'perlu_penugasan');
        if (!rows.length) {
            tbody.innerHTML = emptyRow(table, 'Belum ada pengajuan yang siap ditugaskan.');
            return;
        }
        tbody.innerHTML = rows.map(function (deposit) {
            const options = state.collectors.map(collector =>
                `<option value="${escapeHtml(collector.username)}"${deposit.collector === collector.username ? ' selected' : ''}>${escapeHtml(collector.name)} (@${escapeHtml(collector.username)})</option>`
            ).join('');
            return `<tr>
                <td><strong>${escapeHtml(deposit.id)}</strong><br><span class="text-muted">${escapeHtml(deposit.customerName || deposit.customer)}</span></td>
                <td>${escapeHtml(deposit.address)}</td>
                <td>${escapeHtml(deposit.schedule)}</td>
                <td><select class="form-select-custom" aria-label="Pilih pengepul untuk ${escapeHtml(deposit.id)}" data-collector-for="${escapeHtml(deposit.id)}"><option value="">${options ? 'Pilih pengepul' : 'Tambahkan pengepul dulu'}</option>${options}</select></td>
                <td>${statusBadge(deposit.status)}</td>
                <td>${actionButton('assign-collector', deposit.id, `Tugaskan pengepul untuk ${deposit.id}`, 'bi-truck', undefined, !options)}</td>
            </tr>`;
        }).join('');
    }

    function renderCollectors(table) {
        const tbody = table.querySelector('tbody');
        if (!state.collectors.length) {
            tbody.innerHTML = emptyRow(table, 'Belum ada pengepul. Tambahkan pengepul agar bisa dipilih saat penugasan.');
            return;
        }
        tbody.innerHTML = state.collectors.map(function (collector) {
            const activeTasks = state.deposits.filter(deposit =>
                deposit.collector === collector.username && ['dijadwalkan', 'diangkut'].includes(deposit.status)
            ).length;
            return `<tr>
                <td><strong>${escapeHtml(collector.name)}</strong></td>
                <td>${escapeHtml(collector.username)}</td>
                <td>${escapeHtml(collector.phone || '-')}</td>
                <td>${activeTasks}</td>
                <td>${actionButton('view-collector', collector.username, `Lihat tugas ${collector.name}`, 'bi-eye', 'btn-custom-outline-secondary')}</td>
            </tr>`;
        }).join('');
    }

    function renderPrices(table) {
        const tbody = table.querySelector('tbody');
        if (!state.prices.length) {
            tbody.innerHTML = emptyRow(table, 'Belum ada harga. Tambahkan kategori dan harga per kg terlebih dahulu.');
            return;
        }
        tbody.innerHTML = state.prices.map(price => `<tr>
            <td><strong>${escapeHtml(price.category)}</strong></td>
            <td><input class="form-control-custom form-control-custom-sm" type="number" min="1" step="1" value="${escapeHtml(price.pricePerKg)}" aria-label="Harga per kg untuk ${escapeHtml(price.category)}" data-price-input="${escapeHtml(price.id)}"></td>
            <td><div class="d-flex align-items-center gap-2">
                ${actionButton('update-price', price.id, `Simpan harga ${price.category}`, 'bi-check-lg', 'btn-custom-outline-primary')}
                ${actionButton('delete-price', price.id, `Hapus kategori ${price.category}`, 'bi-trash', 'btn-custom-outline-danger')}
            </div></td>
        </tr>`).join('');
    }

    function renderWarehouse(table) {
        const tbody = table.querySelector('tbody');
        const rows = state.deposits.filter(deposit => deposit.status === 'diangkut');
        if (!rows.length) {
            tbody.innerHTML = emptyRow(table, 'Tidak ada setoran yang menunggu konfirmasi gudang.');
            return;
        }
        tbody.innerHTML = rows.map(function (deposit) {
            return `<tr>
                <td><strong>${escapeHtml(deposit.id)}</strong><br><span class="text-muted">${escapeHtml(deposit.customerName || deposit.customer)}</span></td>
                <td>${escapeHtml(deposit.collectorName || deposit.collector)}</td>
                <td>${escapeHtml(deposit.actualWeight)} kg</td>
                <td>${deposit.unitPrice ? `${formatMoney(deposit.unitPrice)} / kg` : '-'}</td>
                <td>${formatMoney(deposit.amount)}</td>
                <td>${statusBadge(deposit.status)}</td>
                <td>${actionButton('confirm-warehouse', deposit.id, `Konfirmasi penerimaan ${deposit.id}`, 'bi-box-seam')}</td>
            </tr>`;
        }).join('');
    }

    function renderWithdrawals(table, compact) {
        const tbody = table.querySelector('tbody');
        if (!state.withdrawals.length) {
            tbody.innerHTML = emptyRow(table, 'Belum ada permintaan penarikan.');
            return;
        }
        tbody.innerHTML = state.withdrawals.map(function (withdrawal) {
            const evidence = withdrawal.evidence;
            const evidenceInput = withdrawal.status === 'menunggu'
                ? `<input class="form-control-custom form-control-custom-sm mb-2" type="file" accept="image/*" aria-label="Unggah bukti transfer ${escapeHtml(withdrawal.customer)}" data-evidence-for="${escapeHtml(withdrawal.id)}">${evidence ? withdrawalEvidenceButton(withdrawal) : ''}`
                : withdrawalEvidenceButton(withdrawal);
            const action = withdrawal.status === 'menunggu'
                ? actionButton('process-withdrawal', withdrawal.id, `Tandai penarikan ${withdrawal.id} berhasil`, 'bi-check-circle')
                : '';
            const cells = [
                `<td><strong>${escapeHtml(withdrawal.customerName || withdrawal.customer)}</strong><br><span class="text-muted">${escapeHtml(withdrawal.id)}</span></td>`,
                `<td>${formatMoney(withdrawal.amount)}</td>`,
                `<td>${escapeHtml(withdrawal.method)}</td>`
            ];
            if (!compact) cells.push(`<td>${escapeHtml(withdrawal.destination)}</td>`);
            else cells.push(`<td>${evidenceInput}</td>`);
            cells.push(`<td>${statusBadge(withdrawal.status)}</td>`);
            cells.push(compact ? `<td>${action}</td>` : `<td>${compact ? '' : evidenceInput}${action}</td>`);
            return `<tr>${cells.join('')}</tr>`;
        }).join('');
    }

    function renderSummary() {
        const counts = {
            pending: state.deposits.filter(item => item.status === 'menunggu_konfirmasi').length,
            assignments: state.deposits.filter(item => item.status === 'perlu_penugasan').length,
            scheduled: state.deposits.filter(item => item.status === 'dijadwalkan').length,
            transported: state.deposits.filter(item => item.status === 'diangkut').length,
            warehouse: state.deposits.filter(item => item.status === 'diangkut').length,
            completed: state.deposits.filter(item => item.status === 'selesai').length,
            withdrawals: state.withdrawals.filter(item => item.status === 'menunggu').length,
            collectors: state.collectors.length,
            prices: state.prices.length
        };
        document.querySelectorAll('[data-admin-count]').forEach(function (element) {
            element.textContent = counts[element.getAttribute('data-admin-count')] || 0;
        });
        document.querySelectorAll('[data-admin-progress]').forEach(function (bar) {
            const key = bar.getAttribute('data-admin-progress');
            const total = key === 'withdrawals' ? state.withdrawals.length : state.deposits.length;
            const percentage = total ? (counts[key] / total) * 100 : 0;
            bar.style.width = `${percentage}%`;
            const progress = bar.closest('[role="progressbar"]');
            if (progress) progress.setAttribute('aria-valuenow', String(Math.round(percentage)));
        });
    }

    function renderProfile() {
        const profile = state.profile;
        const fields = {
            'profile-name': profile.name,
            'profile-email': profile.email,
            'profile-phone': profile.phone,
            'profile-address': profile.address,
            'profile-role': profile.role
        };
        Object.keys(fields).forEach(function (id) {
            const field = document.getElementById(id);
            if (field) field.value = fields[id] || '';
        });
        const summary = document.getElementById('profile-summary-title');
        if (summary) summary.textContent = profile.name || 'Profil Admin';
        const summaryEmail = document.querySelector('[data-profile-email]');
        if (summaryEmail) summaryEmail.textContent = profile.email;
        const summaryUnit = document.querySelector('[data-profile-unit]');
        if (summaryUnit) summaryUnit.textContent = profile.unit;
        document.querySelectorAll('.navbar-profile-name').forEach(element => {
            element.textContent = profile.name || 'Admin';
        });
    }

    function renderAll() {
        document.querySelectorAll('[data-admin-table]').forEach(function (table) {
            const type = table.getAttribute('data-admin-table');
            if (type === 'requests-dashboard') renderRequests(table, true);
            if (type === 'requests') renderRequests(table, false);
            if (type === 'assignments') renderAssignments(table);
            if (type === 'collectors') renderCollectors(table);
            if (type === 'prices') renderPrices(table);
            if (type === 'warehouse') renderWarehouse(table);
            if (type === 'withdrawals') renderWithdrawals(table, false);
            if (type === 'withdrawals-dashboard') renderWithdrawals(table, true);
        });
        renderSummary();
        renderProfile();
    }

    function updateData(mutator, successMessage) {
        const nextData = JSON.parse(JSON.stringify(state));
        const result = mutator(nextData);
        if (result !== true) return false;
        if (saveData(nextData)) {
            renderAll();
            showNotice(successMessage, 'success');
            return true;
        }
        return false;
    }

    function findDeposit(data, id) {
        return data.deposits.find(deposit => deposit.id === id);
    }

    function processAction(button) {
        const action = button.getAttribute('data-admin-action');
        const id = button.getAttribute('data-record-id');
        if (!action || !id) return;

        if (action === 'update-price') {
            const price = state.prices.find(item => item.id === id);
            const input = document.querySelector(`[data-price-input="${CSS.escape(id)}"]`);
            const pricePerKg = input ? Number(input.value) : NaN;
            if (!price || !Number.isSafeInteger(pricePerKg) || pricePerKg < 1) {
                showNotice('Harga per kg harus berupa bilangan bulat lebih besar dari Rp 0.', 'warning');
                return;
            }
            updateData(function (data) {
                const currentPrice = data.prices.find(item => item.id === id);
                if (!currentPrice) return false;
                currentPrice.pricePerKg = pricePerKg;
                return true;
            }, `Harga ${price.category} diperbarui menjadi ${formatMoney(pricePerKg)} per kg.`);
            return;
        }

        if (action === 'delete-price') {
            const price = state.prices.find(item => item.id === id);
            if (!price) return;
            if (state.deposits.some(deposit => findPrice(state, deposit.categories)?.id === id)) {
                showNotice('Kategori ini sudah dipakai pada pengajuan. Ubah harganya saja agar riwayat setoran tetap terhubung.', 'warning');
                return;
            }
            updateData(function (data) {
                data.prices = data.prices.filter(item => item.id !== id);
                return true;
            }, `Kategori harga ${price.category} dihapus.`);
            return;
        }

        if (action === 'view-deposit') {
            const deposit = findDeposit(state, id);
            if (deposit && window.GreenTrashPopup) {
                window.GreenTrashPopup.showDetails(`Detail Pengajuan ${deposit.id}`, [
                    ['Nasabah', deposit.customerName || deposit.customer],
                    ['Jenis sampah', deposit.categories],
                    ['Estimasi berat', `${deposit.estimatedWeight || '-'} kg`],
                    ['Berat aktual', deposit.actualWeight ? `${deposit.actualWeight} kg` : '-'],
                    ['Harga per kg', deposit.unitPrice ? `${formatMoney(deposit.unitPrice)} / kg` : '-'],
                    ['Nilai setoran', deposit.amount ? formatMoney(deposit.amount) : '-'],
                    ['Jadwal penjemputan', deposit.schedule],
                    ['Alamat', deposit.address],
                    ['Status', statusLabel(deposit.status)],
                    ['Kehadiran nasabah', deposit.present ? 'Bersedia hadir' : 'Belum dikonfirmasi'],
                    ['Pengepul', deposit.collectorName || deposit.collector],
                    ['Alasan penolakan', deposit.rejectionReason]
                ]);
            }
            return;
        }

        if (action === 'view-deposit-photo') {
            const deposit = findDeposit(state, id);
            const photoUrl = deposit ? window.GreenTrashStore.photoUrl(deposit.photo) : '';
            if (!photoUrl) {
                showNotice('Foto pengajuan tidak tersedia atau formatnya tidak valid.', 'warning');
                return;
            }
            if (!window.GreenTrashPopup) {
                showNotice('Pratinjau foto tidak tersedia di halaman ini.', 'danger');
                return;
            }
            window.GreenTrashPopup.showImage(`Foto Pengajuan ${id}`, photoUrl, `Foto sampah pengajuan ${id}`);
            return;
        }

        if (action === 'view-withdrawal-evidence') {
            const withdrawal = state.withdrawals.find(item => item.id === id);
            const source = withdrawal && withdrawal.evidence && typeof withdrawal.evidence.dataUrl === 'string'
                ? withdrawal.evidence.dataUrl
                : '';
            if (!/^data:image\/(?:jpeg|png|gif|webp|bmp|avif);base64,[A-Za-z0-9+/=]+$/.test(source)) {
                showNotice('Bukti transfer tidak tersedia atau format gambarnya tidak didukung.', 'warning');
                return;
            }
            if (!window.GreenTrashPopup) {
                showNotice('Pratinjau bukti transfer tidak tersedia di halaman ini.', 'danger');
                return;
            }
            window.GreenTrashPopup.showImage(`Bukti Transfer ${id}`, source, `Bukti transfer ${id}`);
            return;
        }

        if (action === 'view-collector') {
            const collector = state.collectors.find(item => item.username === id);
            if (collector && window.GreenTrashPopup) {
                const activeTasks = state.deposits.filter(deposit =>
                    deposit.collector === collector.username && ['dijadwalkan', 'diangkut'].includes(deposit.status)
                ).length;
                window.GreenTrashPopup.showDetails(`Detail Pengepul ${collector.name}`, [
                    ['Nama', collector.name],
                    ['Username', `@${collector.username}`],
                    ['Nomor telepon', collector.phone || 'Belum diisi'],
                    ['Tugas aktif', activeTasks]
                ]);
            }
            return;
        }

        if (action === 'approve-deposit') {
            updateData(function (data) {
                const deposit = findDeposit(data, id);
                if (!deposit || deposit.status !== 'menunggu_konfirmasi') {
                    showNotice('Pengajuan ini sudah diproses.', 'warning');
                    return false;
                }
                deposit.status = 'perlu_penugasan';
                return true;
            }, `Pengajuan ${id} disetujui dan masuk ke antrean penugasan.`);
            return;
        }

        if (action === 'reject-deposit') {
            const reasonInput = document.querySelector(`[data-rejection-reason="${CSS.escape(id)}"]`);
            const reason = reasonInput ? reasonInput.value.trim() : '';
            if (!reason) {
                showNotice('Isi alasan penolakan terlebih dahulu.', 'warning');
                if (reasonInput) reasonInput.focus();
                return;
            }
            updateData(function (data) {
                const deposit = findDeposit(data, id);
                if (!deposit || deposit.status !== 'menunggu_konfirmasi') {
                    showNotice('Pengajuan ini sudah diproses.', 'warning');
                    return false;
                }
                deposit.status = 'ditolak';
                deposit.rejectionReason = reason;
                return true;
            }, `Pengajuan ${id} ditolak dan alasannya disimpan.`);
            return;
        }

        if (action === 'assign-collector') {
            const collectorInput = document.querySelector(`[data-collector-for="${CSS.escape(id)}"]`);
            const collector = collectorInput ? collectorInput.value.trim() : '';
            if (!collector) {
                showNotice('Pilih pengepul yang sudah terdaftar terlebih dahulu.', 'warning');
                if (collectorInput) collectorInput.focus();
                return;
            }
            updateData(function (data) {
                const deposit = findDeposit(data, id);
                const assignedCollector = data.collectors.find(item => item.username === collector);
                if (!deposit || deposit.status !== 'perlu_penugasan') {
                    showNotice('Pengajuan ini tidak lagi menunggu penugasan.', 'warning');
                    return false;
                }
                if (!assignedCollector) {
                    showNotice('Pengepul sudah tidak terdaftar. Muat ulang pilihan dan pilih pengepul lain.', 'warning');
                    return false;
                }
                deposit.collector = collector;
                deposit.collectorName = assignedCollector.name;
                deposit.status = 'dijadwalkan';
                return true;
            }, `Penugasan ${id} berhasil disimpan untuk pengepul ${collector}.`);
            return;
        }

        if (action === 'confirm-warehouse') {
            updateData(function (data) {
                const deposit = findDeposit(data, id);
                if (!deposit || deposit.status !== 'diangkut') {
                    showNotice('Setoran ini sudah dikonfirmasi atau tidak tersedia.', 'warning');
                    return false;
                }
                deposit.status = 'selesai';
                deposit.completedAt = new Date().toISOString();
                const balanceKey = deposit.ownerId || deposit.customer;
                data.balances[balanceKey] = Number(data.balances[balanceKey] || 0) + Number(deposit.amount || 0);
                return true;
            }, `Penerimaan ${id} dikonfirmasi. Saldo nasabah bertambah ${formatMoney(findDeposit(state, id).amount)}.`);
            return;
        }

        if (action === 'process-withdrawal') {
            updateData(function (data) {
                const withdrawal = data.withdrawals.find(item => item.id === id);
                if (!withdrawal || withdrawal.status !== 'menunggu') {
                    showNotice('Permintaan ini sudah diproses.', 'warning');
                    return false;
                }
                if (!withdrawal.evidence || !withdrawal.evidence.dataUrl) {
                    showNotice('Unggah bukti transfer sebelum menandai penarikan berhasil.', 'warning');
                    return false;
                }
                const balanceKey = withdrawal.ownerId || withdrawal.customer;
                const balance = Number(data.balances[balanceKey] || 0);
                if (balance < withdrawal.amount) {
                    showNotice(`Saldo ${withdrawal.customerName || withdrawal.customer} tidak mencukupi untuk penarikan ini.`, 'danger');
                    return false;
                }
                data.balances[balanceKey] = balance - withdrawal.amount;
                withdrawal.status = 'berhasil';
                withdrawal.completedAt = new Date().toISOString();
                return true;
            }, `Penarikan ${id} berhasil diproses dan saldo nasabah diperbarui.`);
        }
    }

    window.addEventListener('storage', function (event) {
        if (event.key !== STORAGE_KEY || event.newValue === null) return;
        try {
            const nextData = JSON.parse(event.newValue);
            if (!isValidData(nextData)) throw new Error('Data GreenTrash tidak memenuhi format.');
            state = nextData;
            document.dispatchEvent(new CustomEvent('greentrash:data-updated', { detail: nextData }));
            renderAll();
        } catch (error) {
            console.error('Unable to refresh GreenTrash local data.', error);
            showNotice('Perubahan dari role lain gagal dibaca. Muat ulang halaman untuk mencoba lagi.', 'danger');
        }
    });

    document.addEventListener('click', function (event) {
        const button = event.target.closest('[data-admin-action]');
        if (button) processAction(button);
    });

    document.addEventListener('change', function (event) {
        const input = event.target.closest('[data-evidence-for]');
        if (!input || !input.files || !input.files[0]) return;
        const file = input.files[0];
        const id = input.getAttribute('data-evidence-for');
        if (!file.type.startsWith('image/')) {
            input.value = '';
            showNotice('Bukti transfer harus berupa file gambar.', 'warning');
            return;
        }
        if (file.size > MAX_EVIDENCE_SIZE) {
            input.value = '';
            showNotice('Ukuran bukti transfer maksimal 350 KB agar muat disimpan di browser.', 'warning');
            return;
        }
        const reader = new FileReader();
        reader.addEventListener('load', function () {
            updateData(function (data) {
                const withdrawal = data.withdrawals.find(item => item.id === id);
                if (!withdrawal || withdrawal.status !== 'menunggu') return false;
                withdrawal.evidence = { name: file.name, dataUrl: reader.result };
                return true;
            }, `Bukti transfer ${file.name} tersimpan di browser.`);
        });
        reader.addEventListener('error', function () {
            console.error('Unable to read the withdrawal evidence file.', reader.error);
            showNotice('Bukti transfer gagal dibaca. Silakan pilih ulang file.', 'danger');
        });
        reader.readAsDataURL(file);
    });

    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', function (event) {
            event.preventDefault();
            const nextProfile = {
                ...state.profile,
                name: document.getElementById('profile-name').value.trim(),
                email: document.getElementById('profile-email').value.trim(),
                phone: document.getElementById('profile-phone').value.trim(),
                address: document.getElementById('profile-address').value.trim()
            };
            if (!nextProfile.name || !nextProfile.email || !nextProfile.phone || !nextProfile.address) {
                showNotice('Lengkapi semua informasi profil terlebih dahulu.', 'warning');
                return;
            }

            updateData(function (data) {
                data.profile = nextProfile;
                return true;
            }, 'Profil Admin berhasil disimpan di browser.');
        });
        profileForm.addEventListener('reset', function () {
            window.setTimeout(renderProfile);
        });
    }

    const collectorForm = document.getElementById('admin-collector-form');
    if (collectorForm) {
        collectorForm.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!collectorForm.reportValidity()) return;

            const formData = new FormData(collectorForm);
            const username = String(formData.get('username')).trim().toLowerCase();
            const collector = {
                id: username,
                username: username,
                name: String(formData.get('name')).trim(),
                phone: String(formData.get('phone')).trim(),
                createdAt: new Date().toISOString()
            };
            const created = updateData(function (data) {
                if (collector.username === 'admin') {
                    showNotice('Username "admin" sudah dipakai untuk akun Admin. Pilih username lain.', 'warning');
                    return false;
                }
                if (data.collectors.some(item => item.username === collector.username)) {
                    showNotice('Username pengepul sudah digunakan. Pilih username lain.', 'warning');
                    return false;
                }
                data.collectors.push(collector);
                return true;
            }, `Pengepul ${collector.name} berhasil ditambahkan.`);
            if (created) collectorForm.reset();
        });
    }

    const priceForm = document.getElementById('admin-price-form');
    if (priceForm) {
        priceForm.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!priceForm.reportValidity()) return;

            const formData = new FormData(priceForm);
            const category = String(formData.get('category')).trim();
            const pricePerKg = Number(formData.get('pricePerKg'));
            if (!category || !Number.isSafeInteger(pricePerKg) || pricePerKg < 1) {
                showNotice('Isi kategori dan harga per kg berupa bilangan bulat lebih besar dari Rp 0.', 'warning');
                return;
            }
            if (state.prices.some(price => price.category.trim().toLocaleLowerCase() === category.toLocaleLowerCase())) {
                showNotice('Kategori harga tersebut sudah tersedia.', 'warning');
                return;
            }

            const timestamp = Date.now();
            let id = `price-${timestamp}`;
            let suffix = 1;
            while (state.prices.some(price => price.id === id)) {
                id = `price-${timestamp}-${suffix}`;
                suffix += 1;
            }
            const created = updateData(function (data) {
                data.prices.push({
                    id: id,
                    category: category,
                    pricePerKg: pricePerKg,
                    createdAt: new Date().toISOString()
                });
                return true;
            }, `Harga ${category} ditambahkan: ${formatMoney(pricePerKg)} per kg.`);
            if (created) priceForm.reset();
        });
    }

    renderAll();
});

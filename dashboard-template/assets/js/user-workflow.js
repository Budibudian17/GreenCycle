document.addEventListener('DOMContentLoaded', function () {
    const activeRole = localStorage.getItem('bank_sampah_role');
    if (activeRole !== 'user') {
        window.location.replace(activeRole === 'admin' ? 'index.html' : activeRole === 'collector' ? 'collector.html' : '../login.html');
        return;
    }

    const store = window.GreenTrashStore;
    const userId = localStorage.getItem('bank_sampah_user_id') || 'user';
    const displayName = localStorage.getItem('bank_sampah_display_name') || userId;
    const notice = document.getElementById('user-notice');
    const depositForm = document.getElementById('user-deposit-form');
    const withdrawalForm = document.getElementById('user-withdrawal-form');
    const photoInput = document.getElementById('deposit-photo');
    const photoPreview = document.getElementById('deposit-photo-preview');
    const photoPreviewImage = document.getElementById('deposit-photo-preview-image');
    const photoFileName = document.getElementById('deposit-photo-file-name');
    const categorySelect = document.getElementById('deposit-categories');
    const priceHelp = document.getElementById('deposit-price-help');
    let previewUrl = '';

    function showNotice(message, type) {
        if (window.GreenTrashPopup) {
            window.GreenTrashPopup.notify(message, type);
            return;
        }
        notice.className = `alert alert-${type || 'info'}`;
        notice.textContent = message;
        notice.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function escapeHtml(value) {
        return store.escapeHtml(value);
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

    function renderPriceOptions(data) {
        if (!categorySelect) return;
        const selectedCategory = categorySelect.value;
        const prices = data.prices.filter(price =>
            price && typeof price.category === 'string' && Number.isSafeInteger(Number(price.pricePerKg)) && Number(price.pricePerKg) > 0
        );
        categorySelect.replaceChildren(new Option(prices.length ? 'Pilih jenis sampah' : 'Harga belum diatur Admin', ''));
        prices.forEach(price => {
            categorySelect.add(new Option(`${price.category} · ${formatMoney(price.pricePerKg)}/kg`, price.category));
        });
        if (prices.some(price => price.category === selectedCategory)) categorySelect.value = selectedCategory;
        updatePriceHelp(data);
    }

    function updatePriceHelp(data) {
        if (!categorySelect || !priceHelp) return;
        const price = findPrice(data, categorySelect.value);
        priceHelp.textContent = price
            ? `Harga ${formatMoney(price.pricePerKg)} per kg. Saldo dihitung dari berat aktual.`
            : data.prices.length
                ? 'Pilih jenis sampah untuk melihat harga per kg.'
                : 'Admin belum mengatur harga sampah. Pengajuan belum bisa dibuat.';
    }

    function photoThumbnail(photo, id) {
        const photoUrl = store.photoUrl(photo);
        if (!photoUrl) return '<span class="text-muted">-</span>';
        return `<button class="border-0 bg-transparent p-0" type="button" data-user-photo="${escapeHtml(id)}" aria-label="Lihat foto pengajuan ${escapeHtml(id)}" title="Lihat foto"><img src="${escapeHtml(photoUrl)}" alt="Foto sampah pengajuan ${escapeHtml(id)}" width="64" height="48" class="img-thumbnail" style="object-fit: cover;"></button>`;
    }

    function clearPhotoPreview() {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = '';
        photoPreview.classList.add('d-none');
        photoPreview.classList.remove('d-flex');
        photoPreviewImage.removeAttribute('src');
        photoFileName.textContent = '';
    }

    function blobToDataUrl(blob) {
        return new Promise(function (resolve, reject) {
            const reader = new FileReader();
            reader.addEventListener('load', function () {
                if (typeof reader.result !== 'string') {
                    reject(new Error('Hasil kompresi foto tidak dapat dibaca.'));
                    return;
                }
                resolve(reader.result);
            });
            reader.addEventListener('error', function () {
                reject(reader.error || new Error('Foto gagal dibaca.'));
            });
            reader.readAsDataURL(blob);
        });
    }

    async function compressDepositPhoto(file) {
        if (!file) return null;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            throw new Error('Foto harus berformat JPG, PNG, atau WebP.');
        }
        if (file.size > 5 * 1024 * 1024) {
            throw new Error('Ukuran foto maksimal 5 MB.');
        }
        if (typeof createImageBitmap !== 'function') {
            throw new Error('Browser ini belum mendukung kompresi foto. Coba gunakan browser yang lebih baru.');
        }

        const bitmap = await createImageBitmap(file);
        try {
            let maxDimension = 1200;
            const maxCompressedSize = 180 * 1024;
            const qualities = [0.78, 0.68, 0.58, 0.48];

            for (let resizeAttempt = 0; resizeAttempt < 5; resizeAttempt += 1) {
                const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(bitmap.width * scale));
                canvas.height = Math.max(1, Math.round(bitmap.height * scale));
                const context = canvas.getContext('2d');
                if (!context) throw new Error('Browser tidak dapat memproses foto.');

                context.fillStyle = '#ffffff';
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

                for (const quality of qualities) {
                    const compressedBlob = await new Promise(resolve => {
                        canvas.toBlob(resolve, 'image/jpeg', quality);
                    });
                    if (!compressedBlob) throw new Error('Foto gagal dikompres.');
                    if (compressedBlob.size <= maxCompressedSize) {
                        return {
                            name: file.name,
                            type: compressedBlob.type,
                            size: compressedBlob.size,
                            dataUrl: await blobToDataUrl(compressedBlob)
                        };
                    }
                }
                maxDimension = Math.round(maxDimension * 0.75);
            }
        } finally {
            bitmap.close();
        }

        throw new Error('Foto masih terlalu besar setelah dikompres. Coba pilih foto lain.');
    }

    function statusLabel(status) {
        const labels = {
            menunggu_konfirmasi: 'Menunggu verifikasi Admin',
            perlu_penugasan: 'Disetujui · menunggu pengepul',
            dijadwalkan: 'Dijadwalkan',
            diangkut: 'Diterima di gudang',
            selesai: 'Selesai',
            ditolak: 'Ditolak',
            dibatalkan: 'Dibatalkan',
            menunggu: 'Menunggu pembayaran',
            berhasil: 'Berhasil'
        };
        return labels[status] || status;
    }

    function emptyRow(table, message) {
        return `<tr><td colspan="${table.querySelectorAll('thead th').length}" class="text-center text-muted py-4">${escapeHtml(message)}</td></tr>`;
    }

    function isOwner(record) {
        return record.ownerId ? record.ownerId === userId : record.customer === userId;
    }

    function render(data) {
        renderPriceOptions(data);
        document.querySelectorAll('[data-current-user]').forEach(element => {
            element.textContent = displayName;
        });
        const balance = document.getElementById('user-balance');
        if (balance) balance.textContent = formatMoney(data.balances[userId]);
        const depositsTable = document.getElementById('user-deposits-table');
        const deposits = data.deposits.filter(isOwner);
        const withdrawals = data.withdrawals.filter(isOwner);
        const activeStatuses = ['menunggu_konfirmasi', 'perlu_penugasan', 'dijadwalkan', 'diangkut'];
        const metrics = {
            deposits: deposits.length,
            active: deposits.filter(deposit => activeStatuses.includes(deposit.status)).length,
            completed: deposits.filter(deposit => deposit.status === 'selesai').length,
            earned: deposits.filter(deposit => deposit.status === 'selesai').reduce((total, deposit) => total + Number(deposit.amount || 0), 0),
            pendingWithdrawals: withdrawals.filter(withdrawal => withdrawal.status === 'menunggu').length
        };
        document.querySelectorAll('[data-user-metric]').forEach(element => {
            const metric = element.getAttribute('data-user-metric');
            element.textContent = metric === 'earned' ? formatMoney(metrics[metric]) : String(metrics[metric] || 0);
        });

        if (depositsTable) {
            const sortedDeposits = deposits.slice().sort((left, right) =>
                String(right.createdAt || '').localeCompare(String(left.createdAt || ''))
            );
            const visibleDeposits = depositsTable.dataset.recent === 'true'
                ? sortedDeposits.slice(0, 5)
                : sortedDeposits;
            depositsTable.querySelector('tbody').innerHTML = visibleDeposits.length
                ? visibleDeposits.map(deposit => {
                const weight = deposit.actualWeight > 0
                    ? `${escapeHtml(deposit.estimatedWeight)} / ${escapeHtml(deposit.actualWeight)} kg`
                    : `${escapeHtml(deposit.estimatedWeight)} kg`;
                const pin = deposit.status === 'dijadwalkan' && deposit.pickupPin
                    ? `<span class="d-block mt-1">PIN: <strong>${escapeHtml(deposit.pickupPin)}</strong></span>`
                    : deposit.rejectionReason ? `<span class="d-block mt-1 text-danger">${escapeHtml(deposit.rejectionReason)}</span>` : '';
                const price = deposit.unitPrice ? `<span class="d-block text-muted">${formatMoney(deposit.unitPrice)} / kg</span>` : '';
                return `<tr>
                    <td><strong>${escapeHtml(deposit.id)}</strong></td>
                    <td>${escapeHtml(deposit.categories)}</td>
                    <td>${photoThumbnail(deposit.photo, deposit.id)}</td>
                    <td>${weight}${price}${deposit.amount ? `<span class="d-block">${formatMoney(deposit.amount)} total</span>` : ''}</td>
                    <td>${escapeHtml(deposit.schedule)}</td>
                    <td>${escapeHtml(deposit.collectorName || deposit.collector || 'Belum ditugaskan')}</td>
                    <td><span class="badge bg-secondary">${escapeHtml(statusLabel(deposit.status))}</span>${pin}</td>
                </tr>`;
            }).join('')
            : emptyRow(depositsTable, 'Kamu belum mengajukan setoran.');
        }

        const withdrawalsTable = document.getElementById('user-withdrawals-table');
        if (withdrawalsTable) {
            withdrawalsTable.querySelector('tbody').innerHTML = withdrawals.length
                ? withdrawals.map(withdrawal => `<tr>
                    <td><strong>${escapeHtml(withdrawal.id)}</strong></td>
                    <td>${formatMoney(withdrawal.amount)}</td>
                    <td>${escapeHtml(withdrawal.method)}</td>
                    <td>${escapeHtml(withdrawal.destination)}</td>
                    <td><span class="badge bg-secondary">${escapeHtml(statusLabel(withdrawal.status))}</span></td>
                </tr>`).join('')
                : emptyRow(withdrawalsTable, 'Belum ada permintaan penarikan.');
        }

        const walletLedger = document.getElementById('user-wallet-ledger');
        if (walletLedger) {
            const transactions = deposits
                .filter(deposit => deposit.status === 'selesai' && Number(deposit.amount) > 0)
                .map(deposit => ({
                    id: deposit.id,
                    date: deposit.completedAt || deposit.createdAt,
                    label: `Setoran ${deposit.categories}`,
                    amount: Number(deposit.amount),
                    status: 'Saldo masuk'
                }))
                .concat(withdrawals
                    .filter(withdrawal => withdrawal.status === 'berhasil')
                    .map(withdrawal => ({
                        id: withdrawal.id,
                        date: withdrawal.completedAt || withdrawal.createdAt,
                        label: `Penarikan · ${withdrawal.method}`,
                        amount: -Number(withdrawal.amount),
                        status: 'Berhasil'
                    })))
                .sort((left, right) => String(right.date || '').localeCompare(String(left.date || '')));
            walletLedger.querySelector('tbody').innerHTML = transactions.length
                ? transactions.map(transaction => {
                    const date = new Date(transaction.date);
                    const formattedDate = Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('id-ID');
                    const amountClass = transaction.amount > 0 ? 'text-success' : 'text-danger';
                    const sign = transaction.amount > 0 ? '+' : '-';
                    return `<tr>
                        <td>${escapeHtml(formattedDate)}</td>
                        <td><strong>${escapeHtml(transaction.label)}</strong><span class="d-block text-muted">${escapeHtml(transaction.id)} · ${escapeHtml(transaction.status)}</span></td>
                        <td class="${amountClass} fw-semibold">${sign}${formatMoney(Math.abs(transaction.amount))}</td>
                    </tr>`;
                }).join('')
                : emptyRow(walletLedger, 'Belum ada transaksi saldo yang selesai.');
        }
    }

    if (categorySelect) {
        categorySelect.addEventListener('change', function () {
            try {
                updatePriceHelp(store.read());
            } catch (error) {
                console.error('Unable to read current waste prices.', error);
                showNotice('Harga sampah tidak bisa dibaca dari penyimpanan browser.', 'danger');
            }
        });
    }

    function readAndRender() {
        try {
            render(store.read());
        } catch (error) {
            console.error('Unable to read shared GreenTrash data.', error);
            showNotice('Data bersama tidak bisa dibaca. Muat ulang halaman atau periksa localStorage.', 'danger');
        }
    }

    document.addEventListener('click', function (event) {
        const button = event.target.closest('[data-user-photo]');
        if (!button || !window.GreenTrashPopup) return;
        const id = button.getAttribute('data-user-photo');
        try {
            const deposit = store.read().deposits.find(item => item.id === id);
            const photoUrl = deposit ? store.photoUrl(deposit.photo) : '';
            if (photoUrl) {
                window.GreenTrashPopup.showImage(`Foto Pengajuan ${id}`, photoUrl, `Foto sampah pengajuan ${id}`);
            } else {
                showNotice('Foto pengajuan tidak tersedia atau formatnya tidak valid.', 'warning');
            }
        } catch (error) {
            console.error('Unable to load deposit photo from localStorage.', error);
            showNotice('Foto pengajuan tidak bisa dibaca dari penyimpanan browser.', 'danger');
        }
    });

    function saveAndRender(data, message) {
        try {
            store.save(data);
            render(data);
            showNotice(message, 'success');
            return true;
        } catch (error) {
            console.error('Unable to save shared GreenTrash data.', error);
            showNotice('Data gagal disimpan ke localStorage browser ini.', 'danger');
            return false;
        }
    }

    if (photoInput) photoInput.addEventListener('change', function () {
        const file = photoInput.files && photoInput.files[0];
        if (!file) {
            clearPhotoPreview();
            return;
        }
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
            photoInput.value = '';
            clearPhotoPreview();
            showNotice('Pilih satu foto JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.', 'warning');
            return;
        }

        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(file);
        photoPreviewImage.src = previewUrl;
        photoFileName.textContent = `${file.name} · ${(file.size / 1024).toFixed(0)} KB sebelum kompresi`;
        photoPreview.classList.remove('d-none');
        photoPreview.classList.add('d-flex');
    });

    const removePhotoButton = document.getElementById('remove-deposit-photo');
    if (removePhotoButton) removePhotoButton.addEventListener('click', function () {
        photoInput.value = '';
        clearPhotoPreview();
    });
    if (depositForm) depositForm.addEventListener('reset', clearPhotoPreview);

    if (depositForm) depositForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (!categorySelect.value) {
            showNotice('Pilih jenis sampah yang tersedia terlebih dahulu.', 'warning');
            window.GreenTrashSelect.focus(categorySelect);
            return;
        }
        if (!depositForm.reportValidity()) return;

        const formData = new FormData(depositForm);
        const scheduleValue = String(formData.get('schedule') || '').trim();
        const scheduleDate = new Date(scheduleValue);
        if (!scheduleValue || Number.isNaN(scheduleDate.getTime())) {
            showNotice('Pilih tanggal dan waktu penjemputan yang valid.', 'warning');
            const scheduleInput = document.getElementById('pickup-schedule-display') || document.getElementById('deposit-schedule');
            scheduleInput.focus();
            return;
        }
        const submitButton = depositForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        let photo = null;
        try {
            photo = await compressDepositPhoto(photoInput.files && photoInput.files[0]);
        } catch (error) {
            console.error('Unable to compress deposit photo.', error);
            showNotice(error.message || 'Foto gagal diproses.', 'warning');
            submitButton.disabled = false;
            return;
        }

        let data;
        try {
            data = store.read();
        } catch (error) {
            console.error('Unable to read data before saving deposit.', error);
            showNotice('Pengajuan tidak dapat disimpan karena data localStorage gagal dibaca.', 'danger');
            submitButton.disabled = false;
            return;
        }
        const category = String(formData.get('categories') || '').trim();
        if (!findPrice(data, category)) {
            showNotice('Harga untuk jenis sampah ini belum tersedia. Hubungi Admin untuk mengatur harga.', 'warning');
            submitButton.disabled = false;
            return;
        }
        const deposit = {
            id: store.nextDepositId(data),
            ownerId: userId,
            customer: userId,
            customerName: displayName,
            categories: category,
            estimatedWeight: Number(formData.get('estimatedWeight')),
            actualWeight: 0,
            unitPrice: 0,
            amount: 0,
            address: String(formData.get('address')).trim(),
            schedule: scheduleDate.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
            present: formData.get('present') === 'on',
            collector: '',
            status: 'menunggu_konfirmasi',
            rejectionReason: '',
            pickupPin: String(Math.floor(100000 + Math.random() * 900000)),
            photo: photo,
            createdAt: new Date().toISOString()
        };

        data.deposits.push(deposit);
        if (typeof data.balances[userId] !== 'number') data.balances[userId] = 0;
        if (saveAndRender(data, `Pengajuan ${deposit.id} tersimpan. Tunggu verifikasi Admin.`)) depositForm.reset();
        submitButton.disabled = false;
    });

    if (withdrawalForm) withdrawalForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const methodSelect = document.getElementById('withdrawal-method');
        if (!methodSelect.value) {
            showNotice('Pilih metode penarikan terlebih dahulu.', 'warning');
            window.GreenTrashSelect.focus(methodSelect);
            return;
        }
        if (!withdrawalForm.reportValidity()) return;

        const formData = new FormData(withdrawalForm);
        const amount = Number(formData.get('amount'));
        const data = store.read();
        if (amount > Number(data.balances[userId] || 0)) {
            showNotice('Nominal penarikan melebihi saldo yang tersedia.', 'warning');
            return;
        }

        const dateCode = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const prefix = `WD-${dateCode}-`;
        let sequence = 1;
        while (data.withdrawals.some(item => item.id === `${prefix}${String(sequence).padStart(3, '0')}`)) sequence += 1;
        const withdrawal = {
            id: `${prefix}${String(sequence).padStart(3, '0')}`,
            ownerId: userId,
            customer: userId,
            customerName: displayName,
            amount: amount,
            method: String(formData.get('method')),
            destination: String(formData.get('destination')).trim(),
            status: 'menunggu',
            evidence: null,
            createdAt: new Date().toISOString()
        };
        data.withdrawals.push(withdrawal);
        if (saveAndRender(data, `Permintaan penarikan ${withdrawal.id} tersimpan untuk diproses Admin.`)) withdrawalForm.reset();
    });

    store.subscribe(render);
    readAndRender();
});

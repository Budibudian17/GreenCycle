document.addEventListener('DOMContentLoaded', function () {
    const activeRole = localStorage.getItem('bank_sampah_role');
    if (activeRole !== 'collector') {
        window.location.replace(activeRole === 'admin' ? 'index.html' : activeRole === 'user' ? 'user.html' : '../login.html');
        return;
    }

    const store = window.GreenTrashStore;
    const collectorId = localStorage.getItem('bank_sampah_user_id') || 'pengepul';
    const displayName = localStorage.getItem('bank_sampah_display_name') || collectorId;
    const table = document.getElementById('collector-tasks-table');
    const notice = document.getElementById('collector-notice');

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

    function render(data) {
        document.querySelectorAll('[data-current-user]').forEach(element => {
            element.textContent = displayName;
        });
        const tasks = data.deposits.filter(deposit =>
            deposit.status === 'dijadwalkan' &&
            String(deposit.collector || '').trim().toLowerCase() === collectorId.trim().toLowerCase()
        );
        document.getElementById('collector-task-count').textContent = tasks.length;
        table.querySelector('tbody').innerHTML = tasks.length
            ? tasks.map(deposit => {
                const price = findPrice(data, deposit.categories);
                const pricePerKg = price ? Number(price.pricePerKg) : 0;
                return `<tr>
                <td><strong>${escapeHtml(deposit.id)}</strong><br>${escapeHtml(deposit.customerName || deposit.customer)}</td>
                <td>${escapeHtml(deposit.categories)}<br><span class="text-muted">${escapeHtml(deposit.estimatedWeight)} kg estimasi</span></td>
                <td>${escapeHtml(deposit.address)}<br><span class="text-muted">${escapeHtml(deposit.schedule)}</span></td>
                <td><input class="form-control-custom form-control-custom-sm" type="number" min="0.01" step="0.01" name="actualWeight" aria-label="Berat aktual ${escapeHtml(deposit.id)}" data-actual-weight="${escapeHtml(deposit.id)}" data-price-per-kg="${pricePerKg}" form="collector-${escapeHtml(deposit.id)}" required></td>
                <td>${pricePerKg ? `${formatMoney(pricePerKg)} / kg` : '<span class="text-danger">Harga belum diatur</span>'}</td>
                <td><strong data-calculated-amount="${escapeHtml(deposit.id)}">${formatMoney(0)}</strong></td>
                <td><input class="form-control-custom form-control-custom-sm" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" name="pickupPin" aria-label="PIN nasabah ${escapeHtml(deposit.id)}" form="collector-${escapeHtml(deposit.id)}" required></td>
                <td><form id="collector-${escapeHtml(deposit.id)}" data-collector-form="${escapeHtml(deposit.id)}"><button class="btn-custom btn-custom-primary btn-custom-sm" type="submit" aria-label="Konfirmasi penjemputan ${escapeHtml(deposit.id)}" title="Konfirmasi penjemputan"${pricePerKg ? '' : ' disabled'}><i class="bi bi-check-circle" aria-hidden="true"></i></button></form></td>
            </tr>`;
            }).join('')
            : `<tr><td colspan="8" class="text-center text-muted py-4">Belum ada tugas terjadwal untuk akun pengepul ini.</td></tr>`;
    }

    function readAndRender() {
        try {
            render(store.read());
        } catch (error) {
            console.error('Unable to read shared GreenTrash data.', error);
            showNotice('Data tugas tidak bisa dibaca. Muat ulang halaman atau periksa localStorage.', 'danger');
        }
    }

    table.addEventListener('submit', function (event) {
        const form = event.target.closest('[data-collector-form]');
        if (!form) return;
        event.preventDefault();
        if (!form.reportValidity()) return;

        const id = form.getAttribute('data-collector-form');
        const formData = new FormData(form);
        const data = store.read();
        const deposit = data.deposits.find(item => item.id === id);
        if (!deposit || deposit.status !== 'dijadwalkan' ||
            String(deposit.collector || '').trim().toLowerCase() !== collectorId.trim().toLowerCase()) {
            showNotice('Tugas ini sudah tidak aktif atau bukan tugas akunmu.', 'warning');
            readAndRender();
            return;
        }
        if (String(formData.get('pickupPin')).trim() !== String(deposit.pickupPin || '')) {
            showNotice('PIN dari nasabah tidak cocok. Minta nasabah menyebutkan PIN yang tampil di dashboard-nya.', 'warning');
            return;
        }

        const actualWeight = Number(formData.get('actualWeight'));
        const price = deposit ? findPrice(data, deposit.categories) : null;
        const pricePerKg = price ? Number(price.pricePerKg) : 0;
        const amount = Math.round(actualWeight * pricePerKg);
        if (!Number.isFinite(actualWeight) || actualWeight <= 0 || !Number.isSafeInteger(pricePerKg) || pricePerKg < 1) {
            showNotice('Berat aktual atau harga per kg tidak valid. Minta Admin memeriksa harga kategori ini.', 'warning');
            return;
        }
        if (!Number.isSafeInteger(amount) || amount < 1) {
            showNotice('Hasil perhitungan nominal tidak valid. Periksa kembali berat aktual dan harga per kg.', 'warning');
            return;
        }

        deposit.actualWeight = actualWeight;
        deposit.unitPrice = pricePerKg;
        deposit.amount = amount;
        deposit.status = 'diangkut';
        deposit.pickedUpAt = new Date().toISOString();
        try {
            store.save(data);
            render(data);
            showNotice(`Penjemputan ${id} dikonfirmasi. ${actualWeight} kg × ${formatMoney(pricePerKg)} = ${formatMoney(amount)}. Menunggu verifikasi gudang dari Admin.`, 'success');
        } catch (error) {
            console.error('Unable to save collector update.', error);
            showNotice('Perubahan tugas gagal disimpan ke localStorage.', 'danger');
        }
    });

    table.addEventListener('input', function (event) {
        const input = event.target.closest('[data-actual-weight]');
        if (!input) return;
        const weight = Number(input.value);
        const price = Number(input.getAttribute('data-price-per-kg'));
        const output = document.querySelector(`[data-calculated-amount="${CSS.escape(input.getAttribute('data-actual-weight'))}"]`);
        if (!output) return;
        output.textContent = Number.isFinite(weight) && weight > 0 && price > 0
            ? formatMoney(Math.round(weight * price))
            : formatMoney(0);
    });

    store.subscribe(render);
    readAndRender();
});

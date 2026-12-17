document.addEventListener('DOMContentLoaded', function () {
    const role = document.body.getAttribute('data-profile-role');
    const activeRole = localStorage.getItem('bank_sampah_role');
    const userId = localStorage.getItem('bank_sampah_user_id');
    const displayName = localStorage.getItem('bank_sampah_display_name') || userId || '';
    const store = window.GreenTrashStore;
    const form = document.getElementById('role-profile-form');
    const notice = document.getElementById('role-profile-notice');

    if (activeRole !== role || !userId) {
        window.location.replace(activeRole === 'admin' ? 'index.html' : activeRole === 'collector' ? 'collector.html' : activeRole === 'user' ? 'user.html' : '../login.html');
        return;
    }

    function showNotice(message, type) {
        if (window.GreenTrashPopup) {
            window.GreenTrashPopup.notify(message, type);
            return;
        }
        notice.className = `alert alert-${type || 'info'}`;
        notice.textContent = message;
        notice.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function getProfile(data) {
        if (role === 'user') {
            const profiles = data.userProfiles || {};
            if (Object.prototype.hasOwnProperty.call(profiles, userId) && profiles[userId]) {
                return profiles[userId];
            }
            return { name: displayName, email: '', phone: '', address: '' };
        }

        const collector = data.collectors.find(item =>
            item && String(item.username).toLowerCase() === userId.toLowerCase()
        );
        if (!collector) return null;
        return {
            name: collector.name || displayName,
            email: collector.email || '',
            phone: collector.phone || '',
            address: collector.address || ''
        };
    }

    function render(profile) {
        if (!profile) {
            form.querySelectorAll('input:not([readonly]), textarea, button[type="submit"]').forEach(field => {
                field.disabled = true;
            });
            showNotice('Akun pengepul ini tidak ditemukan di data Admin. Hubungi Admin untuk memeriksa akun.', 'danger');
            return;
        }

        form.elements.name.value = profile.name || '';
        form.elements.email.value = profile.email || '';
        form.elements.phone.value = profile.phone || '';
        form.elements.address.value = profile.address || '';
        document.querySelectorAll('[data-current-user]').forEach(element => {
            element.textContent = profile.name || userId;
        });
        document.getElementById('profile-summary-title').textContent = profile.name || userId;
        document.querySelector('[data-profile-email]').textContent = profile.email || 'Belum diisi';
        document.querySelector('[data-profile-phone]').textContent = profile.phone || 'Belum diisi';
        document.querySelector('[data-profile-address]').textContent = profile.address || 'Belum diisi';
    }

    function readAndRender() {
        try {
            render(getProfile(store.read()));
        } catch (error) {
            console.error('Unable to read role profile from localStorage.', error);
            showNotice('Profil tidak bisa dibaca dari localStorage. Muat ulang halaman atau periksa penyimpanan browser.', 'danger');
        }
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const profile = {
            name: form.elements.name.value.trim(),
            email: form.elements.email.value.trim(),
            phone: form.elements.phone.value.trim(),
            address: form.elements.address.value.trim()
        };
        if (!profile.name) {
            showNotice('Nama lengkap wajib diisi.', 'warning');
            form.elements.name.focus();
            return;
        }

        try {
            const data = store.read();
            if (role === 'user') {
                data.userProfiles = {
                    ...data.userProfiles,
                    [userId]: profile
                };
                data.deposits.forEach(deposit => {
                    if ((deposit.ownerId || deposit.customer) === userId) deposit.customerName = profile.name;
                });
                data.withdrawals.forEach(withdrawal => {
                    if ((withdrawal.ownerId || withdrawal.customer) === userId) withdrawal.customerName = profile.name;
                });
            } else {
                const collector = data.collectors.find(item =>
                    item && String(item.username).toLowerCase() === userId.toLowerCase()
                );
                if (!collector) {
                    showNotice('Akun pengepul tidak ditemukan. Perubahan profil tidak disimpan.', 'danger');
                    return;
                }
                Object.assign(collector, profile);
                data.deposits.forEach(deposit => {
                    if (String(deposit.collector || '').toLowerCase() === userId.toLowerCase()) {
                        deposit.collectorName = profile.name;
                    }
                });
            }

            store.save(data);
            localStorage.setItem('bank_sampah_display_name', profile.name);
            render(profile);
            showNotice('Profil berhasil disimpan di localStorage browser ini.', 'success');
        } catch (error) {
            console.error('Unable to save role profile to localStorage.', error);
            showNotice('Profil gagal disimpan. Periksa ruang penyimpanan localStorage browser.', 'danger');
        }
    });

    store.subscribe(function (data) {
        render(getProfile(data));
    });
    readAndRender();
});

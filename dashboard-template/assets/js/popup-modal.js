(function (global) {
    const typeConfig = {
        success: { title: 'Berhasil', icon: 'bi-check-circle-fill' },
        warning: { title: 'Perlu diperhatikan', icon: 'bi-exclamation-triangle-fill' },
        danger: { title: 'Terjadi kesalahan', icon: 'bi-x-circle-fill' },
        info: { title: 'Informasi', icon: 'bi-info-circle-fill' }
    };

    function getModal() {
        let modal = document.getElementById('greentrash-popup-modal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'greentrash-popup-modal';
        modal.className = 'modal fade';
        modal.tabIndex = -1;
        modal.setAttribute('aria-hidden', 'true');
        modal.setAttribute('aria-labelledby', 'greentrash-popup-title');
        modal.innerHTML = `
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content gt-popup-modal">
                    <div class="modal-header">
                        <div class="gt-popup-heading">
                            <span class="gt-popup-icon" aria-hidden="true"></span>
                            <h2 class="modal-title fs-5" id="greentrash-popup-title"></h2>
                        </div>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
                    </div>
                    <div class="modal-body gt-popup-body"></div>
                    <div class="modal-footer">
                        <button type="button" class="btn-custom btn-custom-primary" data-bs-dismiss="modal">Tutup</button>
                    </div>
                </div>
            </div>`;
        document.body.appendChild(modal);
        modal.addEventListener('hidden.bs.modal', function () {
            modal.querySelector('.gt-popup-body').replaceChildren();
        });
        return modal;
    }

    function open(title, type, content, layout) {
        const modal = getModal();
        const tone = Object.prototype.hasOwnProperty.call(typeConfig, type) ? type : 'info';
        const config = typeConfig[tone];
        const dialog = modal.querySelector('.modal-dialog');
        const icon = modal.querySelector('.gt-popup-icon');
        const body = modal.querySelector('.gt-popup-body');
        dialog.classList.toggle('gt-popup-dialog-details', layout === 'details');
        dialog.classList.toggle('gt-popup-dialog-image', layout === 'image');
        modal.querySelector('.modal-title').textContent = title || config.title;
        icon.className = `gt-popup-icon gt-popup-${tone}`;
        icon.innerHTML = `<i class="bi ${config.icon}"></i>`;
        body.replaceChildren(content);
        global.bootstrap.Modal.getOrCreateInstance(modal).show();
    }

    function notify(message, type) {
        const tone = Object.prototype.hasOwnProperty.call(typeConfig, type) ? type : 'info';
        const config = typeConfig[tone];
        const content = document.createElement('p');
        content.className = 'mb-0 gt-popup-message';
        content.textContent = String(message == null ? '' : message);
        open(config.title, tone, content);
    }

    function showDetails(title, fields) {
        const list = document.createElement('dl');
        list.className = 'gt-popup-details mb-0';
        fields.forEach(function (field) {
            const row = document.createElement('div');
            row.className = 'gt-popup-detail-row';
            const label = document.createElement('dt');
            label.textContent = field[0];
            const value = document.createElement('dd');
            value.textContent = String(field[1] == null || field[1] === '' ? '-' : field[1]);
            row.append(label, value);
            list.appendChild(row);
        });
        open(title, 'info', list, 'details');
    }

    function showImage(title, source, alt) {
        const image = document.createElement('img');
        image.className = 'gt-popup-image';
        image.src = source;
        image.alt = alt || title || 'Pratinjau gambar';
        open(title || 'Pratinjau gambar', 'info', image, 'image');
    }

    global.GreenTrashPopup = {
        notify: notify,
        showDetails: showDetails,
        showImage: showImage
    };
})(window);

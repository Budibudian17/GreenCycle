(function (global) {
    const STORAGE_KEY = 'greentrash_admin_data_v2';

    function createEmptyState() {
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

    function isValidState(state) {
        return state && state.version === 2 && state.profile &&
            Array.isArray(state.deposits) && Array.isArray(state.withdrawals) &&
            state.balances && typeof state.balances === 'object';
    }

    function read() {
        const serialized = localStorage.getItem(STORAGE_KEY);
        if (serialized === null) return createEmptyState();

        const state = JSON.parse(serialized);
        if (!isValidState(state)) {
            throw new Error('Data GreenTrash di localStorage tidak valid.');
        }
        if (!Array.isArray(state.collectors)) state.collectors = [];
        if (!Array.isArray(state.prices)) state.prices = [];
        if (!state.userProfiles || typeof state.userProfiles !== 'object' || Array.isArray(state.userProfiles)) {
            state.userProfiles = {};
        }
        return state;
    }

    function save(state) {
        if (!isValidState(state)) {
            throw new Error('Data GreenTrash tidak memenuhi format penyimpanan.');
        }
        if (!Array.isArray(state.collectors)) state.collectors = [];
        if (!Array.isArray(state.prices)) state.prices = [];
        if (!state.userProfiles || typeof state.userProfiles !== 'object' || Array.isArray(state.userProfiles)) {
            state.userProfiles = {};
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        document.dispatchEvent(new CustomEvent('greentrash:data-updated', { detail: state }));
    }

    function nextDepositId(state) {
        const now = new Date();
        const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
        const prefix = `GT-${day}-`;
        let sequence = 1;
        while (state.deposits.some(deposit => deposit.id === `${prefix}${String(sequence).padStart(3, '0')}`)) {
            sequence += 1;
        }
        return `${prefix}${String(sequence).padStart(3, '0')}`;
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

    function photoUrl(photo) {
        const url = photo && typeof photo.dataUrl === 'string' ? photo.dataUrl : '';
        return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url) ? url : '';
    }

    function subscribe(callback) {
        document.addEventListener('greentrash:data-updated', function (event) {
            callback(event.detail);
        });
        window.addEventListener('storage', function (event) {
            if (event.key === STORAGE_KEY || event.key === null) callback(read());
        });
    }

    global.GreenTrashStore = {
        key: STORAGE_KEY,
        read: read,
        save: save,
        nextDepositId: nextDepositId,
        escapeHtml: escapeHtml,
        photoUrl: photoUrl,
        subscribe: subscribe
    };
})(window);

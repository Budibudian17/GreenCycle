(function () {
    let activeSelect = null;
    let nextSelectId = 1;

    function getOptions(select) {
        return Array.from(select.options).map(function (option) {
            return {
                value: option.value,
                label: option.textContent,
                disabled: option.disabled,
                selected: option.selected
            };
        });
    }

    function refresh(select) {
        if (!select.customSelect) return;
        const options = getOptions(select);
        const menu = select.customSelect.menu;
        const selectedOption = options.find(option => option.selected);

        menu.replaceChildren();
        options.forEach(function (option, index) {
            const item = document.createElement('div');
            item.id = `${select.customSelect.id}-option-${index}`;
            item.className = 'custom-select-option';
            item.setAttribute('role', 'option');
            item.setAttribute('aria-selected', String(option.selected));
            item.setAttribute('aria-disabled', String(option.disabled));
            item.tabIndex = option.disabled ? -1 : 0;
            item.textContent = option.label;
            item.dataset.value = option.value;
            menu.appendChild(item);
        });

        select.customSelect.trigger.textContent = selectedOption ? selectedOption.label : 'Pilih';
        select.customSelect.trigger.disabled = select.disabled;
        select.customSelect.trigger.setAttribute('aria-required', String(select.customSelect.required));
    }

    function placeMenu(select) {
        const triggerRect = select.customSelect.trigger.getBoundingClientRect();
        const menu = select.customSelect.menu;
        const viewportPadding = 8;
        const width = Math.min(triggerRect.width, window.innerWidth - viewportPadding * 2);
        const left = Math.min(Math.max(viewportPadding, triggerRect.left), window.innerWidth - width - viewportPadding);
        const maxHeight = Math.min(menu.scrollHeight, 260);
        const spaceBelow = window.innerHeight - triggerRect.bottom - viewportPadding;
        const spaceAbove = triggerRect.top - viewportPadding;
        const openAbove = spaceBelow < maxHeight && spaceAbove > spaceBelow;
        const top = openAbove
            ? Math.max(viewportPadding, triggerRect.top - maxHeight - 4)
            : Math.min(window.innerHeight - maxHeight - viewportPadding, triggerRect.bottom + 4);

        menu.style.left = `${left}px`;
        menu.style.top = `${top}px`;
        menu.style.width = `${width}px`;
        menu.style.maxHeight = `${maxHeight}px`;
    }

    function focusOption(select, direction) {
        const options = Array.from(select.customSelect.menu.querySelectorAll('[role="option"]:not([aria-disabled="true"])'));
        if (!options.length) return;
        const selectedIndex = options.findIndex(option => option.getAttribute('aria-selected') === 'true');
        const index = direction > 0
            ? Math.min(selectedIndex < 0 ? 0 : selectedIndex + 1, options.length - 1)
            : direction < 0
                ? Math.max(selectedIndex < 0 ? options.length - 1 : selectedIndex - 1, 0)
                : Math.max(selectedIndex, 0);
        options[index].focus();
    }

    function close(select, restoreFocus) {
        if (!select || !select.customSelect) return;
        select.customSelect.menu.classList.remove('is-open');
        select.customSelect.trigger.setAttribute('aria-expanded', 'false');
        activeSelect = null;
        if (restoreFocus) select.customSelect.trigger.focus();
    }

    function open(select, direction) {
        if (select.disabled) return;
        if (activeSelect && activeSelect !== select) close(activeSelect, false);
        refresh(select);
        activeSelect = select;
        select.customSelect.menu.classList.add('is-open');
        select.customSelect.trigger.setAttribute('aria-expanded', 'true');
        placeMenu(select);
        if (direction !== undefined) focusOption(select, direction);
    }

    function choose(select, item) {
        if (item.getAttribute('aria-disabled') === 'true') return;
        select.value = item.dataset.value;
        refresh(select);
        close(select, true);
        select.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function initialize(select) {
        if (select.customSelect) return;

        const selectId = select.id || `custom-select-${nextSelectId++}`;
        const wrapper = document.createElement('div');
        wrapper.className = 'custom-select-field';
        select.parentNode.insertBefore(wrapper, select);
        wrapper.appendChild(select);

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.id = `${selectId}-trigger`;
        trigger.className = 'custom-select-trigger';
        trigger.setAttribute('role', 'combobox');
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-controls', `${selectId}-listbox`);
        trigger.setAttribute('aria-label', select.getAttribute('aria-label') || select.labels?.[0]?.textContent.trim() || 'Pilih opsi');
        wrapper.appendChild(trigger);

        const menu = document.createElement('div');
        menu.id = `${selectId}-listbox`;
        menu.className = 'custom-select-menu';
        menu.setAttribute('role', 'listbox');
        menu.setAttribute('aria-label', trigger.getAttribute('aria-label'));
        document.body.appendChild(menu);

        const required = select.required;
        select.required = false;
        select.tabIndex = -1;
        select.setAttribute('aria-hidden', 'true');
        select.classList.add('custom-select-native');
        select.customSelect = { id: selectId, wrapper: wrapper, trigger: trigger, menu: menu, required: required };

        if (select.id) {
            document.querySelectorAll(`label[for="${CSS.escape(select.id)}"]`).forEach(function (label) {
                label.htmlFor = trigger.id;
            });
        }

        trigger.addEventListener('click', function () {
            if (activeSelect === select) close(select, false);
            else open(select);
        });
        trigger.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                open(select, event.key === 'ArrowDown' ? 1 : -1);
            } else if (event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
                event.preventDefault();
                close(select, false);
            } else if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                if (trigger.getAttribute('aria-expanded') === 'true') close(select, false);
                else open(select, 0);
            }
        });
        menu.addEventListener('click', function (event) {
            const item = event.target.closest('[role="option"]');
            if (item) choose(select, item);
        });
        menu.addEventListener('keydown', function (event) {
            const items = Array.from(menu.querySelectorAll('[role="option"]:not([aria-disabled="true"])'));
            const currentIndex = items.indexOf(document.activeElement);
            if (event.key === 'Escape') {
                event.preventDefault();
                close(select, true);
            } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                const direction = event.key === 'ArrowDown' ? 1 : -1;
                const nextIndex = Math.max(0, Math.min(items.length - 1, currentIndex + direction));
                if (items[nextIndex]) items[nextIndex].focus();
            } else if (event.key === 'Home' && items.length) {
                event.preventDefault();
                items[0].focus();
            } else if (event.key === 'End' && items.length) {
                event.preventDefault();
                items[items.length - 1].focus();
            } else if ((event.key === 'Enter' || event.key === ' ') && items[currentIndex]) {
                event.preventDefault();
                choose(select, items[currentIndex]);
            }
        });

        refresh(select);
    }

    function initializeAll(root) {
        if (root.matches && root.matches('select.form-select-custom')) initialize(root);
        root.querySelectorAll('select.form-select-custom').forEach(initialize);
    }

    document.addEventListener('click', function (event) {
        if (activeSelect &&
            !activeSelect.customSelect.wrapper.contains(event.target) &&
            !activeSelect.customSelect.menu.contains(event.target)) {
            close(activeSelect, false);
        }
    });

    document.addEventListener('reset', function (event) {
        window.setTimeout(function () {
            event.target.querySelectorAll('select.form-select-custom').forEach(refresh);
        });
    }, true);

    window.addEventListener('resize', function () {
        if (activeSelect) placeMenu(activeSelect);
    });
    window.addEventListener('scroll', function () {
        if (activeSelect) placeMenu(activeSelect);
    }, true);

    const observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
            if (mutation.target.matches && mutation.target.matches('select.form-select-custom')) {
                refresh(mutation.target);
            }
            mutation.addedNodes.forEach(function (node) {
                if (node.nodeType === Node.ELEMENT_NODE) initializeAll(node);
            });
        });
        if (activeSelect && !document.body.contains(activeSelect)) close(activeSelect, false);
    });

    initializeAll(document);
    observer.observe(document.body, { childList: true, subtree: true });

    window.GreenTrashSelect = {
        refresh: function (select) {
            if (select && select.customSelect) refresh(select);
        },
        focus: function (select) {
            if (select && select.customSelect) select.customSelect.trigger.focus();
        }
    };
})();

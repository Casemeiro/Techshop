(function () {
    'use strict';

    var STORAGE_KEY = 'nextech-theme';
    var MODES = ['light', 'dark', 'system'];
    var LABELS = { light: 'Light', dark: 'Dark', system: 'System' };
    var THEME_COLORS = { light: '#edfae6', dark: '#111315' };

    var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var root = document.documentElement;
    var meta = document.querySelector('meta[name="theme-color"]');
    var button = document.getElementById('themeToggle');

    function readMode() {
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            if (MODES.indexOf(saved) !== -1) return saved;
        } catch (e) {}
        return 'system';
    }

    function saveMode(value) {
        try {
            localStorage.setItem(STORAGE_KEY, value);
        } catch (e) {}
    }

    function resolveTheme(value) {
        if (value === 'system') return media && media.matches ? 'dark' : 'light';
        return value;
    }

    function nextMode(value) {
        if (value === 'system') {
            // From System, make the first tap visibly change the resolved theme.
            return resolveTheme('system') === 'dark' ? 'light' : 'dark';
        }
        var resolved = resolveTheme('system');
        // System -> opposite resolved -> other explicit -> System (e.g. light OS: System, Dark, Light).
        return value === resolved ? 'system' : resolved;
    }

    var mode = readMode();

    function apply() {
        var theme = resolveTheme(mode);
        var next = nextMode(mode);
        root.setAttribute('data-theme', theme);
        root.setAttribute('data-theme-mode', mode);
        if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
        if (button) {
            var label = 'Theme: ' + LABELS[mode] + '. Switch to ' + LABELS[next];
            button.setAttribute('aria-label', label);
            button.setAttribute('title', label);
        }
    }

    apply();

    if (button) {
        button.addEventListener('click', function () {
            mode = nextMode(mode);
            saveMode(mode);
            apply();
        });
    }

    if (media) {
        var onSchemeChange = function () {
            if (mode === 'system') apply();
        };
        if (media.addEventListener) {
            media.addEventListener('change', onSchemeChange);
        } else if (media.addListener) {
            media.addListener(onSchemeChange);
        }
    }
})();

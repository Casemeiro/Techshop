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
    var transitionOverride = null;

    function suppressTransitions() {
        if (!document.head) return;
        if (transitionOverride && transitionOverride.parentNode) {
            transitionOverride.parentNode.removeChild(transitionOverride);
        }
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        transitionOverride = document.createElement('style');
        transitionOverride.textContent = '*,*::before,*::after{transition:none !important}' +
            (reduce ? '' : '.theme-toggle .theme-icon{transition:opacity 300ms cubic-bezier(0.2,0,0,1),scale 300ms cubic-bezier(0.2,0,0,1),filter 300ms cubic-bezier(0.2,0,0,1) !important}');
        document.head.appendChild(transitionOverride);
    }

    function releaseTransitions() {
        var style = transitionOverride;
        if (!style) return;
        var remove = function () {
            if (style.parentNode) style.parentNode.removeChild(style);
            if (transitionOverride === style) transitionOverride = null;
        };
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(function () {
                requestAnimationFrame(remove);
            });
        } else {
            remove();
        }
    }

    function commit() {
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

    function apply(suppress) {
        if (!suppress) {
            commit();
            return;
        }
        suppressTransitions();
        commit();
        // Flush styles while transitions are off so the new theme commits without smearing colors.
        void document.documentElement.offsetHeight;
        releaseTransitions();
    }

    apply(false);

    if (button) {
        button.addEventListener('click', function () {
            mode = nextMode(mode);
            saveMode(mode);
            apply(true);
        });
    }

    if (media) {
        var onSchemeChange = function () {
            if (mode === 'system') apply(true);
        };
        if (media.addEventListener) {
            media.addEventListener('change', onSchemeChange);
        } else if (media.addListener) {
            media.addListener(onSchemeChange);
        }
    }
})();

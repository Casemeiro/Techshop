/*
 * NEXTECH icon set.
 *
 * Every icon here was drawn from scratch for this site on a 24x24 grid
 * (the larger detail icons below use a 48x48 grid): 1.75px currentColor
 * strokes, round caps and joins, no fill except for one small brand-accent
 * detail. The symbols are injected once as an inline SVG sprite, so the page
 * markup can reuse them with <use href="#icon-name">.
 */
(function (global) {
    'use strict';

    var ACCENT = 'style="fill:var(--logo-accent, #2f7d12)" stroke="none"';
    var SPRITE_ID = 'nextech-icon-sprite';

    function dot(cx, cy, r) {
        return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" ' + ACCENT + '/>';
    }

    function symbol(name, body) {
        return '<symbol id="icon-' + name + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + body + '</symbol>';
    }

    var ICONS = {
        menu: {
            label: 'Menu',
            body:
                '<path d="M4.6 7.1h14.8M4.6 12h9.4M4.6 16.9h14.8"/>' +
                dot(18.2, 12, 1.6)
        },
        sun: {
            label: 'Light theme',
            body:
                '<circle cx="12" cy="12" r="3.4"/>' +
                '<path d="M12 3.5v2.3M19.2 7.9l-2 1.2M19.2 16.1l-2-1.2M12 20.5v-2.3M4.8 16.1l2-1.2M4.8 7.9l2 1.2"/>' +
                dot(12, 12, 1.15)
        },
        moon: {
            label: 'Dark theme',
            body:
                '<path d="M15.4 5.1c-4.2-1.1-9.2 1.7-10.4 6.1-1.2 4.4 1.6 8.2 5.8 9 3 .6 6.1-.6 8-2.9-3.9.1-7.2-2.4-7.8-6.1-.4-2.6 1.2-4.9 4.4-6.1Z"/>' +
                dot(18.6, 6.5, 1.35)
        },
        monitor: {
            label: 'System theme',
            body:
                '<rect x="3" y="4.2" width="18" height="12.2" rx="2.4"/>' +
                '<path d="M8.5 20.2h7M12 16.4v3.8"/>' +
                '<path d="M6.8 11.2h2.4l1.5-2.7 2.2 5 1.4-2.3h2.9"/>' +
                dot(17.4, 7.5, 1.1)
        },
        'arrow-right': {
            label: 'Go forward',
            body:
                '<path d="M6.2 12h12.1"/>' +
                '<path d="m13.5 6.9 5.1 5.1-5.1 5.1"/>' +
                dot(4.1, 12, 1.65)
        },
        'arrow-up': {
            label: 'Back to top',
            body:
                '<path d="M12 17.9V6.2"/>' +
                '<path d="m7.2 11 4.8-4.8 4.8 4.8"/>' +
                dot(12, 20.3, 1.5)
        },
        bookmark: {
            label: 'Saved guide',
            body:
                '<path d="M8.8 4.6h4.8L17 8v12.2l-5-3.1-5 3.1V6.4a1.8 1.8 0 0 1 1.8-1.8Z" fill="var(--bookmark-fill, none)"/>' +
                '<path d="M14.4 5.3 16.4 7.3h-1.4a.6.6 0 0 1-.6-.6V5.3Z" ' + ACCENT + '/>'
        },
        search: {
            label: 'Search',
            body:
                '<circle cx="10.6" cy="10.6" r="5.8"/>' +
                '<path d="m15 15 4.3 4.3"/>' +
                dot(10.2, 10.2, 1.35)
        },
        wrench: {
            label: 'Tools and parts',
            body:
                '<rect x="4.9" y="12.3" width="3.1" height="8.5" rx="1.5" transform="rotate(45 6.45 16.55)"/>' +
                '<path d="M16.56 4.59a4.3 4.3 0 1 0 2.85 2.85l-2.05.39-1.19-1.19.39-2.05Z"/>' +
                dot(15.3, 8.7, 1.25)
        },
        user: {
            label: 'Account',
            body:
                '<circle cx="11.3" cy="7.8" r="3.1"/>' +
                '<path d="M4.9 19.6v-1a4.3 4.3 0 0 1 4.3-4.3h4.6a4.3 4.3 0 0 1 4.3 4.3v1"/>' +
                dot(17.4, 6.6, 1.4)
        },
        clock: {
            label: 'Time',
            body:
                '<circle cx="12" cy="12.6" r="7.1"/>' +
                '<path d="M9.4 3.6h5.2M12 3.6v1.9M17.1 7.2l1.3-1.3"/>' +
                '<path d="M12 9.1v3.7l2.4 1.6"/>' +
                dot(12, 12.6, 1.1)
        },
        guide: {
            label: 'Guide',
            body:
                '<path d="M12 7.4C10.2 6.1 7.9 5.5 5.2 5.5v11.7c2.7 0 5 .6 6.8 1.9 1.8-1.3 4.1-1.9 6.8-1.9V5.5c-2.7 0-5 .6-6.8 1.9Z"/>' +
                '<path d="M12 7.4v11.7"/>' +
                '<path d="M14.1 5.9h2.4v4.3l-1.2-1-1.2 1V5.9Z" ' + ACCENT + '/>'
        },
        warning: {
            label: 'Safety warning',
            body:
                '<path d="M12 4.3 20.1 18.5H3.9L12 4.3Z"/>' +
                '<path d="M12 9.2v4.4"/>' +
                dot(12, 16.3, 1.2)
        },
        close: {
            label: 'Close',
            body:
                '<path d="M6.2 6.2 17.8 17.8M17.8 6.2 6.2 17.8"/>' +
                dot(12, 12, 1.45)
        },
        'all-devices': {
            label: 'All devices',
            body:
                '<rect x="3.5" y="3.5" width="6.8" height="6.8" rx="2"/>' +
                '<rect x="13.7" y="3.5" width="6.8" height="6.8" rx="2"/>' +
                '<rect x="3.5" y="13.7" width="6.8" height="6.8" rx="2"/>' +
                '<rect x="13.7" y="13.7" width="6.8" height="6.8" rx="2"/>' +
                dot(17.1, 17.1, 1.35)
        },
        gamepad: {
            label: 'Gaming consoles',
            body:
                '<path d="M7.1 8.5h9.8a4.4 4.4 0 0 1 4.3 5.3l-.7 3.3a2.4 2.4 0 0 1-4.1 1.2l-1.8-1.8H9.4l-1.8 1.8a2.4 2.4 0 0 1-4.1-1.2l-.7-3.3A4.4 4.4 0 0 1 7.1 8.5Z"/>' +
                '<path d="M6.8 11.4v3.2M5.2 13h3.2"/>' +
                '<circle cx="15.1" cy="11.8" r=".95"/>' +
                dot(17.4, 13.8, 1.35)
        },
        mobile: {
            label: 'Phones and tablets',
            body:
                '<path d="M9.2 3.2h5.6a2.7 2.7 0 0 1 2.7 2.7v12.2a2.7 2.7 0 0 1-2.7 2.7H9.2a2.7 2.7 0 0 1-2.7-2.7V5.9a2.7 2.7 0 0 1 2.7-2.7Z"/>' +
                '<path d="M10.7 6.2h2.6M10.9 17.6h2.2"/>' +
                '<rect x="17.6" y="8.1" width="1.8" height="3.4" rx=".9" ' + ACCENT + '/>'
        },
        laptop: {
            label: 'Laptops and PC parts',
            body:
                '<path d="M5.2 4.8h13.6a2 2 0 0 1 2 2v8.2H3.2V6.8a2 2 0 0 1 2-2Z"/>' +
                '<path d="M4.1 15 2.4 18.6h19.2L19.9 15"/>' +
                '<rect x="9.5" y="8.6" width="5" height="4.2" rx="1"/>' +
                dot(12, 10.7, 1.05)
        },
        headphones: {
            label: 'Audio and earbuds',
            body:
                '<path d="M4.4 13.2v-1.1a7.6 7.6 0 0 1 15.2 0v1.1"/>' +
                '<rect x="3.3" y="12.4" width="4.2" height="6.4" rx="2.1"/>' +
                '<rect x="16.5" y="12.4" width="4.2" height="6.4" rx="2.1"/>' +
                dot(18.6, 15.6, 1.2)
        },
        keyboard: {
            label: 'Peripherals',
            body:
                '<rect x="2.8" y="6.2" width="18.4" height="11.6" rx="2.6"/>' +
                '<path d="M6.5 9.8h1.2M10 9.8h1.2M13.5 9.8h1.2M6.5 12.8h1.2M10 12.8h1.2M13.5 12.8h1.2M16.9 12.8h.9M8 15.8h7.5"/>' +
                '<rect x="16.1" y="8.7" width="2.3" height="2.3" rx=".75" ' + ACCENT + '/>'
        },
        play: {
            label: 'Video tutorial',
            body:
                '<rect x="3.2" y="5.2" width="17.6" height="13.6" rx="3"/>' +
                '<path d="M10.4 9.1 15 12l-4.6 2.9V9.1Z"/>' +
                dot(6.6, 8.4, 1)
        },
        external: {
            label: 'Open parts store',
            body:
                '<path d="M10.4 5.2H6.4a2 2 0 0 0-2 2v10.4a2 2 0 0 0 2 2h10.4a2 2 0 0 0 2-2v-4"/>' +
                '<path d="M14.6 4.8h4.6v4.6M19.2 4.8l-7.8 7.8"/>' +
                dot(11.4, 12.6, 1.35)
        },
        more: {
            label: 'More actions',
            body:
                '<circle cx="5.2" cy="12" r="1.75"/>' +
                '<circle cx="18.8" cy="12" r="1.75"/>' +
                dot(12, 12, 1.8)
        },
        camera: {
            label: 'Camera',
            body:
                '<path d="M4.2 8.2h2.6l1.2-2h8l1.2 2h2.6a1.7 1.7 0 0 1 1.7 1.7v7.5a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7v-7.5a1.7 1.7 0 0 1 1.7-1.7Z"/>' +
                '<circle cx="12" cy="13.2" r="3.2"/>' +
                dot(18.4, 10.8, 1.05)
        },
        plus: {
            label: 'New guide',
            body:
                '<path d="M7.2 3.8h5.4L17 8.2v10.1a1.8 1.8 0 0 1-1.8 1.8H7.2a1.8 1.8 0 0 1-1.8-1.8V5.6a1.8 1.8 0 0 1 1.8-1.8Z"/>' +
                '<path d="M9.2 13.2h5.4M11.9 10.5v5.4"/>' +
                '<path d="M13.1 4.5 16.2 7.6h-1.9a1.2 1.2 0 0 1-1.2-1.2V4.5Z" ' + ACCENT + '/>'
        },
        saved: {
            label: 'Saved guides',
            viewBox: '0 0 48 48',
            raw:
                '<symbol id="icon-saved" viewBox="0 0 48 48">' +
                '<path d="M15.5 7.5h17a2 2 0 0 1 2 2V33.5L24 41 13.5 33.5V9.5a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>' +
                '<path d="M24 15.6l7.2 6.4-7.2 6.4-7.2-6.4z" fill="var(--icon-accent,#2f7d12)" stroke="none"/>' +
                '</symbol>'
        },
        repair: {
            label: 'Repair catalog',
            viewBox: '0 0 48 48',
            raw:
                '<symbol id="icon-repair" viewBox="0 0 48 48">' +
                '<g transform="translate(22.4 24.3) rotate(40)" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">' +
                '<path d="M-3.75 -2.5V-20.25A3.75 3.75 0 0 1 3.75 -20.25V-2.5Q3.75 -0.5 1.75 -0.5H-1.75Q-3.75 -0.5 -3.75 -2.5Z"/>' +
                '<path d="M-2.6 -0.5L-1.6 2.2V19.2L-2.8 24H2.8L1.6 19.2V2.2L2.6 -0.5"/>' +
                '<path d="M-3.75 -15.5Q0 -13.8 3.75 -15.5M-3.75 -12.5Q0 -10.8 3.75 -12.5" stroke-width="1.2"/>' +
                '</g>' +
                '<g fill="var(--icon-accent,#2f7d12)" stroke="none">' +
                '<rect x="22.6" y="35.2" width="5.3" height="8.4" rx="0.8"/>' +
                '<rect x="30" y="30.9" width="5.3" height="12.7" rx="0.8"/>' +
                '<rect x="37.4" y="25.9" width="5.4" height="17.7" rx="0.8"/>' +
                '</g>' +
                '</symbol>'
        },
        troubleshoot: {
            label: 'Troubleshoot',
            viewBox: '0 0 48 48',
            raw:
                '<symbol id="icon-troubleshoot" viewBox="0 0 48 48">' +
                '<rect x="12.4" y="2.7" width="23.2" height="42.6" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
                '<circle cx="24" cy="22.6" r="6.8" fill="none" stroke="var(--icon-accent,#2f7d12)" stroke-width="2"/>' +
                '<path d="M29 27.6L35.2 34.2" fill="none" stroke="currentColor" stroke-width="2.6"/>' +
                '</symbol>'
        }
    };

    function spriteMarkup() {
        return '<svg id="' + SPRITE_ID + '" class="icon-sprite" width="0" height="0" ' +
            'style="position:absolute;width:0;height:0;overflow:hidden" ' +
            'aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
            Object.keys(ICONS).map(function (name) {
                var icon = ICONS[name];
                return icon.raw || symbol(name, icon.body);
            }).join('') +
            '</svg>';
    }

    function mountIconSprite(doc) {
        doc = doc || (typeof document !== 'undefined' ? document : null);
        if (!doc || doc.getElementById(SPRITE_ID)) return;
        var host = doc.body || doc.documentElement;
        if (!host) return;
        var holder = doc.createElement('div');
        holder.innerHTML = spriteMarkup();
        host.insertBefore(holder.firstElementChild, host.firstChild);
    }

    var api = {
        ICONS: ICONS,
        NAMES: Object.keys(ICONS),
        spriteMarkup: spriteMarkup,
        mountIconSprite: mountIconSprite
    };

    global.NEXTECH_ICONS = api;

    if (typeof document !== 'undefined') {
        if (document.body) {
            mountIconSprite(document);
        } else {
            document.addEventListener('DOMContentLoaded', function () {
                mountIconSprite(document);
            }, { once: true });
        }
    }
})(typeof globalThis !== 'undefined' ? globalThis : window);

// Core UI is import-free so menus, search, modals, and troubleshooting work
// even if the optional Firebase account module cannot load.
const getApiKey = () => (window.CONFIG && window.CONFIG.YOUTUBE_API_KEY) ? window.CONFIG.YOUTUBE_API_KEY : '';

function esc(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[ch]));
}

function decodeHtmlEntities(value) {
    const parser = new DOMParser();
    const docNode = parser.parseFromString(String(value), 'text/html');
    return docNode.documentElement.textContent || String(value);
}

function getSafeUrl(value, allowedHosts = null) {
    try {
        const url = new URL(value);
        if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
        if (allowedHosts && !allowedHosts.includes(url.hostname.toLowerCase())) return null;
        return url.href;
    } catch {
        return null;
    }
}

function getYouTubeUrl(value) {
    return getSafeUrl(value, ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']);
}

function mergeYouTubeLinks(targetList, incomingLinks) {
    const existing = new Set(targetList.map(([title, url]) => `${title}\0${url}`));
    incomingLinks.forEach(([title, url]) => {
        const key = `${title}\0${url}`;
        if (!existing.has(key)) {
            existing.add(key);
            targetList.push([title, url]);
        }
    });
}

const fetchedYouTubeKeys = new Set();

// Sends a structured record to PostHog Logs; nothing is written to the console.
// Queued so records made before the PostHog SDK has loaded are kept.
function posthogLog(level, message, attributes) {
    window.posthog?.push(function () {
        this.logger?.[level](message, attributes);
    });
}

async function fetchYouTubeVideos(deviceKey, deviceName) {
    const apiKey = getApiKey();
    if (!apiKey || apiKey === 'AIzaSyYourActualAPIKeyHere') {
        return [];
    }
    if (fetchedYouTubeKeys.has(deviceKey)) {
        return [];
    }

    const query = encodeURIComponent(`${deviceName} repair teardown guide`);
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=3&q=${query}&type=video&key=${encodeURIComponent(apiKey)}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`YouTube API request failed (${response.status})`);
        const data = await response.json();
        fetchedYouTubeKeys.add(deviceKey);
        return (data.items || [])
            .filter(item => item?.id?.videoId && item?.snippet?.title)
            .map(item => [
                decodeHtmlEntities(item.snippet.title),
                `https://www.youtube.com/watch?v=${item.id.videoId}`
            ]);
    } catch (error) {
        console.error('Error fetching YouTube API data:', error);
        return [];
    }
}

const defaultDetails = {
    ps5: {
        name: "PlayStation 5",
        category: "Gaming Console — Repair & Teardown Manual",
        difficulty: "Moderate",
        badgeClass: "badge-moderate",
        description: "Comprehensive troubleshooting, teardown, and maintenance manual for PlayStation 5 hardware.",
        checks: [
            "Examine Torx T8 security screw requirements and slide off the modular faceplates carefully.",
            "Inspect the HDMI 2.1 port pins for bending or lifted pads before assuming a board fault.",
            "Clean dust catchers and fan blades regularly to prevent loud fan noise or overheating shutdowns."
        ],
        shops: [
            ["PlayStation official support", "https://www.playstation.com/en-gb/"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Currys", "https://www.currys.co.uk/"]
        ],
        youtubeLinks: [
            ["PS5 Complete Cleaning & Overheating Fix", "https://www.youtube.com/watch?v=4ZusQZnFObI"],
            ["PlayStation 5 Ultimate Troubleshooting & Repair Guide", "https://www.youtube.com/watch?v=KBA9Pf1kaak"]
        ]
    },
    xbox: {
        name: "Xbox Series X|S",
        category: "Gaming Console — Cooling & Teardown Manual",
        difficulty: "Moderate",
        badgeClass: "badge-moderate",
        description: "Disassembly, airflow clearing, and common power or display diagnostics for Xbox Series X and Series S consoles.",
        checks: [
            "Disconnect AC power and wait several minutes before opening the rear case with a Torx T8 driver.",
            "Keep the internal heatsink clear of lint and avoid spinning the exhaust fan rapidly with compressed air.",
            "Verify HDMI cable rating (Ultra High Speed) and test another TV input before suspecting the retimer IC."
        ],
        shops: [
            ["Xbox Support", "https://support.xbox.com/"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Currys", "https://www.currys.co.uk/"]
        ],
        youtubeLinks: [
            ["Search Xbox Series X|S Teardown & Cleaning Guides", "https://www.youtube.com/results?search_query=Xbox+Series+X+S+teardown+cleaning+repair+guide"]
        ]
    },
    switch: {
        name: "Nintendo Switch",
        category: "Handheld Console — Modular Repair Guide",
        difficulty: "Moderate",
        badgeClass: "badge-moderate",
        description: "Practical maintenance steps for Joy-Con rails, thumbsticks, cooling fans, microSD readers, and batteries.",
        checks: [
            "Use a properly sized tri-point Y00 driver on external Joy-Con and Switch housing screws to avoid stripping.",
            "Power off completely (hold Power for 3+ seconds) and disconnect the battery connector first.",
            "Apply fresh thermal paste if you remove the copper heat pipe during fan or game-card reader service."
        ],
        shops: [
            ["Nintendo Support", "https://www.nintendo.com/en-gb/Support/Welcome-to-Nintendo-Support-11593.html"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Argos", "https://www.argos.co.uk/"]
        ],
        youtubeLinks: [
            ["Search Nintendo Switch & Joy-Con Repair Guides", "https://www.youtube.com/results?search_query=Nintendo+Switch+JoyCon+drift+fan+battery+repair+guide"]
        ]
    },
    iphone: {
        name: "iPhone",
        category: "Smartphone — Screen & Battery Manual",
        difficulty: "Moderate",
        badgeClass: "badge-moderate",
        description: "Difficulty varies by model. Screen assembly, battery pull-tab, and charging port maintenance tutorials for iPhone models.",
        checks: [
            "Verify the exact iPhone model identifier and screen flex layout before ordering replacement parts.",
            "Back up important data and keep track of screw lengths with a magnetic mat to prevent board damage.",
            "Test the replacement display, Face ID sensors, and touch response before sealing new perimeter adhesive."
        ],
        shops: [
            ["Apple UK Support", "https://www.apple.com/uk/"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Currys", "https://www.currys.co.uk/"]
        ],
        youtubeLinks: [
            ["iPhone 15 Pro Genuine Screen Replacement", "https://www.youtube.com/watch?v=3HVwqz_0Prg"],
            ["iPhone 14 Plus Screen Replacement", "https://www.youtube.com/watch?v=X0U3QBuZT9Y"],
            ["iPhone 11 Screen Replacement Tutorial", "https://www.youtube.com/watch?v=fLZcA3LKPSo"],
            ["3 Steps To Fix Any iPhone | iPhone Screen Replacement", "https://www.youtube.com/watch?v=YVuRlWswx58"]
        ]
    },
    android: {
        name: "Android phone",
        category: "Smartphone — Screen Repair Manual",
        difficulty: "Moderate",
        badgeClass: "badge-moderate",
        description: "Difficulty varies by model. Screen and back-glass repair tutorials for Android devices from Samsung, Google Pixel, Xiaomi, Oppo, and Vivo.",
        checks: [
            "Identify the exact model code and whether the device opens from the back glass or front display.",
            "Back up data and check official model-specific safety and disassembly guidance.",
            "Use plastic picks and controlled low heat; never pry against or puncture the lithium battery."
        ],
        shops: [
            ["Samsung Support", "https://www.samsung.com/uk/support/"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Currys", "https://www.currys.co.uk/"]
        ],
        youtubeLinks: [
            ["How To Replace a Cracked Smartphone Screen!", "https://www.youtube.com/watch?v=6kNNGNAQtZA"],
            ["How to Repair a Broken Android Phone Screen (DIY Tutorial)", "https://www.youtube.com/watch?v=Shh26Rcn9Ps"],
            ["Fix ANY Android Screen! Fast & Simple DIY Tutorial", "https://www.youtube.com/watch?v=w9gLrYHZ0fM"],
            ["How to Fix Android Broken Screen (Full Guide)", "https://www.youtube.com/watch?v=iFwo9jdMCe8"],
            ["How to Fix Screen Problem Android - Step by Step", "https://www.youtube.com/watch?v=FqHwgL8l6WQ"]
        ]
    },
    tablet: {
        name: "Tablet / iPad",
        category: "Tablet — Display & Battery Manual",
        difficulty: "Difficult",
        badgeClass: "badge-difficult",
        description: "Guidance for loosening strong perimeter display adhesive, handling delicate digitizer flexes, and replacing large cells.",
        checks: [
            "Confirm whether the glass digitizer and LCD are laminated together or separate on your exact model.",
            "Limit pry-tool insertion depth around edges to avoid slicing Wi-Fi antennas or display cables.",
            "Clean old adhesive residue thoroughly with isopropyl alcohol before installing fresh mounting tape."
        ],
        shops: [
            ["Apple iPad Support", "https://support.apple.com/en-gb/ipad"],
            ["Samsung Support", "https://www.samsung.com/uk/support/"],
            ["Amazon UK", "https://www.amazon.co.uk/"]
        ],
        youtubeLinks: [
            ["Search iPad & Tablet Screen Repair Guides", "https://www.youtube.com/results?search_query=iPad+tablet+screen+battery+replacement+repair+guide"]
        ]
    },
    laptop: {
        name: "Gaming laptop",
        category: "Portable PC — Maintenance & Upgrade Guide",
        difficulty: "Moderate",
        badgeClass: "badge-moderate",
        description: "Portable computer service guides covering thermal maintenance, fan cleaning, and RAM/SSD upgrades.",
        checks: [
            "Unplug AC power, open the bottom panel, and disconnect the internal battery cable before touching components.",
            "Compare heatsink screw numbering, fan connectors, and thermal pad thickness before reassembly.",
            "Verify DDR generation and M.2 NVMe key/length compatibility before ordering upgrade hardware."
        ],
        shops: [
            ["Search manufacturer stores", "https://www.google.com/search?q=official+gaming+laptop+manufacturer+store"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Currys", "https://www.currys.co.uk/"]
        ],
        youtubeLinks: [
            ["Gaming Laptop Teardown, Cleaning, and Thermal Maintenance", "https://www.youtube.com/watch?v=-r_s8aOqgUs"],
            ["Step-by-Step Laptop Disassembly and Assembly Guide", "https://www.youtube.com/watch?v=naKp6gWQYwI"]
        ]
    },
    gpu: {
        name: "Graphics card (GPU)",
        category: "PC Component — Teardown Manual",
        difficulty: "Difficult",
        badgeClass: "badge-difficult",
        description: "Advanced hardware guides for cleaning fin stacks, repasting the GPU die, replacing thermal pads, and checking fans.",
        checks: [
            "Measure exact thermal pad thicknesses (e.g. 1.0mm vs 1.5mm) so VRAM and VRMs make proper cooler contact.",
            "Unplug micro-fan and RGB LED headers gently from the PCB before lifting the shroud.",
            "Use non-conductive thermal paste and verify hotspot temperatures under load after reassembly."
        ],
        shops: [
            ["Scan", "https://www.scan.co.uk/"],
            ["Overclockers UK", "https://www.overclockers.co.uk/"],
            ["Amazon UK", "https://www.amazon.co.uk/"]
        ],
        youtubeLinks: [
            ["GPU Repair Course - Diagnostic & Fix Guide Part 1", "https://www.youtube.com/watch?v=Jj_vziChgIU"],
            ["Advanced GPU Troubleshooting & Repair", "https://www.youtube.com/watch?v=eF19Qp9LMzw"]
        ]
    },
    headphones: {
        name: "Wireless headphones",
        category: "Audio — Disassembly & Battery Fixes",
        difficulty: "Difficult",
        badgeClass: "badge-difficult",
        description: "Guides detailing ear-pad cushion replacements, headband hinge repairs, and internal battery swaps.",
        checks: [
            "Inspect USB-C or micro-USB charging ports for lint buildup or fractured solder joints.",
            "Note snap-fit plastic clip locations inside the earcup before prying to avoid snapping tabs.",
            "Confirm replacement Li-Po battery voltage, polarity, and thermistor (3-wire vs 2-wire) layout."
        ],
        shops: [
            ["Search manufacturer stores", "https://www.google.com/search?q=official+wireless+headphone+manufacturer+store"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Argos", "https://www.argos.co.uk/"]
        ],
        youtubeLinks: [
            ["How to Repair ANY Broken Headphones at Home", "https://www.youtube.com/watch?v=sGdqtyjhTNE"]
        ]
    },
    earbuds: {
        name: "Wireless earbuds",
        category: "Audio — Acoustic Mesh & Charging Fixes",
        difficulty: "Difficult",
        badgeClass: "badge-difficult",
        description: "Maintenance steps for muffled audio, uneven volume, charging case pogo pins, and pairing issues.",
        checks: [
            "Gently clean speaker meshes with a dry soft brush and minimal isopropyl alcohol—never soak drivers.",
            "Clean recessed gold charging pins inside the case and on each earbud stem to fix single-bud charging.",
            "Perform a full hardware reset inside the case before assuming a dead earbud battery."
        ],
        shops: [
            ["Apple Audio Support", "https://support.apple.com/en-gb/airpods"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Argos", "https://www.argos.co.uk/"]
        ],
        youtubeLinks: [
            ["Search Wireless Earbuds Cleaning & Charging Fix Guides", "https://www.youtube.com/results?search_query=wireless+earbuds+airpods+one+side+quiet+charging+fix"]
        ]
    },
    controller: {
        name: "Gaming controller",
        category: "Peripheral — Stick Drift & Trigger Guide",
        difficulty: "Easy",
        badgeClass: "badge-easy",
        description: "Step-by-step tutorials for resolving stick drift, replacing bumper switches, and refreshing battery packs.",
        checks: [
            "Confirm bit sizes (typically Phillips PH00 or Torx T8 security for Xbox) before opening the shell.",
            "Clean potentiometer wipers carefully or consider Hall-effect stick module upgrades if soldering.",
            "Check ribbon cable latch orientation and trigger spring seating before snapping the shell closed."
        ],
        shops: [
            ["Search official platform store", "https://www.google.com/search?q=official+gaming+controller+store"],
            ["Amazon UK", "https://www.amazon.co.uk/"],
            ["Argos", "https://www.argos.co.uk/"]
        ],
        youtubeLinks: [
            ["How to Fix Xbox & Console Controller Joysticks", "https://www.youtube.com/watch?v=hZKP0SQhVyA"]
        ]
    },
    keyboard: {
        name: "Mechanical keyboard",
        category: "Peripheral — Switches & Stabilizer Guide",
        difficulty: "Easy",
        badgeClass: "badge-easy",
        description: "Switch replacement, key chatter troubleshooting, stabilizer tuning, and USB daughterboard checks.",
        checks: [
            "Verify whether your PCB is hot-swappable or soldered before pulling switches out.",
            "Inspect bent switch pins carefully before pressing a new switch into a hot-swap socket.",
            "Swap a suspect switch with a working key (like Pause) to isolate switch vs PCB faults."
        ],
        shops: [
            ["Overclockers UK", "https://www.overclockers.co.uk/"],
            ["Scan", "https://www.scan.co.uk/"],
            ["Amazon UK", "https://www.amazon.co.uk/"]
        ],
        youtubeLinks: [
            ["Search Mechanical Keyboard Switch & Chatter Repair Guides", "https://www.youtube.com/results?search_query=mechanical+keyboard+switch+replacement+chatter+fix"]
        ]
    }
};

const guideMeta = {
    ps5: { estimatedTime: '~45 min', guideCount: 4 },
    xbox: { estimatedTime: '~40 min', guideCount: 3 },
    switch: { estimatedTime: '~30 min', guideCount: 5 },
    iphone: { estimatedTime: '~35 min', guideCount: 4 },
    android: { estimatedTime: '~40 min', guideCount: 5 },
    tablet: { estimatedTime: '~60 min', guideCount: 3 },
    laptop: { estimatedTime: '~50 min', guideCount: 3 },
    gpu: { estimatedTime: '~55 min', guideCount: 2 },
    headphones: { estimatedTime: '~45 min', guideCount: 2 },
    earbuds: { estimatedTime: '~25 min', guideCount: 2 },
    controller: { estimatedTime: '~20 min', guideCount: 2 },
    keyboard: { estimatedTime: '~30 min', guideCount: 2 }
};

Object.entries(guideMeta).forEach(([key, meta]) => {
    if (defaultDetails[key]) Object.assign(defaultDetails[key], meta);
});

const details = Object.fromEntries(
    Object.entries(defaultDetails).map(([key, device]) => [
        key,
        { ...device, youtubeLinks: [...device.youtubeLinks] }
    ])
);

const fixes = {
    power: {
        title: "Start with power and connections",
        steps: [
            "Check the wall socket with another known-good device and confirm the power cable is firmly seated.",
            "Disconnect non-essential accessories, wait 30 seconds, then reconnect and test once.",
            "Check the manufacturer's guide for your exact model's hard-reset or power-drain sequence."
        ],
        caution: "If there is a burning smell, unusual heat, liquid damage, or a frayed cable, stop testing immediately."
    },
    internet: {
        title: "Check the network path",
        steps: [
            "Confirm other devices can reach the internet on the same Wi-Fi network.",
            "Restart the router using its normal power controls, then restart your device.",
            "Forget and rejoin the Wi-Fi network, carefully re-entering the password, and check for service outages."
        ],
        caution: "Avoid factory-resetting the router or device until important data and settings are backed up."
    },
    slow: {
        title: "Reduce load before changing settings",
        steps: [
            "Restart the device and close background apps or heavy browser tabs.",
            "Check free storage (keep at least 10–15% free) and install official OS/firmware updates.",
            "Note whether slowdown happens in one specific app, on battery power, or right after an update."
        ],
        caution: "Do not install unverified third-party cleaner utilities or delete unfamiliar system files."
    },
    sound: {
        title: "Trace the audio output",
        steps: [
            "Raise volume on both the hardware and the app, and confirm mute or Do Not Disturb is off.",
            "Open sound output settings and verify the intended speakers or Bluetooth headset is selected.",
            "Re-pair Bluetooth or test another cable/app to separate hardware faults from software settings."
        ],
        caution: "If you hear electrical crackling from a power brick or smell burning, unplug the device."
    },
    heat: {
        title: "Give the device room to cool",
        steps: [
            "Save your work and shut the device down if the chassis is uncomfortably hot.",
            "Place it on a hard, flat surface and inspect external vents for dust buildup without poking metal tools inside.",
            "Once cool, check background CPU/GPU load and review model-specific fan cleaning guides."
        ],
        caution: "Never open a power supply unit or puncture a battery. Stop using hardware that repeatedly thermal-shuts down."
    },
    battery: {
        title: "Check the charging basics",
        steps: [
            "Test with a known-good, properly rated charger and USB cable from a working wall outlet.",
            "Inspect the charging port with a flashlight for lint; clear gently with a wooden/plastic pick only.",
            "Restart the device and check built-in battery health diagnostics if available."
        ],
        caution: "If a battery is swollen, bulging the case, leaking, or hot to the touch, stop charging and do not press on it."
    },
    display: {
        title: "Check the display connection",
        steps: [
            "Confirm the monitor or TV is powered on and switched to the matching HDMI/DisplayPort input.",
            "Reseat the video cable at both ends, or test a spare known-good cable and port.",
            "Reboot the source device and check manufacturer display reset/safe-mode shortcuts."
        ],
        caution: "If a screen has cracked internal glass or liquid behind the panel, stop powering it on and seek repair support."
    }
};

// Reduced-motion-aware scrolling
const prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

function scrollBehavior() {
    return prefersReducedMotion && prefersReducedMotion.matches ? 'auto' : 'smooth';
}

// Catalog Search & Filtering (URL-synced)
const searchForm = document.getElementById('searchForm');
const search = document.getElementById('searchInput');
const cards = [...document.querySelectorAll('.product')];
const chips = [...document.querySelectorAll('.chip')];
const empty = document.getElementById('empty');
const catalogCount = document.getElementById('catalogCount');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');
const productsGrid = document.getElementById('productsGrid');
const validCategories = new Set(chips.map(chip => chip.dataset.filter));
let active = 'all';

function updateCategoryCounts() {
    const counts = { all: cards.length };
    cards.forEach(card => {
        const cat = card.dataset.category;
        counts[cat] = (counts[cat] || 0) + 1;
    });
    document.querySelectorAll('[data-count-for]').forEach(el => {
        const key = el.dataset.countFor;
        el.textContent = String(counts[key] ?? 0);
    });
}

function filterProducts() {
    const q = search.value.trim().toLowerCase();
    let count = 0;
    cards.forEach(card => {
        const haystack = `${card.dataset.search || ''} ${card.textContent || ''}`.toLowerCase();
        const show = (!q || haystack.includes(q)) && (active === 'all' || card.dataset.category === active);
        card.hidden = !show;
        if (show) count++;
    });
    empty.style.display = count ? 'none' : 'block';
    catalogCount.textContent = `Showing ${count} of ${cards.length} guides`;
    resetFiltersBtn.hidden = !(q || active !== 'all');
}

function setActiveCategory(category) {
    active = validCategories.has(category) ? category : 'all';
    chips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.filter === active)));
}

function buildFilterUrl() {
    const url = new URL(window.location.href);
    const q = search.value.trim();
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    if (active !== 'all') url.searchParams.set('category', active);
    else url.searchParams.delete('category');
    return url;
}

function syncFilterUrl(mode = 'replace') {
    const url = buildFilterUrl();
    if (url.href === window.location.href) return;
    if (mode === 'push') history.pushState({ filters: true }, '', url);
    else history.replaceState({ filters: true }, '', url);
}

function applyFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    search.value = params.get('q') || '';
    setActiveCategory(params.get('category') || 'all');
    filterProducts();
}

let searchCaptureTimer;
let lastCapturedSearch = '';

// Sends one event per distinct search. The typed text is never sent.
function captureCatalogSearch() {
    clearTimeout(searchCaptureTimer);
    const q = search.value.trim().toLowerCase();
    if (q === lastCapturedSearch) return;
    lastCapturedSearch = q;
    if (!q) return;
    window.posthog?.capture('catalog_searched', {
        query_length: q.length,
        result_count: cards.filter(card => !card.hidden).length,
        category: active
    });
}

searchForm.addEventListener('submit', event => {
    event.preventDefault();
    filterProducts();
    captureCatalogSearch();
    syncFilterUrl('replace');
    productsGrid.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
});

search.addEventListener('input', () => {
    filterProducts();
    syncFilterUrl('replace');
    clearTimeout(searchCaptureTimer);
    searchCaptureTimer = setTimeout(captureCatalogSearch, 1000);
});

chips.forEach(chip => chip.addEventListener('click', () => {
    setActiveCategory(chip.dataset.filter);
    filterProducts();
    window.posthog?.capture('catalog_filtered', {
        category: active,
        result_count: cards.filter(card => !card.hidden).length
    });
    syncFilterUrl('push');
}));

resetFiltersBtn.addEventListener('click', () => {
    search.value = '';
    setActiveCategory('all');
    filterProducts();
    syncFilterUrl('push');
});

window.addEventListener('popstate', applyFiltersFromUrl);

updateCategoryCounts();
applyFiltersFromUrl();

// Toast Notifications
const toast = document.getElementById('toast');
let toastTimer;

function notify(message) {
    toast.textContent = message;
    toast.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 4500);
}

// Cloud Links from Firestore (optional enhancement)
async function loadCloudLinks(module) {
    try {
        const snapshot = await module.getDocs(module.collection(module.db, 'devices'));
        snapshot.forEach(deviceDocument => {
            const key = deviceDocument.id;
            if (!Object.hasOwn(details, key)) return;
            const links = deviceDocument.data().youtubeLinks;
            if (!Array.isArray(links)) return;

            const safeLinks = links
                .filter(link => link && typeof link.title === 'string' && typeof link.url === 'string')
                .map(link => [link.title, getYouTubeUrl(link.url)])
                .filter(([, url]) => url);
            mergeYouTubeLinks(details[key].youtubeLinks, safeLinks);
        });
    } catch (error) {
        console.error('Failed to load Firebase video links.', error);
    }
}

// Account Dialog & Dynamic Firebase Loading
const accountDialog = document.getElementById('accountSection');
const accountStatus = document.getElementById('accountStatus');
const accountForm = document.getElementById('accountForm');
const accountFormError = document.getElementById('accountFormError');
const accountEmail = document.getElementById('accountEmail');
const accountPassword = document.getElementById('accountPassword');
const accountToggle = document.getElementById('accountToggle');
const accountDrawer = document.getElementById('accountDrawer');
const accountClose = document.getElementById('accountClose');
const accountOpenBtn = document.getElementById('accountOpenBtn');
const signInButton = document.getElementById('signInButton');
const createAccountButton = document.getElementById('createAccountButton');
const signOutButton = document.getElementById('signOutButton');
const savedGuidesSection = document.getElementById('savedGuidesSection');
const savedGuidesList = document.getElementById('savedGuides');
const savedGuidesEmpty = document.getElementById('savedGuidesEmpty');
const savedGuideKeys = new Set();

const FIREBASE_TIMEOUT_MS = 8000;
const AUTH_READY_TIMEOUT_MS = 10000;
const AUTH_BUTTON_LABELS = {
    'sign-in': { idle: 'Sign in', busy: 'Signing in…' },
    'sign-up': { idle: 'Create account', busy: 'Creating account…' }
};

let currentUser = null;
let openModalDeviceKey = null;
let lastAccountTrigger = null;
let firebase = null;
let firebasePromise = null;
let firebaseFailed = false;
let firebaseInitialized = false;
let authReady = false;
let authBusy = false;

function loadFirebase() {
    if (firebase) return Promise.resolve(firebase);
    if (firebasePromise) return firebasePromise;

    firebasePromise = new Promise(resolve => {
        let settled = false;
        const settle = value => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(value);
        };
        const timer = setTimeout(() => {
            if (settled) return;
            console.error('Firebase module timed out while loading.');
            settle(null);
            handleFirebaseUnavailable(new Error('Firebase module timed out while loading.'));
        }, FIREBASE_TIMEOUT_MS);

        import('./firebase.js').then(module => {
            if (settled) return;
            firebase = module;
            settle(module);
            initFirebase(module);
        }).catch(error => {
            console.error('Firebase module could not be loaded.', error);
            settle(null);
            handleFirebaseUnavailable(error);
        });
    });

    return firebasePromise;
}

function initFirebase(module) {
    if (firebaseInitialized) return;
    firebaseInitialized = true;
    loadCloudLinks(module);

    const authTimeout = setTimeout(() => {
        if (authReady) return;
        authReady = true;
        setAuthStatus('Sign-in is taking longer than expected. Check your connection and try again.');
        setAuthButtonsBusy(false);
    }, AUTH_READY_TIMEOUT_MS);

    module.onAuthStateChanged(module.auth, user => {
        clearTimeout(authTimeout);
        authReady = true;
        currentUser = user;
        syncPostHogIdentity(user);
        if (user) {
            savedGuideKeys.clear();
            setAuthStatus(`Signed in as ${user.email || 'your account'}.`);
            applyAuthUi(user);
            loadSavedGuides(module, user);
        } else {
            savedGuideKeys.clear();
            setAuthStatus('Sign in to save repair guides across your devices.');
            applyAuthUi(null);
        }
    }, error => {
        clearTimeout(authTimeout);
        console.error('Firebase Authentication state could not be read.', error);
        handleFirebaseUnavailable(error);
    });
}

// Keeps PostHog on the same person as Firebase Auth: covers sign-in, sign-up,
// restored sessions, account switches and sign-out (including from another tab).
// Identifies by Firebase UID only; no email is sent to PostHog.
function syncPostHogIdentity(user) {
    // A queued function runs once the SDK has loaded, so persisted state is readable.
    window.posthog?.push(function () {
        const identified = this.get_property('$user_state') === 'identified';
        // Reset only when leaving an identified session, to keep anonymous history.
        if (identified && this.get_distinct_id() !== user?.uid) this.reset();
        if (user) this.identify(user.uid);
    });
}

function setAuthStatus(message) {
    if (accountStatus) accountStatus.textContent = message;
}

function setAuthButtonsBusy(busy, action = 'sign-in') {
    authBusy = busy;
    [[signInButton, 'sign-in'], [createAccountButton, 'sign-up']].forEach(([button, buttonAction]) => {
        if (!button) return;
        button.disabled = busy || Boolean(currentUser) || firebaseFailed || !authReady;
        const loading = busy && buttonAction === action;
        button.classList.toggle('is-loading', loading);
        button.setAttribute('aria-busy', String(loading));
        button.textContent = loading
            ? AUTH_BUTTON_LABELS[buttonAction].busy
            : AUTH_BUTTON_LABELS[buttonAction].idle;
    });
}

function handleFirebaseUnavailable(error) {
    posthogLog('error', 'account services unavailable');
    if (window.posthog && error) window.posthog.captureException(error, { area: 'account_services' });
    firebaseFailed = true;
    authReady = false;
    setAuthStatus('Account sign-in is unavailable right now. Saved guides are off; all repair guides still work.');
    accountForm.hidden = false;
    accountDrawer.hidden = false;
    accountToggle.hidden = true;
    accountToggle.disabled = true;
    signOutButton.hidden = true;
    savedGuidesSection.hidden = true;
    [accountEmail, accountPassword, signInButton, createAccountButton].forEach(el => {
        if (el) el.disabled = true;
    });
    if (signInButton) signInButton.classList.remove('is-loading');
    if (createAccountButton) createAccountButton.classList.remove('is-loading');
    if (accountOpenBtn) accountOpenBtn.textContent = 'Saved guides unavailable';
    setNavAccountLabel('Saved guides');
    clearAccountError();
}

function applyAuthUi(user) {
    const signedIn = Boolean(user);
    accountForm.hidden = signedIn;
    signOutButton.hidden = !signedIn;
    savedGuidesSection.hidden = !signedIn;
    accountToggle.hidden = signedIn;
    if (signedIn) {
        accountDrawer.hidden = true;
        signOutButton.disabled = false;
    } else {
        accountDrawer.hidden = false;
        accountToggle.disabled = false;
        accountEmail.disabled = false;
        accountPassword.disabled = false;
    }
    setAuthButtonsBusy(false);
    updateAccountToggleLabel();
    updateAccountTriggerLabel();
    renderSavedGuides();
}

function updateAccountToggleLabel() {
    const isOpen = !accountDrawer.hidden;
    accountToggle.setAttribute('aria-expanded', String(isOpen));
    accountToggle.textContent = isOpen ? 'Hide sign-in options' : 'Show sign-in options';
}

function updateAccountTriggerLabel() {
    if (accountOpenBtn && !firebaseFailed) {
        if (currentUser) {
            const count = savedGuideKeys.size;
            accountOpenBtn.textContent = count ? `Saved guides (${count})` : 'Saved guides';
        } else {
            accountOpenBtn.textContent = 'Sign in to save guides';
        }
    }
    const count = savedGuideKeys.size;
    setNavAccountLabel(currentUser && count ? `Saved guides (${count})` : 'Saved guides');
}

function setNavAccountLabel(label) {
    const navAccountLink = document.querySelector('#nav [data-open-account]');
    if (!navAccountLink) return;
    const labelEl = navAccountLink.querySelector('.nav-account-label');
    if (labelEl) labelEl.textContent = label;
    else navAccountLink.textContent = label;
}

function clearAccountError() {
    if (!accountFormError) return;
    accountFormError.hidden = true;
    accountFormError.textContent = '';
    [accountEmail, accountPassword].forEach(input => {
        if (!input) return;
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
    });
}

function markAccountFieldInvalid(field) {
    if (!field) return;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', 'accountFormError');
}

function showAccountError(message, field = null) {
    if (!accountFormError) return;
    accountFormError.textContent = message;
    accountFormError.hidden = false;
    if (field) {
        markAccountFieldInvalid(field);
        field.focus();
    } else {
        accountFormError.focus();
    }
}

function setAccountDrawerOpen(open, focusEmail = false) {
    accountDrawer.hidden = !open;
    updateAccountToggleLabel();
    if (open && focusEmail && !currentUser && accountEmail && !accountEmail.disabled) {
        accountEmail.focus({ preventScroll: true });
    }
}

function openAccountDialog(trigger = null) {
    lastAccountTrigger = trigger || document.activeElement;
    if (isMenuOpen()) setMenuOpen(false);
    clearAccountError();
    if (typeof accountDialog.showModal === 'function') {
        if (!accountDialog.open) accountDialog.showModal();
    } else {
        accountDialog.setAttribute('open', '');
    }
    const focusEmail = !currentUser && !firebaseFailed && !accountEmail.disabled && !accountDrawer.hidden;
    const focusTarget = focusEmail ? accountEmail : accountClose;
    if (focusTarget) focusTarget.focus({ preventScroll: true });
}

function closeAccountDialog() {
    if (typeof accountDialog.close === 'function' && accountDialog.open) {
        accountDialog.close();
    } else if (accountDialog.hasAttribute('open')) {
        accountDialog.removeAttribute('open');
        accountDialog.dispatchEvent(new Event('close'));
    }
}

function isAccountDialogOpen() {
    return accountDialog.open || accountDialog.hasAttribute('open');
}

accountToggle.addEventListener('click', () => {
    setAccountDrawerOpen(accountDrawer.hidden);
});

accountClose.addEventListener('click', closeAccountDialog);

document.querySelectorAll('[data-open-account]').forEach(trigger => {
    trigger.addEventListener('click', event => {
        event.preventDefault();
        openAccountDialog(trigger);
    });
});

accountDialog.addEventListener('click', event => {
    if (event.target === accountDialog) closeAccountDialog();
});

accountDialog.addEventListener('close', () => {
    const trigger = lastAccountTrigger;
    lastAccountTrigger = null;
    clearAccountError();

    let target = trigger;
    if (target && target.closest && target.closest('#nav')) {
        target = document.getElementById('menuToggle');
    }
    const openDialog = document.querySelector('dialog[open]');
    if (openDialog) {
        if (target && target.closest && target.closest('dialog') === openDialog) {
            target.focus({ preventScroll: true });
        }
        return;
    }
    if (!target || !target.isConnected || target.getClientRects().length === 0) {
        target = accountOpenBtn;
    }
    if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
});

accountEmail.addEventListener('input', () => {
    accountEmail.removeAttribute('aria-invalid');
    accountEmail.removeAttribute('aria-describedby');
    if (accountPassword.getAttribute('aria-invalid') !== 'true') {
        accountFormError.hidden = true;
        accountFormError.textContent = '';
    }
});

accountPassword.addEventListener('input', () => {
    accountPassword.removeAttribute('aria-invalid');
    accountPassword.removeAttribute('aria-describedby');
    if (accountEmail.getAttribute('aria-invalid') !== 'true') {
        accountFormError.hidden = true;
        accountFormError.textContent = '';
    }
});

function getAuthErrorMessage(error, action) {
    const code = error?.code || '';
    if (code === 'auth/email-already-in-use') return 'An account with this email already exists. Try signing in instead.';
    if (code === 'auth/invalid-email') return 'Please enter a valid email address.';
    if (code === 'auth/weak-password') return 'Password must be at least 6 characters long.';
    if (code === 'auth/missing-password') return 'Enter your password.';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return 'Incorrect email or password. Please check your details and try again.';
    }
    if (code === 'auth/too-many-requests') return 'Too many attempts. Please wait a moment before trying again.';
    if (code === 'auth/network-request-failed') return 'Network error. Check your internet connection and try again.';
    if (code === 'auth/user-disabled') return 'This account has been disabled. Contact support for help.';
    return action === 'sign-up'
        ? 'Could not create your account. Please check your details and try again.'
        : 'Could not sign in. Please check your email and password.';
}

accountForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (authBusy) return;
    clearAccountError();

    const action = event.submitter?.dataset.action === 'sign-up' ? 'sign-up' : 'sign-in';
    const email = accountEmail.value.trim();
    const password = accountPassword.value;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
        showAccountError('Enter your email address.', accountEmail);
        return;
    }
    if (!emailPattern.test(email)) {
        showAccountError('Enter a valid email address, like you@example.com.', accountEmail);
        return;
    }
    if (!password) {
        showAccountError('Enter your password.', accountPassword);
        return;
    }
    if (password.length < 6) {
        showAccountError('Password must be at least 6 characters.', accountPassword);
        return;
    }

    setAuthButtonsBusy(true, action);
    const module = await loadFirebase();
    if (!module) {
        setAuthButtonsBusy(false);
        handleFirebaseUnavailable();
        return;
    }

    try {
        if (action === 'sign-up') {
            await module.createUserWithEmailAndPassword(module.auth, email, password);
            window.posthog?.capture('account_signed_up');
            notify('Account created and signed in.');
        } else {
            await module.signInWithEmailAndPassword(module.auth, email, password);
            window.posthog?.capture('account_signed_in');
            notify('Signed in successfully.');
        }
        accountForm.reset();
    } catch (error) {
        console.error(`Firebase ${action === 'sign-up' ? 'account creation' : 'sign-in'} failed.`, error);
        const message = getAuthErrorMessage(error, action);
        const code = error?.code || '';
        window.posthog?.capture('account_auth_failed', { action, error_code: code || 'unknown' });
        if (code === 'auth/invalid-email' || code === 'auth/email-already-in-use') {
            showAccountError(message, accountEmail);
        } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
            markAccountFieldInvalid(accountEmail);
            showAccountError(message, accountPassword);
        } else if (code === 'auth/weak-password' || code === 'auth/missing-password') {
            showAccountError(message, accountPassword);
        } else {
            showAccountError(message, null);
        }
        notify(message);
    } finally {
        setAuthButtonsBusy(false);
    }
});

signOutButton.addEventListener('click', async () => {
    if (!firebase) {
        notify('Account sign-in is unavailable right now.');
        return;
    }
    signOutButton.disabled = true;
    // Captured before signOut: the auth listener resets PostHog identity during it.
    window.posthog?.capture('account_signed_out');
    try {
        await firebase.signOut(firebase.auth);
        notify('Signed out.');
    } catch (error) {
        console.error('Sign-out failed.', error);
        signOutButton.disabled = false;
        notify('Could not sign out. Please try again.');
    }
});

function syncSaveButtonState(button, isSaved) {
    if (!button) return;
    const device = details[button.dataset.product];
    const label = button.querySelector('.save-label');
    if (label) label.textContent = isSaved ? 'Saved' : 'Save';
    else button.textContent = isSaved ? 'Saved' : 'Save';
    button.setAttribute('aria-pressed', String(isSaved));
    if (device) button.setAttribute('aria-label', `Save ${device.name} guide`);
}

function renderSavedGuides() {
    savedGuidesList.replaceChildren();
    savedGuidesEmpty.hidden = savedGuideKeys.size > 0;

    savedGuideKeys.forEach(key => {
        const device = details[key];
        if (!device) return;

        const item = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = device.name;

        const openButton = document.createElement('button');
        openButton.className = 'smallbtn';
        openButton.type = 'button';
        openButton.dataset.openGuide = key;
        openButton.textContent = 'Open guide';
        openButton.setAttribute('aria-label', `Open ${device.name} guide`);

        const removeButton = document.createElement('button');
        removeButton.className = 'smallbtn';
        removeButton.type = 'button';
        removeButton.dataset.removeGuide = key;
        removeButton.textContent = 'Remove';
        removeButton.setAttribute('aria-label', `Remove ${device.name} from saved guides`);

        item.append(name, openButton, removeButton);
        savedGuidesList.append(item);
    });

    document.querySelectorAll('.save-guide').forEach(button => {
        syncSaveButtonState(button, savedGuideKeys.has(button.dataset.product));
    });

    if (openModalDeviceKey) {
        const modalDevice = details[openModalDeviceKey];
        const isSaved = savedGuideKeys.has(openModalDeviceKey);
        modalSaveBtn.textContent = isSaved ? 'Saved to account' : 'Save guide';
        modalSaveBtn.setAttribute('aria-pressed', String(isSaved));
        if (modalDevice) modalSaveBtn.setAttribute('aria-label', `Save ${modalDevice.name} guide`);
    }

    updateAccountToggleLabel();
    updateAccountTriggerLabel();
}

async function loadSavedGuides(module, user) {
    savedGuideKeys.clear();
    renderSavedGuides();
    try {
        const snapshot = await module.getDocs(module.collection(module.db, 'users', user.uid, 'savedDevices'));
        if (currentUser?.uid !== user.uid) return;
        snapshot.forEach(savedDevice => {
            if (Object.hasOwn(details, savedDevice.id)) savedGuideKeys.add(savedDevice.id);
        });
        renderSavedGuides();
        posthogLog('info', 'saved guides loaded', { saved_count: savedGuideKeys.size });
    } catch (error) {
        console.error('Could not load this account’s saved guides.', error);
        posthogLog('error', 'saved guides load failed', { error_code: error?.code || 'unknown' });
        if (window.posthog) window.posthog.captureException(error, { area: 'saved_guides_load' });
        if (currentUser?.uid === user.uid) {
            setAuthStatus('Signed in, but saved guides could not be loaded.');
            notify('Could not load your saved guides. Check your connection and Firebase setup.');
        }
    }
}

async function toggleSavedGuide(key, triggerButton = null) {
    if (!Object.hasOwn(details, key)) return;
    const device = details[key];
    if (triggerButton) triggerButton.disabled = true;
    const module = await loadFirebase();
    if (triggerButton) triggerButton.disabled = false;

    if (!module) {
        notify('Saving guides is unavailable right now. Core repair guides still work.');
        openAccountDialog(triggerButton);
        return;
    }

    const user = currentUser;
    if (!user) {
        window.posthog?.capture('guide_save_blocked', { device_key: key });
        notify('Sign in or create an account to save this guide.');
        openAccountDialog(triggerButton);
        return;
    }

    if (triggerButton) triggerButton.disabled = true;
    try {
        const savedDeviceRef = module.doc(module.db, 'users', user.uid, 'savedDevices', key);
        if (savedGuideKeys.has(key)) {
            await module.deleteDoc(savedDeviceRef);
            if (currentUser?.uid === user.uid) savedGuideKeys.delete(key);
            window.posthog?.capture('guide_removed', { device_key: key });
            notify(`Removed ${device.name} from saved guides.`);
        } else {
            await module.setDoc(savedDeviceRef, { deviceKey: key });
            if (currentUser?.uid === user.uid) savedGuideKeys.add(key);
            window.posthog?.capture('guide_saved', { device_key: key });
            notify(`Saved ${device.name} to your account.`);
        }
        renderSavedGuides();
    } catch (error) {
        console.error('Could not update this account’s saved guides.', error);
        posthogLog('error', 'saved guide update failed', { error_code: error?.code || 'unknown', device_key: key });
        if (window.posthog) window.posthog.captureException(error, { area: 'saved_guides_update' });
        notify('Could not update your saved guides. Check your connection and Firebase setup.');
    } finally {
        if (triggerButton) triggerButton.disabled = false;
    }
}

cards.forEach(card => {
    const productKey = card.dataset.product || card.querySelector('.detail')?.dataset.product;
    const cardBottom = card.querySelector('.card-bottom');
    if (!productKey || !cardBottom) return;

    const deviceName = details[productKey]?.name || 'repair';
    const saveButton = document.createElement('button');
    saveButton.className = 'save-guide';
    saveButton.dataset.product = productKey;
    saveButton.type = 'button';
    saveButton.setAttribute('aria-pressed', 'false');
    saveButton.setAttribute('aria-label', `Save ${deviceName} guide`);
    saveButton.innerHTML = `
        <svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-bookmark"></use></svg>
        <span class="save-label">Save</span>
    `;
    cardBottom.append(saveButton);
});

productsGrid.addEventListener('click', event => {
    const saveButton = event.target.closest('.save-guide');
    if (saveButton) {
        event.stopPropagation();
        toggleSavedGuide(saveButton.dataset.product, saveButton);
        return;
    }

    const card = event.target.closest('.product');
    if (card?.dataset.product) {
        openGuideModal(card.dataset.product, 'catalog');
    }
});

savedGuidesList.addEventListener('click', event => {
    const openButton = event.target.closest('[data-open-guide]');
    if (openButton) {
        const key = openButton.dataset.openGuide;
        closeAccountDialog();
        openGuideModal(key, 'saved_guides');
        return;
    }

    const removeButton = event.target.closest('[data-remove-guide]');
    if (removeButton) {
        toggleSavedGuide(removeButton.dataset.removeGuide, removeButton);
    }
});

// In-Page Guide Modal
const guideModal = document.getElementById('guideModal');
const modalCategory = document.getElementById('modalCategory');
const modalTitle = document.getElementById('modalTitle');
const modalDifficulty = document.getElementById('modalDifficulty');
const modalBody = document.getElementById('modalBody');
const modalClose = document.getElementById('modalClose');
const modalDoneBtn = document.getElementById('modalDoneBtn');
const modalSaveBtn = document.getElementById('modalSaveBtn');

function renderYouTubeSection(device) {
    if (!device.youtubeLinks || device.youtubeLinks.length === 0) {
        return '<p class="modal-empty">No YouTube links are available for this device yet.</p>';
    }
    return `<div class="modal-links">${device.youtubeLinks.map(([title, rawUrl]) => {
        const safeUrl = getYouTubeUrl(rawUrl) || '#';
        return `<a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">${esc(title)} <svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-play"></use></svg></a>`;
    }).join('')}</div>`;
}

function renderGuideModalContent(device) {
    modalCategory.textContent = device.category;
    modalTitle.textContent = device.name;
    modalDifficulty.textContent = device.difficulty;
    modalDifficulty.className = `repair-badge ${device.badgeClass || ''}`;

    const shopsHtml = device.shops.map(([name, rawUrl]) => {
        const safeUrl = getSafeUrl(rawUrl) || '#';
        return `<a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">${esc(name)} <svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-external"></use></svg></a>`;
    }).join('');

    modalBody.innerHTML = `
        <p class="modal-lead">${esc(device.description)}</p>
        <div class="modal-meta">
            <span class="meta-tag">
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-clock"></use></svg>
                ${esc(device.estimatedTime || 'Varies')}
            </span>
            <span class="meta-tag">
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-guide"></use></svg>
                ${esc(String(device.guideCount || 1))} guide${device.guideCount === 1 ? '' : 's'}
            </span>
        </div>
        <section class="modal-section">
            <h3>Key repair considerations</h3>
            <ul>${device.checks.map(step => `<li>${esc(step)}</li>`).join('')}</ul>
        </section>
        <section class="modal-section" id="modalYoutubeSection">
            <h3>Video tutorials</h3>
            <div id="modalYoutubeLinks">${renderYouTubeSection(device)}</div>
        </section>
        <section class="modal-section">
            <h3>Parts, tools &amp; official support</h3>
            <div class="modal-links">${shopsHtml}</div>
        </section>
    `;
}

async function openGuideModal(pKey, source) {
    const device = details[pKey];
    if (!device) return;

    window.posthog?.capture('guide_opened', {
        device_key: pKey,
        difficulty: device.difficulty,
        source
    });

    openModalDeviceKey = pKey;
    renderGuideModalContent(device);
    renderSavedGuides();

    if (typeof guideModal.showModal === 'function') {
        if (!guideModal.open) guideModal.showModal();
    } else {
        guideModal.setAttribute('open', '');
    }

    if (getApiKey() && !fetchedYouTubeKeys.has(pKey)) {
        const liveVideos = await fetchYouTubeVideos(pKey, device.name);
        if (liveVideos.length > 0) {
            mergeYouTubeLinks(device.youtubeLinks, liveVideos);
            if (openModalDeviceKey === pKey) {
                const container = document.getElementById('modalYoutubeLinks');
                if (container) container.innerHTML = renderYouTubeSection(device);
            }
        }
    }
}

function closeGuideModal() {
    openModalDeviceKey = null;
    if (typeof guideModal.close === 'function' && guideModal.open) {
        guideModal.close();
    } else {
        guideModal.removeAttribute('open');
    }
}

modalBody.addEventListener('click', event => {
    const link = event.target.closest('.modal-links a');
    if (!link || !openModalDeviceKey) return;
    const properties = { device_key: openModalDeviceKey, link_url: link.href };
    if (link.closest('#modalYoutubeLinks')) {
        window.posthog?.capture('repair_video_opened', properties);
    } else {
        window.posthog?.capture('parts_store_link_clicked', properties);
    }
});

modalClose.addEventListener('click', closeGuideModal);
modalDoneBtn.addEventListener('click', closeGuideModal);
modalSaveBtn.addEventListener('click', () => {
    if (openModalDeviceKey) {
        toggleSavedGuide(openModalDeviceKey, modalSaveBtn);
    }
});

guideModal.addEventListener('click', event => {
    if (event.target === guideModal) {
        closeGuideModal();
    }
});

guideModal.addEventListener('close', () => {
    openModalDeviceKey = null;
});

// Troubleshooting Assistant
const deviceNotes = {
    console: 'For home consoles, check official network status pages and airflow vents before attempting recovery resets.',
    handheld: 'For handheld consoles, test both docked and handheld modes to isolate screen vs dock/charger faults.',
    phone: 'For phones, check the manufacturer support guide and back up important data before updates or resets.',
    tablet: 'For tablets, test a high-wattage charger/cable and force-restart before assuming a display failure.',
    laptop: 'For computers, save your work and avoid BIOS/firmware changes unless the manufacturer recommends them.',
    audio: 'For audio gear, check the selected output, clean charging contacts, and reset Bluetooth pairing.',
    gpu: 'For graphics cards, do not open the card or power supply. Check driver guidance and seated PCIe power cables.',
    controller: 'For controllers and keyboards, check pairing mode, cable/battery level, and firmware updates.',
    other: 'Use the exact model number to find the manufacturer’s official support steps.'
};

document.getElementById('troubleForm').addEventListener('submit', e => {
    e.preventDefault();
    const deviceSelect = document.getElementById('device');
    const symptomSelect = document.getElementById('symptom');
    const d = deviceSelect.value;
    const s = symptomSelect.value;
    const notes = document.getElementById('notes').value.trim();
    const f = fixes[s];
    if (!d || !f) {
        (!d ? deviceSelect : symptomSelect).focus();
        return;
    }
    const result = document.getElementById('solution');
    result.innerHTML = `<h4>${esc(f.title)}</h4><p><strong>Device:</strong> ${esc(deviceSelect.selectedOptions[0].text)}</p><ol>${f.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol><p><strong>Device-specific note:</strong> ${esc(deviceNotes[d] || deviceNotes.other)}</p><p class="caution"><strong>Stop if:</strong> ${esc(f.caution)}</p>${notes ? `<p><strong>Your notes:</strong> ${esc(notes)}</p>` : ''}<p>If these checks do not help, record the exact model and any error code, then contact the manufacturer's support team or a qualified repair professional.</p>`;
    result.style.display = 'block';
    window.posthog?.capture('troubleshooting_checks_viewed', {
        device_type: d,
        symptom: s,
        has_notes: Boolean(notes)
    });
    result.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' });
});

// Mobile Navigation Toggle
const menu = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
const menuScrim = document.getElementById('menuScrim');
let menuOpen = false;

function isMenuOpen() {
    return menuOpen;
}

function setMenuOpen(open, options = {}) {
    if (!menu || !nav) return;
    const { focusMenu = false } = options;
    menuOpen = Boolean(open);
    nav.classList.toggle('open', menuOpen);
    menu.setAttribute('aria-expanded', String(menuOpen));
    menu.setAttribute('aria-label', menuOpen ? 'Close navigation menu' : 'Open navigation menu');
    const menuLabel = menu.querySelector('.menu-label');
    if (menuLabel) menuLabel.textContent = menuOpen ? 'Close' : 'Menu';
    if (menuScrim) menuScrim.hidden = !menuOpen;
    document.documentElement.classList.toggle('menu-open', menuOpen);
    document.body.classList.toggle('menu-open', menuOpen);

    [document.getElementById('main'), document.querySelector('footer'), document.querySelector('.skip')].forEach(el => {
        if (el) el.inert = menuOpen;
    });

    if (menuOpen) {
        const firstLink = nav.querySelector('a[href]');
        if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (focusMenu) {
        menu.focus({ preventScroll: true });
    }
}

if (menu && nav) {
    const topbar = menu.closest('.topbar') || document.querySelector('.topbar');

    menu.addEventListener('click', () => {
        setMenuOpen(!isMenuOpen());
    });

    if (menuScrim) {
        menuScrim.addEventListener('click', () => {
            setMenuOpen(false, { focusMenu: true });
        });
    }

    nav.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link) return;
        if (link.hasAttribute('data-open-account')) return;
        setMenuOpen(false);
    });

    if (topbar) {
        topbar.addEventListener('click', event => {
            if (!isMenuOpen()) return;
            const control = event.target.closest('a, button');
            if (!control) return;
            if (control === menu || control === document.getElementById('themeToggle')) return;
            if (control.closest('#nav')) return;
            setMenuOpen(false);
        });

        topbar.addEventListener('keydown', event => {
            if (event.key !== 'Tab' || !isMenuOpen()) return;
            const focusables = [...topbar.querySelectorAll('a[href], button:not([disabled])')]
                .filter(el => el.getClientRects().length > 0);
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (event.shiftKey) {
                if (document.activeElement === first || !topbar.contains(document.activeElement)) {
                    event.preventDefault();
                    last.focus();
                }
            } else if (document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });
    }

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && isMenuOpen()) {
            event.preventDefault();
            setMenuOpen(false, { focusMenu: true });
        }
    });

    const desktopNav = window.matchMedia('(min-width: 1000px)');
    const closeOnDesktop = event => {
        if (event.matches) setMenuOpen(false);
    };
    if (desktopNav.addEventListener) desktopNav.addEventListener('change', closeOnDesktop);
    else if (desktopNav.addListener) desktopNav.addListener(closeOnDesktop);
}

// Start core UI first; load the optional Firebase account module in the background.
setAuthButtonsBusy(false);
loadFirebase();

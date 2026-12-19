// Tema Değiştirici
function updateThemeIcons() {
    const isDark = document.documentElement.classList.contains('dark');
    document.getElementById('theme-toggle-dark-icon')?.classList.toggle('hidden', isDark);
    document.getElementById('theme-toggle-light-icon')?.classList.toggle('hidden', !isDark);
}

document.getElementById('theme-toggle')?.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('color-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    updateThemeIcons();
});
updateThemeIcons();

// Dil/Çeviri Menüsü Açma/Kapama
const langBtn = document.getElementById('lang-menu-btn');
const langDropdown = document.getElementById('lang-dropdown');

langBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    langDropdown.classList.toggle('hidden');
});

// Sayfada başka bir yere tıklandığında menüyü kapat
document.addEventListener('click', () => {
    if (langDropdown && !langDropdown.classList.contains('hidden')) {
        langDropdown.classList.add('hidden');
    }
});

// Mobil Kenar Çubuğu Açma/Kapama
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebar-overlay');
const toggleBtn = document.getElementById('sidebar-toggle');

function toggleSidebar() {
    sidebar.classList.toggle('-translate-x-full');
    overlay.classList.toggle('hidden');
}

toggleBtn?.addEventListener('click', toggleSidebar);
overlay?.addEventListener('click', toggleSidebar);

// İçindekiler linkine tıklanınca hedef bölümü aç
document.querySelectorAll('aside nav a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
        const targetId = link.getAttribute('href')?.slice(1);
        const details = document.getElementById(targetId || '')?.querySelector('details.wiki-details');
        if (details) details.open = true;
    });
});

// Arama İşlevi (Sayfa içi bölümleri bulma ve eşleşeni açma)
const searchInput = document.getElementById('wiki-search');
searchInput?.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase().trim();
    const sections = document.querySelectorAll('main section');
    sections.forEach(sec => {
        const details = sec.querySelector('details.wiki-details');
        if (term === '') {
            sec.style.opacity = '1';
            return;
        }
        const text = sec.innerText.toLowerCase();
        const matched = text.includes(term);
        sec.style.opacity = matched ? '1' : '0.3';
        if (matched && details) details.open = true;
    });
});

// Değerli Yurttaşlarımız (Alfabetik sıra)
const WIKI_CITIZENS = [
    'Ahmet Kaya',
    'Ali Nesin',
    'Besim Tibuk',
    'Enver Paşa',
    'Fevzi Çakmak',
    'Hasan Mezarcı',
    'Hüseyin Nihal Atsız',
    'İsmet Özel',
    'Kazım Karabekir',
    'Mehmet Akif Ersoy',
    'Ömer Seyfettin',
    'Rıza Nur',
    'Sabahattin Ali',
    'Sevan Nişanyan'
];

// İsteğe bağlı sabit görsel geçişleri (Vikipedi'de fotoğraf çıkmayan kişiler için)
const WIKI_IMAGE_OVERRIDES = {};

async function fetchWikiSummary(lang, title) {
    const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    return res.json();
}

async function renderWikiCitizens() {
    const container = document.getElementById('wiki-citizens-grid');
    if (!container) return;

    const sorted = [...WIKI_CITIZENS].sort((a, b) => a.localeCompare(b, 'tr'));

    for (const title of sorted) {
        const card = document.createElement('article');
        card.className = 'bg-subtle-light dark:bg-subtle-dark border border-border-light/40 dark:border-border-dark/40 rounded-lg p-4 flex gap-4 items-stretch h-full min-h-[144px]';
        card.innerHTML = `<div class="text-xs text-muted-light dark:text-muted-dark">${title} yükleniyor...</div>`;
        container.appendChild(card);

        try {
            const data = await fetchWikiSummary('tr', title);
            if (!data) throw new Error('Wiki fetch failed');

            let imgSrc = WIKI_IMAGE_OVERRIDES[title] || data.thumbnail?.source || null;

            // Türkçe Vikipedi'de fotoğraf yoksa İngilizce Vikipedi'den dene
            if (!imgSrc) {
                const enData = await fetchWikiSummary('en', title);
                imgSrc = enData?.thumbnail?.source || null;
            }

            if (!imgSrc) {
                imgSrc = 'https://placehold.co/96x120/1a2332/eaecf0?text=Wiki';
            }

            const wikiUrl = data.content_urls?.desktop?.page || `https://tr.wikipedia.org/wiki/${encodeURIComponent(title)}`;
            const extract = data.extract || 'Özet bulunamadı.';

            card.innerHTML = `
                <img src="${imgSrc}" alt="${data.title}" class="w-20 h-24 rounded object-cover shrink-0 border border-border-light/30 dark:border-border-dark/30 self-center" onerror="this.src='https://placehold.co/96x120/1a2332/eaecf0?text=Wiki'">
                <div class="min-w-0 flex-1 flex flex-col">
                    <h3 class="font-bold text-sm truncate">${data.title}</h3>
                    <p class="text-xs text-muted-light dark:text-muted-dark mt-1.5 line-clamp-3 leading-relaxed">${extract}</p>
                    <a href="${wikiUrl}" target="_blank" rel="noopener noreferrer" class="wiki-link inline-block text-xs font-semibold mt-auto pt-2">Vikipedi'de aç →</a>
                </div>
            `;
        } catch {
            card.innerHTML = `
                <div class="text-xs text-muted-light dark:text-muted-dark flex items-center">
                    <span><b>${title}</b> verisi alınamadı.</span>
                    <a href="https://tr.wikipedia.org/wiki/${encodeURIComponent(title)}" target="_blank" rel="noopener noreferrer" class="wiki-link ml-1">Vikipedi →</a>
                </div>
            `;
        }
    }
}

renderWikiCitizens();

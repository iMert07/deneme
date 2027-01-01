let allWords = [];
let lastSelectedWord = null;
let currentRandomWord = null;
let isGreek = false;
let currentSelectedLetter = null;
let currentLetterPage = 0;
let sortConfig = { key: 'harf', direction: 'asc' }; 
let etySortConfig = { key: 'label', direction: 'asc' }; 

let activeOriginFilter = null;
let currentOriginPage = 0;

let activeTypeFilter = null; // "Fiil", "Canlı", "Renk", "Element"
let activeTypeTitle = null;  // "Fiiller", "Canlılar", "Renkler", "Elementler"
let currentTypePage = 0;

let isNavigatingFromHash = false;
let searchHistory = JSON.parse(localStorage.getItem('orum_history')) || [];

const PAGE_SIZE = 36;
const customAlphabet = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVXYZ".split("");
const latinToGreekMap = { "a":"Α","A":"Α", "b":"Β","B":"Β", "c":"J","C":"J", "ç":"C","Ç":"C", "d":"D","D":"D", "e":"Ε","E":"Ε", "f":"F","F":"F", "g":"G","G":"G", "ğ":"Γ","Ğ":"Γ", "h":"Η","H":"Η", "ı":"Ь","I":"Ь", "i":"Ͱ","İ":"Ͱ", "j":"Σ","J":"Σ", "k":"Κ","K":"Κ", "l":"L","L":"L", "m":"Μ","M":"Μ", "n":"Ν","N":"Ν", "o":"Q","O":"Q", "ö":"Ω","Ö":"Ω", "p":"Π","P":"Π", "r":"Ρ","R":"Ρ", "s":"S","S":"S", "ş":"Ш","Ş":"Ш", "t":"Τ","T":"Τ", "u":"U","U":"U", "ü":"Υ","Ü":"Υ", "v":"V","V":"V", "x":"Ψ","X":"Ψ", "y":"R","Y":"R", "z":"Ζ","Z":"Z" };

// ==================== ULUSLARARASI LATİNİZASYON TABLOSU ====================
// Türkçe Latin harflerin Orum üzerinden uluslararası Latin karşılıkları:
// Π=B (P->B), Ͱ=I (İ->I), Ь=I (I->I), Ω=O (Ö->O), Ш=W (Ş->W), Σ=W (J->W), Ψ=X (X->X), Γ=X (Ğ->X)
const ORUM_LATINIZATION_MAP = {
    'A': 'A', 'B': 'B', 'C': 'C', 'Ç': 'C', 'D': 'D',
    'E': 'E', 'F': 'F', 'G': 'G', 'Ğ': 'X', 'H': 'H',
    'I': 'I', 'İ': 'I', 'J': 'W', 'K': 'K', 'L': 'L',
    'M': 'M', 'N': 'N', 'O': 'O', 'Ö': 'O', 'P': 'B',
    'R': 'R', 'S': 'S', 'Ş': 'W', 'T': 'T', 'U': 'U',
    'Ü': 'U', 'V': 'V', 'X': 'X', 'Y': 'Y', 'Z': 'Z'
};

// Orum karakterinden doğrudan uluslararası Latin karşılığına:
const GREEK_TO_INTL_MAP = {
    'Α': 'A', 'Β': 'B', 'J': 'J', 'C': 'C', 'D': 'D',
    'Ε': 'E', 'F': 'F', 'G': 'G', 'Γ': 'X', 'Η': 'H',
    'Ь': 'I', 'Ͱ': 'I', 'Σ': 'W', 'Κ': 'K', 'L': 'L',
    'Μ': 'M', 'Ν': 'N', 'Q': 'Q', 'Ω': 'O', 'Π': 'B',
    'Ρ': 'R', 'S': 'S', 'Ш': 'W', 'Τ': 'T', 'U': 'U',
    'Υ': 'Y', 'V': 'V', 'Ψ': 'X', 'R': 'R', 'Ζ': 'Z'
};

function convertToIntlLatin(str) {
    if (!str) return "";
    return str.split('').map(ch => {
        const up = ch.toLocaleUpperCase('tr-TR');
        if (ORUM_LATINIZATION_MAP[up]) return ORUM_LATINIZATION_MAP[up];
        if (GREEK_TO_INTL_MAP[ch]) return GREEK_TO_INTL_MAP[ch];
        return ch;
    }).join('');
}

// Görsel / fonetik olarak kafa karıştırıcı benzer harf grupları
const CONFUSABLE_LETTERS = {
    'A': ['E', 'O', 'K', 'M'],
    'B': ['P', 'R', 'D', 'V'],
    'C': ['Ç', 'J', 'G', 'S'],
    'Ç': ['C', 'J', 'Ş', 'S'],
    'D': ['B', 'T', 'R', 'O'],
    'E': ['A', 'İ', 'F', 'L'],
    'F': ['E', 'P', 'V', 'H'],
    'G': ['Ğ', 'C', 'K', 'Q'],
    'Ğ': ['G', 'X', 'H', 'K'],
    'H': ['N', 'M', 'K', 'F'],
    'I': ['İ', 'L', 'T', 'E'],
    'İ': ['I', 'L', 'E', 'Y'],
    'J': ['Ş', 'C', 'Ç', 'Z'],
    'K': ['R', 'X', 'H', 'G'],
    'L': ['I', 'İ', 'T', 'E'],
    'M': ['N', 'H', 'W', 'B'],
    'N': ['M', 'H', 'R', 'İ'],
    'O': ['Ö', 'U', 'D', 'A'],
    'Ö': ['O', 'Ü', 'U', 'D'],
    'P': ['B', 'R', 'F', 'T'],
    'R': ['Y', 'P', 'B', 'K'],
    'S': ['Ş', 'Z', 'C', 'Ç'],
    'Ş': ['S', 'J', 'Ç', 'Z'],
    'T': ['D', 'I', 'L', 'P'],
    'U': ['Ü', 'O', 'Ö', 'V'],
    'Ü': ['Y', 'U', 'Ö', 'O'],
    'V': ['U', 'Ü', 'Y', 'B'],
    'X': ['Ğ', 'K', 'Y', 'Z'],
    'Y': ['Ü', 'R', 'V', 'İ'],
    'Z': ['S', 'Ş', 'N', 'J']
};

const translations = { 
    'tr': { 
        'title': 'Orum Dili', 
        'nav_learn': 'Öğren',
        'nav_stats': 'Harf Dağılımı', 
        'nav_ety': 'Köken Dağılımı',
        'nav_fiiller': 'Fiiller', 
        'nav_canlilar': 'Canlılar', 
        'nav_renkler': 'Renkler', 
        'nav_elementler': 'Elementler',
        'about_page_text': 'Çeviri', 
        'feedback_button_text': 'Geri Bildirim', 
        'search_placeholder': 'Kelime ara...', 
        'about_title': 'Hoş Geldiniz', 
        'about_text_1': 'Bu sözlük, Orum Diline ait kelimeleri ve kökenlerini keşfetmeniz için hazırlanmıştır. Bu dil, Anadolu Türkçesinin özleştirilmesiyle ve kolaylaştırılmasıyla ve ayrıca Azerbaycan Türkçesinden esintilerle oluşturulan yapay bir dildir. Amacım, dilimizin öz zenginliğini kanıtlamaktır. Ancak yapay etkiler görebileceğinizi de unutmayın.',
        'about_text_2': 'Herhangi bir geri bildiriminiz, öneriniz veya yeni sözcük ekleme isteğiniz varsa; lütfen yukarıdaki menüden "Geri Bildirim" butonunu kullanarak bana ulaşın. Katkılarınızla bu sözlüğü daha da zenginleştirebiliriz!',
        'feedback_title': 'Geri Bildirim', 
        'feedback_placeholder': 'Mesajınız...', 
        'feedback_cancel': 'İptal', 
        'feedback_send': 'Gönder', 
        'synonyms_title': 'Eş Anlamlılar', 
        'description_title': 'Açıklama', 
        'example_title': 'Örnek', 
        'etymology_title': 'Köken', 
        'no_result': 'Sonuç bulunamadı',
        'random_title': 'Keşfet',
        'feedback_contact_label': 'Size Nasıl Ulaşabilirim?',
        'feedback_contact_placeholder': 'İsteğe bağlı'
    } 
};

// ==================== URL YÖNLENDİRİCİ (SAYFA NUMARASI DESTEKLİ) ====================
function setRoute(hash) {
    if (isNavigatingFromHash) return;
    const targetHash = hash === '' ? '' : (hash.startsWith('#') ? hash : '#' + hash);
    if (window.location.hash !== targetHash) {
        if (targetHash === '') {
            window.history.pushState('', document.title, window.location.pathname + window.location.search);
        } else {
            window.location.hash = targetHash;
        }
    }
}

function handleRouteChange() {
    if (allWords.length === 0) return;

    isNavigatingFromHash = true;
    const rawHash = window.location.hash.replace(/^#/, '');
    const hash = decodeURIComponent(rawHash);
    const parts = hash.split('/');

    if (!hash || hash === 'ana-sayfa') {
        showPage('home', true);
    } else if (hash === 'ogren') {
        showLearnPage(true);
    } else if (hash === 'harf-dagilimi') {
        showStatsPage(true);
    } else if (hash === 'koken-dagilimi') {
        showEtyPage(true);
    } else if (parts[0] === 'fiiller') {
        const page = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        showTypeWordList('Fiil', 'Fiiller', page, true);
    } else if (parts[0] === 'canlilar') {
        const page = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        showTypeWordList('Canlı', 'Canlılar', page, true);
    } else if (parts[0] === 'renkler') {
        const page = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        showTypeWordList('Renk', 'Renkler', page, true);
    } else if (parts[0] === 'elementler') {
        const page = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        showTypeWordList('Element', 'Elementler', page, true);
    } else if (parts[0] === 'harf') {
        const letter = parts[1] || 'A';
        const page = parts[2] ? Math.max(0, parseInt(parts[2], 10) - 1) : 0;
        showKelimelerPage(letter, page, true);
    } else if (parts[0] === 'koken') {
        let originParts = parts.slice(1);
        let page = 0;
        if (originParts.length > 1 && /^\d+$/.test(originParts[originParts.length - 1])) {
            page = Math.max(0, parseInt(originParts.pop(), 10) - 1);
        }
        const originName = originParts.join('/');
        showEtymologyWordList(originName, page, true);
    } else {
        const found = allWords.find(w => normalizeString(w.Sözcük) === normalizeString(hash));
        if (found) {
            selectWord(found, found.Sözcük, true, null, true, true);
        } else {
            showPage('home', true);
        }
    }

    isNavigatingFromHash = false;
}

window.addEventListener('hashchange', handleRouteChange);

function showNotification(message, title = "Bilgilendirme") {
    const modal = document.getElementById('notificationModal');
    document.getElementById('notificationTitle').innerText = title;
    document.getElementById('notificationMessage').innerText = message;
    modal.classList.remove('hidden');
}

function closeNotification() {
    document.getElementById('notificationModal').classList.add('hidden');
}

function initButtons() {
    ['theme-toggle', 'alphabet-toggle'].forEach(id => {
        const btn = document.getElementById(id);
        if(btn) {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
        }
    });

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('color-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
        updateThemeIcons();
    });

    document.getElementById('alphabet-toggle')?.addEventListener('click', () => {
        isGreek = !isGreek;
        document.getElementById('alphabet-toggle-latin')?.classList.toggle('hidden', isGreek);
        document.getElementById('alphabet-toggle-cyrillic')?.classList.toggle('hidden', !isGreek);
        updateText(isGreek ? 'gr' : 'tr');
        calculateStats(); 
        renderRandomWord(false);

        const resultDiv = document.getElementById('result');
        if (lastSelectedWord && resultDiv && resultDiv.innerHTML.trim() !== "") {
            showResult(lastSelectedWord);
            return;
        }

        if (!document.getElementById('alphabet-section').classList.contains('hidden')) {
            if (activeOriginFilter) {
                showEtymologyWordList(activeOriginFilter, currentOriginPage, true);
            } else if (activeTypeFilter) {
                showTypeWordList(activeTypeFilter, activeTypeTitle, currentTypePage, true);
            } else if (currentSelectedLetter) {
                renderAlphabet();
                showLetterResults(currentSelectedLetter, currentLetterPage);
            }
        }
        if (!document.getElementById('stats-section')?.classList.contains('hidden')) renderAlphabetStats();
        if (!document.getElementById('ety-section')?.classList.contains('hidden')) renderEtymologyStats();
    });
    updateThemeIcons();
}

function updateThemeIcons() {
    const isDark = document.documentElement.classList.contains('dark');
    document.getElementById('theme-toggle-dark-icon')?.classList.toggle('hidden', isDark);
    document.getElementById('theme-toggle-light-icon')?.classList.toggle('hidden', !isDark);
}

function addToHistory(wordData, clickedText, subText = null) {
    searchHistory = searchHistory.filter(h => h.clickedText !== clickedText);
    searchHistory.unshift({ wordData, clickedText, subText });
    if (searchHistory.length > 12) searchHistory.pop();
    localStorage.setItem('orum_history', JSON.stringify(searchHistory));
}

function renderHistory() {
    const div = document.getElementById('suggestions');
    const cont = document.getElementById('suggestions-container');
    div.innerHTML = '';
    if (searchHistory.length === 0) return;
    searchHistory.forEach(item => {
        const d = document.createElement('div');
        d.className = 'suggestion cursor-pointer p-4 hover:bg-background-light dark:hover:bg-background-dark border-b border-subtle-light dark:border-subtle-dark last:border-b-0 select-none flex items-baseline gap-2 bg-transparent';
        const display = isGreek ? convertToGreek(item.clickedText) : item.clickedText;
        const subDisplay = item.subText ? (isGreek ? convertToGreek(item.subText) : item.subText) : '';
        d.innerHTML = `<span class="font-bold text-foreground-light dark:text-foreground-dark">${display}</span>${item.subText ? `<span class="opacity-50 ml-2 text-sm text-muted-light dark:text-muted-dark">${subDisplay}</span>` : ''}`;
        d.onclick = () => selectWord(item.wordData, item.clickedText, false, item.subText, true);
        div.appendChild(d);
    });
    cont.classList.remove('hidden');
}

function setupSearch() {
    const input = document.getElementById('searchInput');
    const container = document.getElementById('suggestions-container');

    input?.addEventListener('focus', () => { if (!input.value.trim()) renderHistory(); });

    input?.addEventListener('input', function () {
        const q = normalizeString(this.value.trim());
        if (!q) { renderHistory(); return; }
        const matches = allWords.filter(row => {
            const sozcuk = normalizeString(row.Sözcük || "");
            const bilimsel = normalizeString(row.Bilimsel || "");
            const esAnlam = normalizeString(row['Eş Anlamlılar'] || "");
            const synArray = esAnlam.split(',').map(s => s.trim());
            return sozcuk.startsWith(q) || bilimsel.startsWith(q) || synArray.some(s => s.startsWith(q));
        });
        displaySuggestions(matches, q);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.relative')) container.classList.add('hidden');
    });
}

function displaySuggestions(matches, q) {
    const div = document.getElementById('suggestions');
    const cont = document.getElementById('suggestions-container');
    div.innerHTML = '';
    if (matches.length === 0) { 
        div.innerHTML = `<div class="p-4 text-sm opacity-50 bg-transparent">Sonuç bulunamadı</div>`; 
        cont.classList.remove('hidden'); return; 
    }
    matches.slice(0, 15).forEach(m => {
        const d = document.createElement('div');
        d.className = 'suggestion cursor-pointer p-4 bg-transparent hover:bg-background-light dark:hover:bg-background-dark border-b border-subtle-light dark:border-subtle-dark last:border-b-0 select-none flex items-baseline gap-2';
        let displayMain = m.Sözcük;
        let displaySub = "";
        const sozcuk = normalizeString(m.Sözcük || "");
        const bilimsel = normalizeString(m.Bilimsel || "");
        if (!sozcuk.startsWith(q)) {
            if (bilimsel.startsWith(q)) {
                displayMain = m.Bilimsel; displaySub = m.Sözcük;
            } else {
                const foundSyn = m['Eş Anlamlılar']?.split(',').map(s => s.trim()).find(s => normalizeString(s).startsWith(q));
                if(foundSyn) { displayMain = foundSyn; displaySub = m.Sözcük; }
            }
        }
        const mainText = isGreek ? convertToGreek(displayMain) : displayMain;
        const subText = displaySub ? (isGreek ? convertToGreek(displaySub) : displaySub) : "";
        d.innerHTML = `<span class="font-bold text-foreground-light dark:text-foreground-dark">${mainText}</span>${subText ? `<span class="opacity-50 ml-2 text-sm text-muted-light dark:text-muted-dark">${subText}</span>` : ''}`;
        d.onclick = () => selectWord(m, displayMain, false, displaySub, true);
        div.appendChild(d);
    });
    cont.classList.remove('hidden');
}

function selectWord(wordData, pText, forceNoHistory = false, subText = null, fromSearch = false, fromHash = false) { 
    lastSelectedWord = wordData; 
    document.getElementById('searchInput').value = isGreek ? convertToGreek(pText) : pText; 
    document.getElementById('suggestions-container').classList.add('hidden'); 
    if (!forceNoHistory) addToHistory(wordData, pText, subText);
    if (fromSearch) {
        hideAllSections();
    } else {
        document.getElementById('welcome-box')?.classList.add('hidden');
        document.getElementById('random-word-card')?.classList.add('hidden');
        document.getElementById('stats-card')?.classList.add('hidden');
        document.getElementById('learn-section')?.classList.add('hidden');
    }
    showResult(wordData); 
    if (!fromHash) setRoute(encodeURIComponent(wordData.Sözcük));
    setTimeout(() => { document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100); 
}

function hideAllSections() {
    activeOriginFilter = null;
    activeTypeFilter = null;
    activeTypeTitle = null;
    currentSelectedLetter = null;
    ['welcome-box', 'random-word-card', 'stats-card', 'alphabet-section', 'stats-section', 'ety-section', 'learn-section'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
    const res = document.getElementById('result');
    if(res) res.innerHTML = '';
}

function showPage(pageId, fromHash = false) {
    hideAllSections();
    if (pageId === 'home') {
        document.getElementById('welcome-box').classList.remove('hidden');
        document.getElementById('random-word-card').classList.remove('hidden');
        document.getElementById('stats-card').classList.remove('hidden');
        document.getElementById('searchInput').value = '';
        renderRandomWord(false);
        if (!fromHash) setRoute('');
    }
}

function showKelimelerPage(letter = "A", page = 0, fromHash = false) { 
    hideAllSections(); 
    document.getElementById('alphabet-section').classList.remove('hidden'); 
    currentSelectedLetter = letter; 
    currentLetterPage = page;
    renderAlphabet(); 
    showLetterResults(letter, page); 
    if (!fromHash) {
        const pageSuffix = page > 0 ? '/' + (page + 1) : '';
        setRoute('harf/' + encodeURIComponent(letter) + pageSuffix);
    }
}

function showStatsPage(fromHash = false) { 
    hideAllSections(); 
    document.getElementById('stats-section').classList.remove('hidden'); 
    renderAlphabetStats(); 
    if (!fromHash) setRoute('harf-dagilimi');
}

function showEtyPage(fromHash = false) { 
    hideAllSections(); 
    document.getElementById('ety-section').classList.remove('hidden'); 
    renderEtymologyStats(); 
    if (!fromHash) setRoute('koken-dagilimi');
}

function showFiillerPage() { showTypeWordList("Fiil", "Fiiller", 0); }
function showCanlilarPage() { showTypeWordList("Canlı", "Canlılar", 0); }
function showRenklerPage() { showTypeWordList("Renk", "Renkler", 0); }
function showElementlerPage() { showTypeWordList("Element", "Elementler", 0); }

function showTypeWordList(targetType, titleName, page = 0, fromHash = false) {
    activeTypeFilter = targetType;
    activeTypeTitle = titleName;
    currentTypePage = page;
    activeOriginFilter = null;
    currentSelectedLetter = null;

    ['welcome-box', 'random-word-card', 'stats-card', 'stats-section', 'ety-section', 'learn-section'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
    const res = document.getElementById('result');
    if(res) res.innerHTML = '';

    const section = document.getElementById('alphabet-section');
    section.classList.remove('hidden');
    
    const list = document.getElementById('alphabet-list');
    if (list) {
        const labelText = isGreek ? convertToGreek(titleName) : titleName;
        const backText = isGreek ? convertToGreek("Geri Dön") : "Geri Dön";
        list.innerHTML = `<div class="col-span-full py-2 px-4 text-center font-bold text-primary text-lg flex flex-wrap items-center justify-center gap-4"><span>${labelText}</span><button onclick="showPage('home')" class="text-xs bg-muted-light/20 px-3 py-1 rounded-lg hover:bg-primary hover:text-white transition-colors">${backText}</button></div>`;
    }
    
    const resultsDiv = document.getElementById('letter-results'); 
    const pagDiv = document.getElementById('alphabet-pagination');
    resultsDiv.innerHTML = ""; 
    pagDiv.innerHTML = "";

    const filtered = allWords.filter(w => {
        if (!w.Sözcük || w.Sözcük.trim() === "") return false;
        const wordType = w.Tür ? w.Tür.trim() : "";
        return normalizeString(wordType).includes(normalizeString(targetType));
    }).sort((a,b) => a.Sözcük.localeCompare(b.Sözcük, 'tr'));

    const start = page * PAGE_SIZE; 
    const end = start + PAGE_SIZE;
    filtered.slice(start, end).forEach(item => {
        const b = document.createElement('button'); 
        b.className = "text-left p-3 rounded bg-white/5 border border-subtle-light dark:border-subtle-dark hover:border-primary transition-all truncate font-semibold text-sm select-none text-foreground-light dark:text-foreground-dark shadow-sm";
        b.innerText = isGreek ? convertToGreek(item.Sözcük) : item.Sözcük;
        b.onclick = () => selectWord(item, item.Sözcük, false, null, false); 
        resultsDiv.appendChild(b);
    });

    if (filtered.length > PAGE_SIZE) {
        pagDiv.classList.remove('hidden');
        for (let i = 0; i < Math.ceil(filtered.length / PAGE_SIZE); i++) {
            const pBtn = document.createElement('button'); 
            pBtn.className = `w-10 h-10 flex items-center justify-center rounded font-bold transition-all select-none ${i === page ? 'bg-primary text-white' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary/20'}`;
            pBtn.innerText = i + 1; 
            pBtn.onclick = () => { showTypeWordList(targetType, titleName, i); };
            pagDiv.appendChild(pBtn);
        }
    }

    const slugMap = {
        'Fiil': 'fiiller',
        'Canlı': 'canlilar',
        'Renk': 'renkler',
        'Element': 'elementler'
    };
    if (!fromHash) {
        const baseSlug = slugMap[targetType] || targetType.toLowerCase();
        const pageSuffix = page > 0 ? '/' + (page + 1) : '';
        setRoute(baseSlug + pageSuffix);
    }
}

function showResult(word) {
    const resultDiv = document.getElementById('result');
    const convert = (val) => isGreek ? convertToGreek(val) : val;

    let colorHex = "";
    const textToCheck = (word.Bilimsel || "") + " " + (word.Köken || "");
    const colorMatch = textToCheck.match(/#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})/);
    if (colorMatch) { colorHex = colorMatch[0]; }

    let bilimselText = word.Bilimsel || "";
    if (colorHex && bilimselText.trim().replace(/\//g, '') === colorHex.replace('#', '')) {
        bilimselText = "";
    }

    resultDiv.innerHTML = `
        <div class="bg-subtle-light dark:bg-subtle-dark rounded-lg sm:rounded-xl overflow-hidden shadow-md border border-subtle-light dark:border-subtle-dark mt-8 animate-fade-in">
            ${colorHex ? `<div class="w-full h-4" style="background-color: ${colorHex};" title="${colorHex}"></div>` : ''}
            <div class="p-4 sm:p-6">
                <div class="mb-5">
                    <h2 class="text-4xl font-bold text-primary">${convert(word.Sözcük)}</h2>
                    ${bilimselText ? `<p class="text-base text-muted-light dark:text-muted-dark opacity-70 mt-1">${bilimselText}</p>` : ''}
                    ${word.Tür ? `<p class="text-sm opacity-60 mt-0.5">${convert(word.Tür)}</p>` : ''}
                </div>
                <hr class="border-t border-subtle-light dark:border-subtle-dark my-5">
                <div class="space-y-6">
                    ${word.Açıklama ? `<div><h3 class="text-primary font-bold text-lg mb-1">Açıklama</h3><p class="text-base leading-relaxed">${convert(word.Açıklama)}</p></div>` : ''}
                    ${word.Köken ? `<div><h3 class="text-primary font-bold text-lg mb-1">Köken</h3><p class="text-base leading-relaxed">${convert(word.Köken)}</p></div>` : ''}
                    ${word.Örnek ? `<div><h3 class="text-primary font-bold text-lg mb-1">Örnek</h3><p class="text-base border-l-4 border-primary/40 pl-4 py-1">${convert(word.Örnek)}</p></div>` : ''}
                    ${word['Eş Anlamlılar'] ? `<div><h3 class="text-primary font-bold text-lg mb-1">Eş Anlamlılar</h3><p class="text-base">${convert(word['Eş Anlamlılar'])}</p></div>` : ''}
                </div>
            </div>
        </div>`;
}

function renderEtymologyStats() {
    const container = document.getElementById('ety-container'); if (!container) return;
    let etyMap = {}; let totalValidEntries = 0;
    
    allWords.forEach(w => {
        if (!w.Sözcük || w.Sözcük.trim() === "") return;
        totalValidEntries++;
        let origin = "Türkçe"; let etyText = w.Köken ? w.Köken.trim() : "";
        if (etyText !== "") {
            if (etyText.toLowerCase().includes("kökenli")) {
                let parts = etyText.split(/kökenli/i);
                origin = parts[parts.length - 1].trim() || parts[parts.length - 2].trim().split(" ").pop();
            } else { origin = etyText; }
            if (origin.toLowerCase() === "türkçe") origin = "Türkçe (Melez)";
        }
        etyMap[origin] = (etyMap[origin] || 0) + 1;
    });

    let etyData = Object.keys(etyMap).map(key => ({ label: key, count: etyMap[key], percent: (etyMap[key] / totalValidEntries * 100).toFixed(1) }));
    etyData.sort((a, b) => etySortConfig.key === 'label' ? (etySortConfig.direction === 'asc' ? a.label.localeCompare(b.label, 'tr') : b.label.localeCompare(a.label, 'tr')) : (etySortConfig.direction === 'asc' ? b.count - a.count : a.count - b.count));
    
    const t_dil = isGreek ? convertToGreek('Dil') : 'Dil';
    const t_adet = isGreek ? convertToGreek('Adet') : 'Adet';
    const t_oran = isGreek ? convertToGreek('Oran') : 'Oran';
    
    container.innerHTML = `<div class="col-span-full mb-8 flex justify-center items-center select-none"><div class="inline-flex items-center bg-subtle-light dark:bg-subtle-dark p-1.5 rounded-2xl border border-subtle-light dark:border-subtle-dark shadow-sm gap-2"><button onclick="setEtySort('label')" class="px-4 py-2 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${etySortConfig.key === 'label' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_dil}</button><button onclick="setEtySort('count')" class="px-4 py-2 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${etySortConfig.key === 'count' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_adet}</button><div class="h-8 w-[1px] bg-foreground-light/10 dark:bg-foreground-dark/10 mx-1"></div><button onclick="toggleEtyDirection()" class="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white shadow-md"><span class="text-xl font-bold">${etySortConfig.direction === 'asc' ? '↓' : '↑'}</span></button></div></div>`;
    
    etyData.forEach(item => {
        const box = document.createElement('div'); 
        box.className = "bg-subtle-light dark:bg-subtle-dark rounded-xl border border-subtle-light dark:border-subtle-dark overflow-hidden shadow-sm select-none hover:border-primary transition-all flex flex-col h-full cursor-pointer group";
        box.onclick = () => showEtymologyWordList(item.label, 0);
        box.innerHTML = `<div class="bg-primary/90 group-hover:bg-primary text-white text-center py-3 px-2 font-bold text-[13px] sm:text-sm leading-tight flex items-center justify-center min-h-[48px] transition-colors">${isGreek ? convertToGreek(item.label) : item.label}</div><div class="flex divide-x divide-subtle-light dark:divide-subtle-dark text-center mt-auto"><div class="flex-1 py-2 leading-tight"><p class="text-[9px] opacity-50 uppercase font-bold mb-0.5">${t_adet}</p><p class="text-base font-bold text-primary">${item.count}</p></div><div class="flex-1 py-2 leading-tight"><p class="text-[9px] opacity-50 uppercase font-bold mb-0.5">${t_oran}</p><p class="text-base font-bold">%${item.percent}</p></div></div>`;
        container.appendChild(box);
    });
}

function showEtymologyWordList(originName, page = 0, fromHash = false) {
    activeOriginFilter = originName;
    currentOriginPage = page;
    activeTypeFilter = null;
    activeTypeTitle = null;
    currentSelectedLetter = null;

    ['welcome-box', 'random-word-card', 'stats-card', 'stats-section', 'ety-section', 'learn-section'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
    const res = document.getElementById('result');
    if(res) res.innerHTML = '';

    const section = document.getElementById('alphabet-section');
    section.classList.remove('hidden');
    
    const list = document.getElementById('alphabet-list');
    if (list) {
        const labelText = isGreek ? convertToGreek("Köken: " + originName) : ("Köken: " + originName);
        const backText = isGreek ? convertToGreek("Geri Dön") : "Geri Dön";
        list.innerHTML = `<div class="col-span-full py-2 px-4 text-center font-bold text-primary text-lg flex flex-wrap items-center justify-center gap-4"><span>${labelText}</span><button onclick="showEtyPage()" class="text-xs bg-muted-light/20 px-3 py-1 rounded-lg hover:bg-primary hover:text-white transition-colors">${backText}</button></div>`;
    }
    
    const resultsDiv = document.getElementById('letter-results'); 
    const pagDiv = document.getElementById('alphabet-pagination');
    resultsDiv.innerHTML = ""; 
    pagDiv.innerHTML = "";

    const filtered = allWords.filter(w => {
        if (!w.Sözcük || w.Sözcük.trim() === "") return false;
        let origin = "Türkçe"; let etyText = w.Köken ? w.Köken.trim() : "";
        if (etyText !== "") {
            if (etyText.toLowerCase().includes("kökenli")) {
                let parts = etyText.split(/kökenli/i);
                origin = parts[parts.length - 1].trim() || parts[parts.length - 2].trim().split(" ").pop();
            } else { origin = etyText; }
            if (origin.toLowerCase() === "türkçe") origin = "Türkçe (Melez)";
        }
        return origin === originName;
    }).sort((a,b) => a.Sözcük.localeCompare(b.Sözcük, 'tr'));

    const start = page * PAGE_SIZE; 
    const end = start + PAGE_SIZE;
    filtered.slice(start, end).forEach(item => {
        const b = document.createElement('button'); 
        b.className = "text-left p-3 rounded bg-white/5 border border-subtle-light dark:border-subtle-dark hover:border-primary transition-all truncate font-semibold text-sm select-none text-foreground-light dark:text-foreground-dark shadow-sm";
        b.innerText = isGreek ? convertToGreek(item.Sözcük) : item.Sözcük;
        b.onclick = () => selectWord(item, item.Sözcük, false, null, false); 
        resultsDiv.appendChild(b);
    });

    if (filtered.length > PAGE_SIZE) {
        pagDiv.classList.remove('hidden');
        for (let i = 0; i < Math.ceil(filtered.length / PAGE_SIZE); i++) {
            const pBtn = document.createElement('button'); 
            pBtn.className = `w-10 h-10 flex items-center justify-center rounded font-bold transition-all select-none ${i === page ? 'bg-primary text-white' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary/20'}`;
            pBtn.innerText = i + 1; 
            pBtn.onclick = () => { showEtymologyWordList(originName, i); };
            pagDiv.appendChild(pBtn);
        }
    }

    if (!fromHash) {
        const pageSuffix = page > 0 ? '/' + (page + 1) : '';
        setRoute('koken/' + encodeURIComponent(originName) + pageSuffix);
    }
}

function setEtySort(key) { etySortConfig.key = key; renderEtymologyStats(); }
function toggleEtyDirection() { etySortConfig.direction = etySortConfig.direction === 'asc' ? 'desc' : 'asc'; renderEtymologyStats(); }

function renderAlphabetStats() {
    const container = document.getElementById('stats-container'); if (!container) return;
    let totalChars = 0; let totalEntries = 0;
    allWords.forEach(w => { if (w.Sözcük) { totalEntries++; totalChars += w.Sözcük.replace(/\s/g, '').length; } });
    
    let statsData = customAlphabet.filter(h => h !== " ").map(harf => {
        const startsWithCount = allWords.filter(w => w.Sözcük && normalizeString(w.Sözcük).startsWith(normalizeString(harf))).length;
        let totalOccurrence = 0; 
        allWords.forEach(w => { if (w.Sözcük) totalOccurrence += (normalizeString(w.Sözcük).split(normalizeString(harf)).length - 1); });
        return { harf, başta: startsWithCount, baştaPct: (startsWithCount / totalEntries * 100).toFixed(1), toplam: totalOccurrence, toplamPct: (totalOccurrence / totalChars * 100).toFixed(1) };
    });

    statsData.sort((a, b) => {
        let dirMultiplier = sortConfig.direction === 'asc' ? 1 : -1;
        if (sortConfig.key === 'harf') {
            return a.harf.localeCompare(b.harf, 'tr') * dirMultiplier;
        } else if (sortConfig.key === 'toplam') {
            if (b.toplam !== a.toplam) return (b.toplam - a.toplam) * dirMultiplier;
            if (b.başta !== a.başta) return (b.başta - a.başta) * dirMultiplier;
            return a.harf.localeCompare(b.harf, 'tr');
        } else if (sortConfig.key === 'başta') {
            if (b.başta !== a.başta) return (b.başta - a.başta) * dirMultiplier;
            if (b.toplam !== a.toplam) return (b.toplam - a.toplam) * dirMultiplier;
            return a.harf.localeCompare(b.harf, 'tr');
        }
        return 0;
    });

    const t_harf = isGreek ? convertToGreek('Harf') : 'Harf';
    const t_basta = isGreek ? convertToGreek('Başta') : 'Başta';
    const t_toplam = isGreek ? convertToGreek('Toplam') : 'Toplam';
    
    container.innerHTML = `<div class="col-span-full mb-8 flex justify-center items-center select-none"><div class="inline-flex items-center bg-subtle-light dark:bg-subtle-dark p-1.5 rounded-2xl border border-subtle-light dark:border-subtle-dark shadow-sm gap-2"><div class="flex gap-1"><button onclick="setSortKey('harf')" class="px-4 py-2 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${sortConfig.key === 'harf' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_harf}</button><button onclick="setSortKey('başta')" class="px-4 py-2 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${sortConfig.key === 'başta' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_basta}</button><button onclick="setSortKey('toplam')" class="px-4 py-2 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${sortConfig.key === 'toplam' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_toplam}</button></div><div class="h-8 w-[1px] bg-foreground-light/10 dark:bg-foreground-dark/10 mx-1"></div><button onclick="toggleSortDirection()" class="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white shadow-md"><span class="text-xl font-bold">${sortConfig.direction === 'asc' ? '↓' : '↑'}</span></button></div></div>`;
    
    statsData.forEach(item => {
        const box = document.createElement('div'); 
        box.className = "bg-subtle-light dark:bg-subtle-dark rounded-xl border border-subtle-light dark:border-subtle-dark overflow-hidden shadow-sm select-none hover:border-primary transition-all flex flex-col h-full cursor-pointer group";
        box.onclick = () => showKelimelerPage(item.harf, 0);
        box.innerHTML = `<div class="bg-primary group-hover:opacity-90 text-white text-center py-2 font-bold text-xl transition-opacity">${isGreek ? convertToGreek(item.harf) : item.harf}</div><div class="flex divide-x divide-subtle-light dark:divide-subtle-dark text-center"><div class="flex-1 py-3 leading-tight"><p class="text-[10px] opacity-50 uppercase font-bold mb-1">${t_basta}</p><p class="text-lg font-bold text-primary">${item.başta}</p><p class="text-[11px] opacity-70 mt-0.5">%${item.baştaPct}</p></div><div class="flex-1 py-3 leading-tight"><p class="text-[10px] opacity-50 uppercase font-bold mb-1">${t_toplam}</p><p class="text-lg font-bold">${item.toplam}</p><p class="text-[11px] opacity-70 mt-0.5">%${item.toplamPct}</p></div></div>`;
        container.appendChild(box);
    });
}
function setSortKey(k) { sortConfig.key = k; renderAlphabetStats(); }
function toggleSortDirection() { sortConfig.direction = sortConfig.direction === 'asc' ? 'desc' : 'asc'; renderAlphabetStats(); }

function renderAlphabet() {
    const list = document.getElementById('alphabet-list'); if (!list) return;
    list.innerHTML = ""; list.className = "grid grid-cols-5 md:grid-cols-10 gap-2 justify-items-center";
    customAlphabet.forEach(harf => {
        if(harf === " ") return;
        const btn = document.createElement('button');
        const isActive = currentSelectedLetter === harf;
        btn.className = `w-10 h-10 flex items-center justify-center font-bold rounded transition-all select-none ${isActive ? 'bg-primary text-white shadow-md scale-110' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary hover:text-white'}`;
        btn.innerText = isGreek ? convertToGreek(harf) : harf;
        btn.onclick = () => { 
            currentSelectedLetter = harf; 
            currentLetterPage = 0;
            document.getElementById('result').innerHTML = ''; 
            setRoute('harf/' + encodeURIComponent(harf));
            renderAlphabet(); 
            showLetterResults(harf, 0); 
        };
        list.appendChild(btn);
    });
}

function showLetterResults(harf, page, showAll = false) {
    currentLetterPage = page;
    const resultsDiv = document.getElementById('letter-results'); const pagDiv = document.getElementById('alphabet-pagination');
    resultsDiv.innerHTML = ""; pagDiv.innerHTML = "";
    const filtered = allWords.filter(w => w.Sözcük && normalizeString(w.Sözcük).startsWith(normalizeString(harf))).sort((a,b) => a.Sözcük.localeCompare(b.Sözcük, 'tr'));
    const start = page * PAGE_SIZE; const end = showAll ? filtered.length : start + PAGE_SIZE;
    filtered.slice(start, end).forEach(item => {
        const b = document.createElement('button'); b.className = "text-left p-3 rounded bg-white/5 border border-subtle-light dark:border-subtle-dark hover:border-primary transition-all truncate font-semibold text-sm select-none text-foreground-light dark:text-foreground-dark shadow-sm";
        b.innerText = isGreek ? convertToGreek(item.Sözcük) : item.Sözcük;
        b.onclick = () => selectWord(item, item.Sözcük, false, null, false); 
        resultsDiv.appendChild(b);
    });
    if (filtered.length > 0) {
        pagDiv.classList.remove('hidden');
        if (!showAll && filtered.length > PAGE_SIZE) {
            for (let i = 0; i < Math.ceil(filtered.length / PAGE_SIZE); i++) {
                const pBtn = document.createElement('button'); pBtn.className = `w-10 h-10 flex items-center justify-center rounded font-bold transition-all select-none ${i === page ? 'bg-primary text-white' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary/20'}`;
                pBtn.innerText = i + 1; 
                pBtn.onclick = () => { 
                    const pageSuffix = i > 0 ? '/' + (i + 1) : '';
                    setRoute('harf/' + encodeURIComponent(harf) + pageSuffix);
                    showLetterResults(harf, i); 
                };
                pagDiv.appendChild(pBtn);
            }
        }
    }
}

function toggleFeedbackForm() { 
    const modal = document.getElementById('feedbackModal');
    modal.classList.toggle('hidden');
    const messageInput = document.getElementById('feedback-message');
    const contactInput = document.getElementById('feedback-contact');
    if (!modal.classList.contains('hidden')) {
        messageInput.value = ''; contactInput.value = '';
        messageInput.placeholder = isGreek ? convertToGreek("Mesajınız...") : "Mesajınız...";
        contactInput.placeholder = isGreek ? convertToGreek("İsteğe bağlı") : "İsteğe bağlı";
    }
}

function submitFeedback() {
    const message = document.getElementById('feedback-message').value.trim();
    const contact = document.getElementById('feedback-contact').value.trim();
    const scriptURL = 'https://script.google.com/macros/s/AKfycbww1GhijmHLc81d6-K7lp6muodrlxk_PKm71S1inisYwZ_sAPgBj5l5iondTPTShZnV/exec';
    if (!message) { showNotification("Lütfen bir mesaj yazın.", "Uyarı"); return; }

    const btn = document.getElementById('feedback-submit-btn');
    btn.disabled = true; btn.innerText = "Gönderiliyor...";

    const params = new URLSearchParams();
    params.append('message', message);
    params.append('contact', "'" + contact);

    fetch(scriptURL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: params.toString() })
    .then(() => { showNotification("Geri bildiriminiz başarıyla iletildi. Teşekkür ederiz!", "Başarılı"); toggleFeedbackForm(); })
    .catch(() => { showNotification("Bir sorun oluştu, lütfen daha sonra tekrar deneyiniz.", "Hata"); })
    .finally(() => { btn.disabled = false; btn.innerText = "Gönder"; });
}

function renderRandomWord(pickNew = true) {
    const validWords = allWords.filter(w => w.Sözcük && w.Sözcük.trim() !== "" && w.Açıklama && w.Açıklama.trim() !== "");
    if (validWords.length === 0) return;
    if (pickNew || !currentRandomWord) { currentRandomWord = validWords[Math.floor(Math.random() * validWords.length)]; }
    const card = document.getElementById('random-word-card');
    const titleEl = document.getElementById('random-word-title');
    const descEl = document.getElementById('random-word-desc');
    if (!card || !titleEl || !descEl) return;
    titleEl.textContent = isGreek ? convertToGreek(currentRandomWord.Sözcük) : currentRandomWord.Sözcük;
    descEl.textContent = isGreek ? convertToGreek(currentRandomWord.Açıklama) : currentRandomWord.Açıklama;
    card.onclick = () => selectWord(currentRandomWord, currentRandomWord.Sözcük, false, null, false);
}

function calculateStats() {
    const s = document.getElementById('stats-sentence'); if (!s) return;
    const valid = allWords.filter(r => r.Sözcük && r.Sözcük.trim() !== "");
    const eCount = valid.length; let tWord = 0;
    valid.forEach(r => { tWord += 1; if (r['Eş Anlamlılar']) tWord += r['Eş Anlamlılar'].split(',').filter(x => x.trim() !== '').length; });
    let sent = `Şu an bu sözlükte ${eCount} madde altında toplam ${tWord} kelime bulunmaktadır.`;
    if (isGreek) sent = convertToGreek(sent);
    s.innerHTML = sent.replace(eCount, `<span class="text-primary font-bold">${eCount}</span>`).replace(tWord, `<span class="text-primary font-bold">${tWord}</span>`);
}

function normalizeString(str) { return str ? str.toLocaleLowerCase('tr-TR') : ''; }
function convertToGreek(str) { if(!str) return ""; return str.split('').map(char => latinToGreekMap[char] || char).join(''); }

function updateText(lang) { 
    document.querySelectorAll('[data-key]').forEach(el => { 
        const key = el.getAttribute('data-key'); 
        if (translations['tr'][key]) { 
            let f = translations['tr'][key]; 
            if (lang === 'gr') f = convertToGreek(f); 
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = f; 
            else el.textContent = f; 
        } 
    }); 
    calculateStats(); 
}

function toggleMobileMenu() { document.getElementById('mobile-menu').classList.toggle('hidden'); }

// ==================== ORUM DİLİ ÖĞRENME OYUNU ====================
const ORUM_GAME_KEY = 'orum_learn_v3_state';
let learnState = JSON.parse(localStorage.getItem(ORUM_GAME_KEY)) || {
    xp: 0,
    coins: 0,
    unlockedStep: 1,
    completedKeys: []
};

function saveLearnState() {
    localStorage.setItem(ORUM_GAME_KEY, JSON.stringify(learnState));
}

const ORUM_PATH_NODES = [
    {
        key: '1', step: 1, icon: 'Ε', label: '1. E, L, A, K, İ, N', title: '1. Grup: E, L, A, K, İ, N',
        xp: 20, coins: 20, offset: '-translate-x-4 sm:-translate-x-8',
        type: 'letters', letters: ['E', 'L', 'A', 'K', 'İ', 'N']
    },
    {
        key: '2', step: 2, icon: 'Q', label: '2. O, M, U, T, Ü, Y', title: '2. Grup: O, M, U, T, Ü, Y',
        xp: 20, coins: 20, offset: 'translate-x-6 sm:translate-x-10',
        type: 'letters', letters: ['O', 'M', 'U', 'T', 'Ü', 'Y']
    },
    {
        key: '3', step: 3, icon: 'Ω', label: '3. Ö, R, I, D, S, B', title: '3. Grup: Ö, R, I, D, S, B',
        xp: 25, coins: 25, offset: '-translate-x-4 sm:-translate-x-8',
        type: 'letters', letters: ['Ö', 'R', 'I', 'D', 'S', 'B']
    },
    {
        key: '4', step: 4, icon: 'Ш', label: '4. Z, Ç, G, Ş, C, P', title: '4. Grup: Z, Ç, G, Ş, C, P',
        xp: 25, coins: 25, offset: 'translate-x-6 sm:translate-x-10',
        type: 'letters', letters: ['Z', 'Ç', 'G', 'Ş', 'C', 'P']
    },
    {
        key: '5', step: 5, icon: 'Ψ', label: '5. H, V, Ğ, F, J, X', title: '5. Grup: H, V, Ğ, F, J, X',
        xp: 30, coins: 30, offset: '-translate-x-2 sm:-translate-x-4',
        type: 'letters', letters: ['H', 'V', 'Ğ', 'F', 'J', 'X']
    },
    {
        key: '6', step: 6, icon: 'Π', label: '6. Latinizasyon (Harf)', title: '6. Ders: Uluslararası Latinizasyon',
        xp: 35, coins: 40, offset: 'translate-x-4 sm:translate-x-8',
        type: 'latinization'
    },
    {
        key: '7', step: 7, icon: 'Α', label: '7. Orum Testi', title: 'Orum Testi (Madde Başları)',
        xp: 35, coins: 35, offset: '-translate-x-4 sm:-translate-x-8',
        type: 'orum_words'
    },
    {
        key: '8', step: 8, icon: 'W', label: '8. Latinizasyon Testi', title: 'Latinizasyon Testi (Geniş Havuz)',
        xp: 40, coins: 40, offset: 'translate-x-4 sm:translate-x-8',
        type: 'word_latinization'
    },
    {
        key: '9', step: 9, icon: '★', label: '9. Karışık Test', title: 'Anlam & Eş Anlamlılar Testi',
        xp: 45, coins: 50, offset: 'translate-x-0',
        type: 'mixed_meaning_syn'
    }
];

function showLearnPage(fromHash = false) {
    hideAllSections();
    document.getElementById('learn-section')?.classList.remove('hidden');

    // Öğrenme kısmındaki Alfabe Rehberi ve Sınırsız Kelime Pratiği başlıklarını gizle
    document.getElementById('alphabet-guide-panel')?.classList.add('hidden');
    document.querySelectorAll('#learn-section button').forEach(btn => {
        const txt = (btn.textContent || '').toLocaleLowerCase('tr-TR');
        if (txt.includes('alfabe rehberi') || txt.includes('sınırsız')) {
            btn.classList.add('hidden');
        }
    });

    syncLearnUI();
    renderOrumPath();
    if (!fromHash) setRoute('ogren');
}

function syncLearnUI() {
    const xpEl = document.getElementById('learn-xp');
    const coinsEl = document.getElementById('learn-coins');
    if (xpEl) xpEl.textContent = learnState.xp;
    if (coinsEl) coinsEl.textContent = learnState.coins;
}

function renderOrumPath() {
    const container = document.getElementById('orum-path-container');
    if (!container) return;
    container.innerHTML = '';

    ORUM_PATH_NODES.forEach(node => {
        const isCompleted = learnState.completedKeys.includes(node.key);
        const isUnlocked = node.step <= learnState.unlockedStep;
        const isCurrent = isUnlocked && !isCompleted;

        const wrap = document.createElement('div');
        wrap.className = `flex flex-col items-center gap-1.5 ${node.offset}`;

        if (isCurrent) {
            wrap.innerHTML += `<div class="px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-bold uppercase tracking-wider mb-1">Başla</div>`;
        }

        const btn = document.createElement('button');
        let style = 'bg-subtle-light dark:bg-subtle-dark text-muted-light dark:text-muted-dark border-subtle-light dark:border-subtle-dark';
        if (isCompleted) {
            style = 'bg-green-600 text-white border-green-800';
        } else if (isCurrent) {
            style = 'bg-primary text-white border-[#0d73a8] ring-4 ring-primary/25';
        }

        btn.className = `${isCurrent ? 'w-24 h-24 text-3xl' : 'w-20 h-20 text-2xl'} rounded-full border-b-4 font-bold flex items-center justify-center relative hover:scale-105 active:translate-y-0.5 transition-all cursor-pointer shadow-md ${style}`;
        btn.innerHTML = node.icon + (isCompleted ? `<span class="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white text-green-600 text-sm font-bold flex items-center justify-center border shadow">✓</span>` : '');

        btn.onclick = () => {
            if (!isUnlocked) {
                showNotification("Bu adımı açmak için önceki dersleri tamamlamalısın.", "Kilitli");
                return;
            }
            openOrumQuiz(node);
        };

        const lbl = document.createElement('span');
        lbl.className = 'text-xs font-bold text-muted-light dark:text-muted-dark';
        lbl.textContent = node.label;

        wrap.appendChild(btn);
        wrap.appendChild(lbl);
        container.appendChild(wrap);
    });
}

function resetLearnProgress() {
    localStorage.removeItem(ORUM_GAME_KEY);
    learnState = { xp: 0, coins: 0, unlockedStep: 1, completedKeys: [] };
    syncLearnUI();
    renderOrumPath();
    showNotification("Oyun ilerlemesi sıfırlandı.", "Bilgi");
}

function shuffleArr(arr) {
    return arr.slice().sort(() => Math.random() - 0.5);
}

// Benzer/yanıltıcı çeldirici seçici
function pickConfusableDistractors(targetLat, pool) {
    const preferred = (CONFUSABLE_LETTERS[targetLat] || []).filter(l => l !== targetLat);
    const chosen = shuffleArr(preferred).slice(0, 3);
    if (chosen.length < 3) {
        const rest = shuffleArr(pool.filter(l => l !== targetLat && !chosen.includes(l)));
        while (chosen.length < 3 && rest.length > 0) chosen.push(rest.pop());
    }
    return chosen;
}

function shortMeaning(text, maxLen = 58) {
    if (!text) return "";
    const firstPart = text.split(/[.;]/)[0].trim();
    const base = firstPart.length >= 8 ? firstPart : text.trim();
    return base.length > maxLen ? base.slice(0, maxLen - 3).trim() + "..." : base;
}

// Madde başları + eş anlamlılardan oluşan geniş kelime havuzu
function getExtendedWordPool() {
    const set = new Set();
    allWords.forEach(w => {
        if (w.Sözcük && w.Sözcük.trim().length > 1) set.add(w.Sözcük.trim());
        if (w['Eş Anlamlılar']) {
            w['Eş Anlamlılar'].split(',').forEach(s => {
                const cleaned = s.trim();
                if (cleaned.length > 1) set.add(cleaned);
            });
        }
    });
    return [...set];
}

function generateQuestionsForNode(node) {
    const headwords = allWords
        .map(w => w.Sözcük ? w.Sözcük.trim() : '')
        .filter(s => s.length > 1);
    const allOrumLetters = Object.keys(ORUM_LATINIZATION_MAP);

    // 1–5. Dersler: Harf Eşleştirme (benzer/yanıltıcı şıklar dahil)
    if (node.type === 'letters') {
        return shuffleArr(node.letters).map(lat => {
            const gr = latinToGreekMap[lat] || lat;
            const distractors = pickConfusableDistractors(lat, allOrumLetters);
            const toLatin = Math.random() > 0.5;
            const opts = shuffleArr([lat, ...distractors]).map(o => ({
                label: toLatin ? o : (latinToGreekMap[o] || o),
                val: o
            }));
            return {
                q: toLatin ? 'Bu Orum harfinin Türkçe Latin karşılığı nedir?' : `"${lat}" harfinin Orum alfabesindeki karşılığı hangisidir?`,
                prompt: toLatin ? gr : lat,
                opts,
                ans: lat,
                note: `${lat} ↔ ${gr}`
            };
        });
    }

    // 6. Ders: Tekil Harf Latinizasyonu
    if (node.type === 'latinization') {
        const pool = shuffleArr(allOrumLetters).slice(0, 6);
        const allLatValues = [...new Set(Object.values(ORUM_LATINIZATION_MAP))];
        return pool.map(lat => {
            const gr = latinToGreekMap[lat] || lat;
            const targetLat = ORUM_LATINIZATION_MAP[lat];
            const confVals = (CONFUSABLE_LETTERS[lat] || [])
                .map(c => ORUM_LATINIZATION_MAP[c])
                .filter(v => v && v !== targetLat);
            const distractors = [...new Set(confVals)].slice(0, 3);
            if (distractors.length < 3) {
                const rest = shuffleArr(allLatValues.filter(v => v !== targetLat && !distractors.includes(v)));
                while (distractors.length < 3 && rest.length > 0) distractors.push(rest.pop());
            }
            const opts = shuffleArr([targetLat, ...distractors]).map(v => ({
                label: v,
                val: v
            }));
            return {
                q: 'Bu Orum harfinin uluslararası Latinizasyon karşılığı nedir?',
                prompt: gr,
                opts,
                ans: targetLat,
                note: `${gr} → ${targetLat}`
            };
        });
    }

    // 7. Ders: Orum Testi (yalnızca madde başları, Latin <-> Orum karşılıklı, okunuşsuz)
    if (node.type === 'orum_words') {
        if (headwords.length < 4) return [];
        return shuffleArr(headwords).slice(0, 5).map(target => {
            const distractors = shuffleArr(headwords.filter(w => w !== target)).slice(0, 3);
            const toLatin = Math.random() > 0.5;
            const opts = shuffleArr([target, ...distractors]).map(w => ({
                label: toLatin ? w : convertToGreek(w),
                val: w
            }));
            return {
                q: toLatin ? 'Bu Orum kelimesinin Türkçe Latin yazılışı hangisidir?' : 'Bu kelimenin Orum alfabesiyle yazılışı hangisidir?',
                prompt: toLatin ? convertToGreek(target) : target,
                opts,
                ans: target,
                note: `${convertToGreek(target)} ↔ ${target}`
            };
        });
    }

    // 8. Ders: Latinizasyon Testi (madde başları + eş anlamlılar havuzu)
    if (node.type === 'word_latinization') {
        const pool = getExtendedWordPool();
        if (pool.length < 4) return [];
        return shuffleArr(pool).slice(0, 5).map(target => {
            const targetIntl = convertToIntlLatin(target);
            const distractors = shuffleArr(pool.filter(w => convertToIntlLatin(w) !== targetIntl)).slice(0, 3);
            const showGreek = Math.random() > 0.5;
            const opts = shuffleArr([target, ...distractors]).map(w => {
                const intl = convertToIntlLatin(w);
                return { label: intl, val: intl };
            });
            return {
                q: 'Bu kelimenin uluslararası Latinizasyon karşılığı hangisidir?',
                prompt: showGreek ? convertToGreek(target) : target,
                opts,
                ans: targetIntl,
                note: `${showGreek ? convertToGreek(target) : target} → ${targetIntl}`
            };
        });
    }

    // 9. Ders: Karışık Test (Anlam eşleştirme + Eş anlamlı eşleştirme)
    const validMeaning = allWords.filter(w => w.Sözcük && w.Açıklama && w.Açıklama.trim().length > 5);
    const validSyn = allWords.filter(w => w.Sözcük && w['Eş Anlamlılar'] && w['Eş Anlamlılar'].trim().length > 1);
    const questions = [];

    for (let i = 0; i < 5; i++) {
        const useSyn = validSyn.length >= 4 && Math.random() > 0.5;
        if (useSyn) {
            const target = validSyn[Math.floor(Math.random() * validSyn.length)];
            const synList = target['Eş Anlamlılar'].split(',').map(s => s.trim()).filter(Boolean);
            const correctSyn = synList[Math.floor(Math.random() * synList.length)];
            const distractors = shuffleArr(validSyn.filter(w => w.Sözcük !== target.Sözcük))
                .slice(0, 3)
                .map(w => w['Eş Anlamlılar'].split(',')[0].trim());
            const opts = shuffleArr([correctSyn, ...distractors]).map(s => ({ label: s, val: s }));
            questions.push({
                q: 'Bu kelimenin eş anlamlısı hangisidir?',
                prompt: target.Sözcük,
                opts,
                ans: correctSyn,
                note: `${target.Sözcük} = ${correctSyn}`
            });
        } else if (validMeaning.length >= 4) {
            const target = validMeaning[Math.floor(Math.random() * validMeaning.length)];
            const distractors = shuffleArr(validMeaning.filter(w => w.Sözcük !== target.Sözcük)).slice(0, 3);
            const opts = shuffleArr([target, ...distractors]).map(w => ({
                label: shortMeaning(w.Açıklama, 56),
                val: w.Sözcük
            }));
            questions.push({
                q: 'Bu kelimenin sözlükteki anlamı hangisidir?',
                prompt: target.Sözcük,
                opts,
                ans: target.Sözcük,
                note: `${target.Sözcük}: ${shortMeaning(target.Açıklama, 90)}`
            });
        }
    }
    return questions;
}

let orumQuiz = { node: null, questions: [], idx: 0, hearts: 3, wrongs: 0, selected: null, checked: false, failed: false };

function openOrumQuiz(node) {
    const questions = generateQuestionsForNode(node);
    if (questions.length === 0) {
        showNotification("Kelime verileri henüz yüklenmedi, lütfen birkaç saniye bekleyin.", "Uyarı");
        return;
    }
    orumQuiz = { node, questions, idx: 0, hearts: 3, wrongs: 0, selected: null, checked: false, failed: false };
    document.getElementById('orum-quiz-modal').classList.remove('hidden');
    renderOrumQuestion();
}

function closeOrumQuiz() {
    document.getElementById('orum-quiz-modal').classList.add('hidden');
}

function renderOrumQuestion() {
    const q = orumQuiz.questions[orumQuiz.idx];
    orumQuiz.selected = null;
    orumQuiz.checked = false;

    document.getElementById('orum-quiz-hearts').textContent = orumQuiz.hearts;
    document.getElementById('orum-quiz-progress').style.width = `${(orumQuiz.idx / orumQuiz.questions.length) * 100}%`;
    document.getElementById('orum-quiz-feedback-title').textContent = '';
    document.getElementById('orum-quiz-feedback-sub').textContent = '';
    const footer = document.getElementById('orum-quiz-footer');
    footer.className = 'border-t border-subtle-light dark:border-subtle-dark bg-subtle-light/50 dark:bg-subtle-dark/50 px-4 sm:px-8 py-4';

    const btn = document.getElementById('orum-quiz-action-btn');
    btn.textContent = 'Kontrol Et';
    btn.disabled = true;

    const body = document.getElementById('orum-quiz-body');
    body.innerHTML = `
        <div>
            <div class="text-xs font-bold uppercase tracking-wider text-primary mb-1">${orumQuiz.node.title} · Soru ${orumQuiz.idx + 1}/${orumQuiz.questions.length}</div>
            <h2 class="text-2xl sm:text-3xl font-bold">${q.q}</h2>
        </div>
        <div class="bg-subtle-light dark:bg-subtle-dark border border-subtle-light dark:border-subtle-dark rounded-2xl p-8 text-center shadow-sm">
            <span class="text-4xl sm:text-5xl font-bold text-primary break-words">${q.prompt}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${q.opts.map(o => `
                <button type="button" data-val="${o.val}" class="orum-opt p-4 rounded-xl bg-subtle-light dark:bg-subtle-dark border-2 border-subtle-light dark:border-subtle-dark border-b-4 text-left font-bold text-sm leading-snug break-words hover:border-primary transition-all">
                    ${o.label}
                </button>
            `).join('')}
        </div>
    `;

    body.querySelectorAll('.orum-opt').forEach(optBtn => {
        optBtn.onclick = () => {
            if (orumQuiz.checked) return;
            orumQuiz.selected = optBtn.dataset.val;
            body.querySelectorAll('.orum-opt').forEach(b => {
                b.classList.remove('border-primary', 'bg-primary/10');
            });
            optBtn.classList.add('border-primary', 'bg-primary/10');
            btn.disabled = false;
        };
    });
}

function triggerOrumQuizAction() {
    if (orumQuiz.failed) {
        closeOrumQuiz();
        return;
    }
    const q = orumQuiz.questions[orumQuiz.idx];
    const btn = document.getElementById('orum-quiz-action-btn');
    const footer = document.getElementById('orum-quiz-footer');
    const fTitle = document.getElementById('orum-quiz-feedback-title');
    const fSub = document.getElementById('orum-quiz-feedback-sub');

    if (!orumQuiz.checked) {
        orumQuiz.checked = true;
        const isCorrect = orumQuiz.selected === q.ans;

        document.querySelectorAll('.orum-opt').forEach(b => {
            if (b.dataset.val === q.ans) b.classList.add('border-green-500', 'bg-green-500/15');
            else if (b.dataset.val === orumQuiz.selected && !isCorrect) b.classList.add('border-red-500', 'bg-red-500/15');
        });

        if (isCorrect) {
            footer.className = 'border-t border-green-500 bg-green-500/15 px-4 sm:px-8 py-4 text-green-700 dark:text-green-300';
            fTitle.textContent = 'Doğru!';
            fSub.textContent = q.note;
            btn.textContent = 'Devam Et';
        } else {
            orumQuiz.wrongs++;
            orumQuiz.hearts = Math.max(0, orumQuiz.hearts - 1);
            document.getElementById('orum-quiz-hearts').textContent = orumQuiz.hearts;
            footer.className = 'border-t border-red-500 bg-red-500/15 px-4 sm:px-8 py-4 text-red-700 dark:text-red-300';
            fTitle.textContent = orumQuiz.hearts === 0 ? 'Canların bitti!' : `Yanlış (${orumQuiz.hearts} can kaldı)`;
            fSub.textContent = q.note;
            btn.textContent = orumQuiz.hearts === 0 ? 'Sonucu Gör' : 'Devam Et';
        }
    } else {
        if (orumQuiz.hearts === 0) {
            orumQuiz.failed = true;
            document.getElementById('orum-quiz-body').innerHTML = `
                <div class="bg-subtle-light dark:bg-subtle-dark border border-subtle-light dark:border-subtle-dark rounded-2xl p-8 text-center space-y-4">
                    <div class="text-5xl">💔</div>
                    <h2 class="text-2xl font-bold">Bu turda canların bitti</h2>
                    <p class="text-sm opacity-80">İstediğin kadar tekrar deneyebilirsin!</p>
                    <button onclick="openOrumQuiz(orumQuiz.node)" class="px-8 py-3 rounded-xl bg-primary text-white font-bold border-b-4 border-[#0d73a8]">Tekrar Dene</button>
                </div>
            `;
            btn.textContent = 'Kapat';
            return;
        }
        orumQuiz.idx++;
        if (orumQuiz.idx >= orumQuiz.questions.length) {
            const node = orumQuiz.node;
            if (!learnState.completedKeys.includes(node.key)) {
                learnState.completedKeys.push(node.key);
                if (node.step >= learnState.unlockedStep && node.step < ORUM_PATH_NODES.length) {
                    learnState.unlockedStep = node.step + 1;
                }
            }
            learnState.xp += node.xp;
            learnState.coins += node.coins;
            saveLearnState();
            syncLearnUI();
            renderOrumPath();
            closeOrumQuiz();
            showNotification(`${node.title} tamamlandı! +${node.xp} XP, +${node.coins} Akçe`, orumQuiz.wrongs === 0 ? '🌟 Hatasız!' : 'Tebrikler!');
        } else {
            renderOrumQuestion();
        }
    }
}

async function fetchWords() { 
    const url = `https://opensheet.elk.sh/1R01aIajx6dzHlO-KBiUXUmld2AEvxjCQkUTFGYB3EDM/Sözlük`; 
    try { 
        const res = await fetch(url); 
        allWords = await res.json(); 
        initButtons(); 
        setupSearch(); 
        calculateStats(); 
        renderRandomWord(true); 
        updateText('tr');
        handleRouteChange();
    } catch (e) { console.error(e); } 
}
fetchWords();

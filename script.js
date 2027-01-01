// ==================== ORUM DİLİ ÖĞRENME OYUNU ====================
const ORUM_GAME_KEY = 'orum_learn_v1_state';
let learnState = JSON.parse(localStorage.getItem(ORUM_GAME_KEY)) || {
    xp: 0,
    coins: 0,
    unlockedStep: 1,
    completedKeys: []
};

function saveLearnState() {
    localStorage.setItem(ORUM_GAME_KEY, JSON.stringify(learnState));
}

// Latin -> Orum dönüşümünde değişen belirgin harfler
const distinctOrumLetters = [
    { lat: 'A', gr: 'Α' }, { lat: 'B', gr: 'Β' }, { lat: 'C', gr: 'J' }, { lat: 'Ç', gr: 'C' },
    { lat: 'E', gr: 'Ε' }, { lat: 'Ğ', gr: 'Γ' }, { lat: 'H', gr: 'Η' }, { lat: 'I', gr: 'Ь' },
    { lat: 'İ', gr: 'Ͱ' }, { lat: 'J', gr: 'Σ' }, { lat: 'K', gr: 'Κ' }, { lat: 'M', gr: 'Μ' },
    { lat: 'N', gr: 'Ν' }, { lat: 'O', gr: 'Q' }, { lat: 'Ö', gr: 'Ω' }, { lat: 'P', gr: 'Π' },
    { lat: 'R', gr: 'Ρ' }, { lat: 'Ş', gr: 'Ш' }, { lat: 'T', gr: 'Τ' }, { lat: 'Ü', gr: 'Υ' },
    { lat: 'X', gr: 'Ψ' }, { lat: 'Y', gr: 'R' }, { lat: 'Z', gr: 'Ζ' }
];

const ORUM_PATH_NODES = [
    {
        key: '1', step: 1, icon: 'Α', label: '1. Temel Harfler', title: 'Temel Orum Harfleri', xp: 20, coins: 20, offset: '-translate-x-4 sm:-translate-x-8',
        type: 'letters', letters: ['A','B','E','K','M','N','T']
    },
    {
        key: '2', step: 2, icon: 'Σ', label: '2. Özel Karakterler', title: 'Özel Karakterler (C, Ç, J, Ş)', xp: 25, coins: 25, offset: 'translate-x-6 sm:translate-x-10',
        type: 'letters', letters: ['C','Ç','J','Ş','Ğ','X','Y']
    },
    {
        key: '3', step: 3, icon: 'Ω', label: '3. Ünlüler', title: 'Orum Ünlüleri (I, İ, O, Ö, Ü)', xp: 25, coins: 25, offset: '-translate-x-2 sm:-translate-x-4',
        type: 'letters', letters: ['I','İ','O','Ö','Ü','A','E']
    },
    {
        key: 'chest', step: 4, icon: '🎁', isChest: true, label: 'Ödül Sandığı', title: 'Bonus Sandık', xp: 0, coins: 50, offset: 'translate-x-6 sm:translate-x-10'
    },
    {
        key: '4', step: 5, icon: 'Ψ', label: '4. Kelime Okuma', title: 'Orum Alfabesiyle Kelime Okuma', xp: 30, coins: 30, offset: '-translate-x-4 sm:-translate-x-8',
        type: 'word_read'
    },
    {
        key: '5', step: 6, icon: '🏆', label: '5. Anlam Avı', title: 'Sözlükten Anlam Eşleştirme', xp: 40, coins: 45, offset: 'translate-x-0',
        type: 'word_meaning'
    }
];

function showLearnPage() {
    hideAllSections();
    document.getElementById('learn-section').classList.remove('hidden');
    syncLearnUI();
    renderAlphabetGuide();
    renderOrumPath();
}

function syncLearnUI() {
    document.getElementById('learn-xp').textContent = learnState.xp;
    document.getElementById('learn-coins').textContent = learnState.coins;
}

function toggleAlphabetGuide() {
    document.getElementById('alphabet-guide-panel').classList.toggle('hidden');
}

function renderAlphabetGuide() {
    const grid = document.getElementById('alphabet-guide-grid');
    if (!grid) return;
    grid.innerHTML = distinctOrumLetters.map(l => `
        <div class="p-2 rounded-lg bg-background-light dark:bg-background-dark border border-subtle-light dark:border-subtle-dark text-center">
            <div class="text-xl font-bold text-primary">${l.gr}</div>
            <div class="text-xs font-bold opacity-75">${l.lat}</div>
        </div>
    `).join('');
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
            wrap.innerHTML += `<div class="px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-bold uppercase tracking-wider mb-1">${node.isChest ? 'Ödül Hazır' : 'Başla'}</div>`;
        }

        const btn = document.createElement('button');
        let style = 'bg-subtle-light dark:bg-subtle-dark text-muted-light dark:text-muted-dark border-subtle-light dark:border-subtle-dark';
        if (isCompleted) {
            style = 'bg-green-600 text-white border-green-800';
        } else if (isCurrent) {
            style = 'bg-primary text-white border-[#0d73a8] ring-4 ring-primary/25';
        } else if (node.isChest && isUnlocked) {
            style = 'bg-amber-500 text-white border-amber-700';
        }

        btn.className = `${isCurrent ? 'w-24 h-24 text-3xl' : 'w-20 h-20 text-2xl'} rounded-full border-b-4 font-bold flex items-center justify-center relative hover:scale-105 active:translate-y-0.5 transition-all cursor-pointer shadow-md ${style}`;
        btn.innerHTML = node.icon + (isCompleted ? `<span class="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white text-green-600 text-sm font-bold flex items-center justify-center border shadow">✓</span>` : '');

        btn.onclick = () => {
            if (!isUnlocked) {
                showNotification("Bu adımı açmak için önceki dersleri tamamlamalısın.", "Kilitli");
                return;
            }
            if (node.isChest) {
                if (isCompleted) {
                    showNotification("Bu sandığı zaten açtın!", "Bilgi");
                    return;
                }
                learnState.completedKeys.push('chest');
                learnState.coins += node.coins;
                learnState.unlockedStep = Math.max(learnState.unlockedStep, 5);
                saveLearnState();
                syncLearnUI();
                renderOrumPath();
                showNotification(`Tebrikler! +${node.coins} Akçe kazandın!`, "Sandık Açıldı");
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

function generateQuestionsForNode(node) {
    const validWords = allWords.filter(w => w.Sözcük && w.Sözcük.trim().length > 2 && w.Açıklama && w.Açıklama.trim().length > 5);

    if (node.type === 'letters') {
        const pool = distinctOrumLetters.filter(l => node.letters.includes(l.lat));
        return shuffleArr(pool).slice(0, 5).map(target => {
            const distractors = shuffleArr(distinctOrumLetters.filter(l => l.lat !== target.lat)).slice(0, 3);
            const toLatin = Math.random() > 0.5;
            const opts = shuffleArr([target, ...distractors]).map(o => ({
                label: toLatin ? o.lat : o.gr,
                val: o.lat
            }));
            return {
                q: toLatin ? 'Bu Orum harfinin Latin karşılığı nedir?' : `"${target.lat}" harfinin Orum alfabesindeki karşılığı hangisidir?`,
                prompt: toLatin ? target.gr : target.lat,
                opts,
                ans: target.lat,
                note: `${target.lat} ↔ ${target.gr}`
            };
        });
    }

    if (validWords.length < 4) return [];

    if (node.type === 'word_read') {
        return shuffleArr(validWords).slice(0, 5).map(target => {
            const distractors = shuffleArr(validWords.filter(w => w.Sözcük !== target.Sözcük)).slice(0, 3);
            const opts = shuffleArr([target, ...distractors]).map(w => ({
                label: w.Sözcük,
                val: w.Sözcük
            }));
            return {
                q: 'Orum alfabesiyle yazılan bu kelime hangisidir?',
                prompt: convertToGreek(target.Sözcük),
                opts,
                ans: target.Sözcük,
                note: `${convertToGreek(target.Sözcük)} = ${target.Sözcük}`
            };
        });
    }

    // word_meaning
    return shuffleArr(validWords).slice(0, 5).map(target => {
        const distractors = shuffleArr(validWords.filter(w => w.Sözcük !== target.Sözcük)).slice(0, 3);
        const opts = shuffleArr([target, ...distractors]).map(w => ({
            label: w.Açıklama.length > 75 ? w.Açıklama.slice(0, 72) + '...' : w.Açıklama,
            val: w.Sözcük
        }));
        return {
            q: 'Bu kelimenin sözlükteki anlamı hangisidir?',
            prompt: `${target.Sözcük} (${convertToGreek(target.Sözcük)})`,
            opts,
            ans: target.Sözcük,
            note: `${target.Sözcük}: ${target.Açıklama}`
        };
    });
}

function startEndlessPractice() {
    openOrumQuiz({
        key: 'practice', step: 0, title: 'Sınırsız Kelime Pratiği', xp: 15, coins: 15, type: 'word_read'
    });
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
                <button type="button" data-val="${o.val}" class="orum-opt p-4 rounded-xl bg-subtle-light dark:bg-subtle-dark border-2 border-subtle-light dark:border-subtle-dark border-b-4 text-left font-bold hover:border-primary transition-all">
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
            if (node.key !== 'practice' && !learnState.completedKeys.includes(node.key)) {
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

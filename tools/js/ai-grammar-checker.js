// ===== AI GRAMMAR CHECKER v2 - REAL WORD DIFF & ACTIONS =====

document.addEventListener('DOMContentLoaded', function() {
    const WORKER_URL = 'https://proxy.toolsnova-official.workers.dev/api/ai';
    const MAX_CHARS = 6000;

    const textInput = document.getElementById('textInput');
    const checkBtn = document.getElementById('checkBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const clearInputBtn = document.getElementById('clearInputBtn');
    const errorMessage = document.getElementById('errorMessage');
    const loading = document.getElementById('loading');
    const resultCard = document.getElementById('resultCard');
    const diffOutput = document.getElementById('diffOutput');
    const correctedText = document.getElementById('correctedText');
    const originalText = document.getElementById('originalText');
    const explanationList = document.getElementById('explanationList');
    const issuesFixed = document.getElementById('issuesFixed');
    const correctedWordCount = document.getElementById('correctedWordCount');
    const suggestionCount = document.getElementById('suggestionCount');
    const statusPill = document.getElementById('statusPill');
    const copyBtn = document.getElementById('copyBtn');
    const applyBtn = document.getElementById('applyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const newBtn = document.getElementById('newBtn');
    const charCount = document.getElementById('charCount');
    const wordCount = document.getElementById('wordCount');
    const sentenceCount = document.getElementById('sentenceCount');
    const limitPill = document.getElementById('limitPill');
    const sampleBtns = document.querySelectorAll('.ai-sample-chip');
    const tabBtns = document.querySelectorAll('.ai-tab-btn');

    let lastCorrected = '';

    const samples = {
        grammar: `She go to school everyday. The children is playing in the park. I have went to the store yesterday. He don't like coffee. Their going to the movies tonight. Me and my friend is going to the party.`,
        email: `hi john i wanted too follow up on our meeting last week we havent received the updated report yet please send it when u get a chance thanks alot`,
        clean: `She goes to school every day. The children are playing in the park. I went to the store yesterday. He doesn't like coffee. They're going to the movies tonight.`
    };

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function countWords(text) {
        const trimmed = text.trim();
        return trimmed ? trimmed.split(/\s+/).length : 0;
    }

    function countSentences(text) {
        const trimmed = text.trim();
        if (!trimmed) return 0;
        const matches = trimmed.match(/[.!?]+(?:\s|$)/g);
        return matches ? matches.length : 1;
    }

    function calcReadability(text) {
        const words = countWords(text);
        if (!words) return '—';
        const sentences = Math.max(1, countSentences(text));
        const avgWords = words / sentences;
        if (avgWords <= 14) return 'Easy';
        if (avgWords <= 21) return 'Clear';
        if (avgWords <= 28) return 'Dense';
        return 'Complex';
    }

    function updateStats() {
        const text = textInput.value;
        const len = text.length;
        charCount.textContent = len.toLocaleString();
        wordCount.textContent = countWords(text).toLocaleString();
        sentenceCount.textContent = countSentences(text).toLocaleString();
        limitPill.textContent = `${len.toLocaleString()} / ${MAX_CHARS.toLocaleString()}`;
        limitPill.classList.toggle('warn', len > MAX_CHARS * 0.85 && len <= MAX_CHARS);
        limitPill.classList.toggle('over', len > MAX_CHARS);
    }

    textInput.addEventListener('input', updateStats);
    updateStats();

    sampleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            textInput.value = samples[this.dataset.sample] || '';
            updateStats();
            textInput.focus();
        });
    });

    pasteBtn?.addEventListener('click', async () => {
        try {
            const clip = await navigator.clipboard.readText();
            if (clip) {
                textInput.value = clip.slice(0, MAX_CHARS);
                updateStats();
            }
        } catch {
            showError('Clipboard permission blocked — press Ctrl+V to paste.');
        }
    });

    clearInputBtn?.addEventListener('click', () => {
        textInput.value = '';
        updateStats();
        resultCard.style.display = 'none';
        textInput.focus();
    });

    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
            document.getElementById(this.dataset.tab + 'Tab')?.classList.add('active');
        });
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        setTimeout(() => { errorMessage.style.display = 'none'; }, 5500);
    }

    function canUseTool() {
        if (typeof firebase !== 'undefined') {
            if (firebase.auth().currentUser) return true;
            const guestUses = parseInt(localStorage.getItem('toolsnova_guest_uses') || '0', 10);
            return guestUses < 3;
        }
        return true;
    }

    function trackToolUsage() {
        if (typeof firebase !== 'undefined' && !firebase.auth().currentUser) {
            const guestUses = parseInt(localStorage.getItem('toolsnova_guest_uses') || '0', 10) + 1;
            localStorage.setItem('toolsnova_guest_uses', guestUses);
            localStorage.setItem('toolsnova_tools_used', guestUses);
        }
    }

    // Real word-level LCS diff
    function computeWordDiff(origStr, corrStr) {
        const a = origStr.trim() ? origStr.trim().split(/\s+/) : [];
        const b = corrStr.trim() ? corrStr.trim().split(/\s+/) : [];
        const n = a.length;
        const m = b.length;

        // Guard against huge O(n*m) matrices
        if (n * m > 250000) {
            const changed = origStr.trim() !== corrStr.trim();
            return {
                html: changed
                    ? `<span class="diff-del">${escapeHtml(origStr)}</span> <span class="diff-ins">${escapeHtml(corrStr)}</span>`
                    : escapeHtml(corrStr),
                changes: changed ? [{ from: 'Original text', to: 'Revised text' }] : []
            };
        }

        const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
        for (let i = n - 1; i >= 0; i--) {
            for (let j = m - 1; j >= 0; j--) {
                if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
                else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
            }
        }

        const ops = [];
        let i = 0, j = 0;
        while (i < n && j < m) {
            if (a[i] === b[j]) {
                ops.push({ type: 'eq', text: a[i] });
                i++; j++;
            } else if (dp[i + 1][j] >= dp[i][j + 1]) {
                ops.push({ type: 'del', text: a[i] });
                i++;
            } else {
                ops.push({ type: 'ins', text: b[j] });
                j++;
            }
        }
        while (i < n) ops.push({ type: 'del', text: a[i++] });
        while (j < m) ops.push({ type: 'ins', text: b[j++] });

        // Group adjacent del/ins into clean human-readable change spans
        const changes = [];
        let htmlParts = [];
        let idx = 0;
        while (idx < ops.length) {
            if (ops[idx].type === 'eq') {
                htmlParts.push(escapeHtml(ops[idx].text));
                idx++;
            } else {
                const dels = [];
                const ins = [];
                while (idx < ops.length && ops[idx].type !== 'eq') {
                    if (ops[idx].type === 'del') dels.push(ops[idx].text);
                    else ins.push(ops[idx].text);
                    idx++;
                }
                if (dels.length) htmlParts.push(`<span class="diff-del">${escapeHtml(dels.join(' '))}</span>`);
                if (ins.length) htmlParts.push(`<span class="diff-ins">${escapeHtml(ins.join(' '))}</span>`);
                changes.push({ from: dels.join(' '), to: ins.join(' ') });
            }
        }

        return { html: htmlParts.join(' '), changes };
    }

    async function checkGrammar() {
        const text = textInput.value.trim();

        if (!text) {
            showError('Please enter some text to check.');
            return;
        }
        if (text.length < 10) {
            showError('Please enter at least 10 characters.');
            return;
        }
        if (text.length > MAX_CHARS) {
            showError(`Please keep your text under ${MAX_CHARS.toLocaleString()} characters.`);
            return;
        }
        if (!canUseTool()) {
            showError('You have used all 3 guest tries. Please sign up for unlimited access!');
            setTimeout(() => { window.location.href = '../signup.html'; }, 1800);
            return;
        }

        checkBtn.disabled = true;
        checkBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
        loading.style.display = 'block';
        resultCard.style.display = 'none';
        errorMessage.style.display = 'none';

        try {
            const response = await fetch(WORKER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, action: 'grammar' })
            });

            const data = await response.json();

            if (response.status === 429) {
                loading.style.display = 'none';
                showError(data.message || 'Daily AI limit reached. Please try again tomorrow!');
            } else if (response.status === 403) {
                loading.style.display = 'none';
                showError('Domain not allowed by API proxy. Test on http://localhost:5500 or https://toolsnova.github.io.');
            } else if (data.success) {
                const corrected = (data.result || '').trim();
                lastCorrected = corrected;

                const diff = computeWordDiff(text, corrected);
                diffOutput.innerHTML = diff.html;
                correctedText.textContent = corrected;
                originalText.textContent = text;

                issuesFixed.textContent = diff.changes.length;
                correctedWordCount.textContent = countWords(corrected);
                suggestionCount.textContent = calcReadability(corrected);

                if (diff.changes.length === 0) {
                    statusPill.textContent = 'Clean text';
                    explanationList.innerHTML = `<div class="ai-change-chip-row"><i class="fas fa-circle-check" style="color: #10b981;"></i> <strong>Looks great!</strong> No grammar or spelling errors detected.</div>`;
                } else {
                    statusPill.textContent = `${diff.changes.length} ${diff.changes.length === 1 ? 'edit' : 'edits'}`;
                    explanationList.innerHTML = diff.changes.slice(0, 20).map((c, i) => {
                        if (c.from && c.to) {
                            return `<div class="ai-change-chip-row"><span style="color: var(--text-tertiary); font-weight: 600;">#${i + 1}</span> <span class="diff-del">${escapeHtml(c.from)}</span> <i class="fas fa-arrow-right" style="font-size: 0.72rem; color: var(--text-tertiary);"></i> <span class="diff-ins">${escapeHtml(c.to)}</span></div>`;
                        }
                        if (c.to) {
                            return `<div class="ai-change-chip-row"><span style="color: var(--text-tertiary); font-weight: 600;">#${i + 1}</span> Added <span class="diff-ins">${escapeHtml(c.to)}</span></div>`;
                        }
                        return `<div class="ai-change-chip-row"><span style="color: var(--text-tertiary); font-weight: 600;">#${i + 1}</span> Removed <span class="diff-del">${escapeHtml(c.from)}</span></div>`;
                    }).join('');
                }

                // Reset to Changes tab
                tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === 'changes'));
                document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
                document.getElementById('changesTab')?.classList.add('active');

                loading.style.display = 'none';
                resultCard.style.display = 'block';
                trackToolUsage();
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                throw new Error(data.message || data.error || 'Request failed');
            }
        } catch (error) {
            console.error('Grammar check error:', error);
            loading.style.display = 'none';
            showError('Service temporarily unavailable. Please try again.');
        }

        checkBtn.disabled = false;
        checkBtn.innerHTML = '<i class="fas fa-check-double"></i> Check Grammar';
    }

    checkBtn.addEventListener('click', checkGrammar);

    textInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            checkGrammar();
        }
    });

    copyBtn.addEventListener('click', () => {
        if (!lastCorrected) return;
        navigator.clipboard.writeText(lastCorrected).then(() => {
            const orig = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            setTimeout(() => { copyBtn.innerHTML = orig; }, 1800);
        }).catch(() => showError('Failed to copy text.'));
    });

    applyBtn?.addEventListener('click', () => {
        if (!lastCorrected) return;
        textInput.value = lastCorrected;
        updateStats();
        textInput.focus();
        textInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    downloadBtn?.addEventListener('click', () => {
        if (!lastCorrected) return;
        const blob = new Blob([lastCorrected], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'corrected-text.txt';
        a.click();
        URL.revokeObjectURL(url);
    });

    newBtn.addEventListener('click', () => {
        textInput.value = '';
        lastCorrected = '';
        updateStats();
        resultCard.style.display = 'none';
        textInput.focus();
    });
});

// Firebase auth state observer
if (typeof firebase !== 'undefined') {
    firebase.auth().onAuthStateChanged(function(user) {
        const authLinks = document.getElementById('authLinks');
        const userMenu = document.getElementById('userMenu');
        const userGreeting = document.getElementById('userGreeting');
        const footerLogin = document.getElementById('footerLogin');
        const footerSignup = document.getElementById('footerSignup');
        const footerLogout = document.getElementById('footerLogout');
        const footerGuestInfo = document.getElementById('footerGuestInfo');
        const footerUserInfo = document.getElementById('footerUserInfo');

        if (user) {
            if (authLinks) authLinks.style.display = 'none';
            if (userMenu) {
                userMenu.style.display = 'flex';
                if (userGreeting) userGreeting.textContent = `Hi, ${user.email.split('@')[0]}`;
            }
            if (footerLogin) footerLogin.style.display = 'none';
            if (footerSignup) footerSignup.style.display = 'none';
            if (footerLogout) footerLogout.style.display = 'block';
            if (footerGuestInfo) footerGuestInfo.style.display = 'none';
            if (footerUserInfo) footerUserInfo.style.display = 'flex';
        } else {
            if (authLinks) authLinks.style.display = 'flex';
            if (userMenu) userMenu.style.display = 'none';
            if (footerLogin) footerLogin.style.display = 'block';
            if (footerSignup) footerSignup.style.display = 'block';
            if (footerLogout) footerLogout.style.display = 'none';
            if (footerGuestInfo) footerGuestInfo.style.display = 'flex';
            if (footerUserInfo) footerUserInfo.style.display = 'none';
        }
    });
}

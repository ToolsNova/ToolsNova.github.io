// ===== AI TEXT SUMMARIZER v2 - SEGMENTED CONTROLS, BULLETS & STATS =====

document.addEventListener('DOMContentLoaded', function() {
    const WORKER_URL = 'https://proxy.toolsnova-official.workers.dev/api/ai';
    const MAX_CHARS = 6000;

    const textInput = document.getElementById('textInput');
    const summarizeBtn = document.getElementById('summarizeBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const clearInputBtn = document.getElementById('clearInputBtn');
    const errorMessage = document.getElementById('errorMessage');
    const loading = document.getElementById('loading');
    const resultCard = document.getElementById('resultCard');
    const summaryContent = document.getElementById('summaryContent');
    const originalWords = document.getElementById('originalWords');
    const summaryWords = document.getElementById('summaryWords');
    const reductionPercent = document.getElementById('reductionPercent');
    const reductionBadge = document.getElementById('reductionBadge');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const newBtn = document.getElementById('newBtn');
    const charCount = document.getElementById('charCount');
    const wordCount = document.getElementById('wordCount');
    const readTimeEst = document.getElementById('readTimeEst');
    const limitPill = document.getElementById('limitPill');
    const sampleBtns = document.querySelectorAll('.ai-sample-chip');
    const lengthBtns = document.querySelectorAll('[data-length]');
    const formatBtns = document.querySelectorAll('[data-format]');

    let selectedLength = 'medium';
    let selectedFormat = 'paragraph';
    let lastSummaryPlain = '';

    const samples = {
        article: `Climate change is one of the most pressing issues facing our planet today. Rising global temperatures, caused primarily by human activities such as burning fossil fuels and deforestation, are leading to a cascade of environmental impacts. These include more frequent and severe weather events like hurricanes, droughts, and floods; rising sea levels that threaten coastal communities; and disruptions to ecosystems and biodiversity. The scientific consensus is clear: urgent action is needed to reduce greenhouse gas emissions and transition to sustainable energy sources. International agreements like the Paris Agreement aim to unite countries in this effort, but implementation remains a challenge as nations balance economic growth with long-term environmental sustainability.`,
        research: `A recent study published in the Journal of Neuroscience examined the effects of mindfulness meditation on brain structure and function. Researchers recruited 40 participants with no prior meditation experience and randomly assigned them to either an 8-week mindfulness-based stress reduction program or a control group. High-resolution MRI scans were conducted before and after the intervention. Results showed that the meditation group exhibited significantly increased gray matter density in the hippocampus, a region critical for learning and memory, as well as in brain areas associated with self-awareness, compassion, and emotional regulation. Participants also reported measurable reductions in daily stress levels.`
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

    function formatReadTime(words) {
        const secs = Math.round((words / 220) * 60);
        if (secs <= 0) return '0s';
        if (secs < 60) return `~${secs}s`;
        const mins = Math.floor(secs / 60);
        const rem = secs % 60;
        return rem >= 15 ? `~${mins}m ${rem}s` : `~${mins}m`;
    }

    function updateStats() {
        const text = textInput.value;
        const len = text.length;
        const words = countWords(text);
        charCount.textContent = len.toLocaleString();
        wordCount.textContent = words.toLocaleString();
        readTimeEst.textContent = `${formatReadTime(words)} read`;
        limitPill.textContent = `${len.toLocaleString()} / ${MAX_CHARS.toLocaleString()}`;
        limitPill.classList.toggle('warn', len > MAX_CHARS * 0.85 && len <= MAX_CHARS);
        limitPill.classList.toggle('over', len > MAX_CHARS);
    }

    textInput.addEventListener('input', updateStats);
    updateStats();

    lengthBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            lengthBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedLength = btn.dataset.length;
        });
    });

    formatBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            formatBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedFormat = btn.dataset.format;
        });
    });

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

    function renderSummary(rawSummary, format) {
        const cleaned = rawSummary.trim();
        const lines = cleaned.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const bulletLines = lines.filter(l => /^([-*•]|\d+[.)])\s+/.test(l));

        if (format === 'bullet' || bulletLines.length >= 2) {
            const items = (bulletLines.length >= 2 ? bulletLines : cleaned.split(/(?<=[.!?])\s+/).filter(Boolean))
                .map(line => line.replace(/^([-*•]|\d+[.)])\s+/, '').trim())
                .filter(Boolean);
            lastSummaryPlain = items.map(item => `• ${item}`).join('\n');
            summaryContent.innerHTML = `<ul class="ai-bullet-list">${items.map(item => `<li><span>${escapeHtml(item)}</span></li>`).join('')}</ul>`;
        } else {
            lastSummaryPlain = cleaned;
            summaryContent.textContent = cleaned;
        }
    }

    async function summarizeText() {
        const text = textInput.value.trim();

        if (!text) {
            showError('Please enter some text to summarize.');
            return;
        }
        if (text.length < 100) {
            showError('Please enter at least 100 characters for a meaningful summary.');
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

        const origCount = countWords(text);
        summarizeBtn.disabled = true;
        summarizeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Summarizing...';
        loading.style.display = 'block';
        resultCard.style.display = 'none';
        errorMessage.style.display = 'none';

        try {
            const response = await fetch(WORKER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text,
                    action: 'summarize',
                    length: selectedLength,
                    format: selectedFormat
                })
            });

            const data = await response.json();

            if (response.status === 429) {
                loading.style.display = 'none';
                showError(data.message || 'Daily AI limit reached. Please try again tomorrow!');
            } else if (response.status === 403) {
                loading.style.display = 'none';
                showError('Domain not allowed by API proxy. Test on http://localhost:5500 or https://toolsnova.github.io.');
            } else if (data.success) {
                renderSummary(data.result || '', selectedFormat);
                const sumCount = countWords(lastSummaryPlain);
                const reduction = Math.max(0, Math.round(((origCount - sumCount) / Math.max(1, origCount)) * 100));
                const savedSecs = Math.max(0, Math.round(((origCount - sumCount) / 220) * 60));

                originalWords.textContent = origCount.toLocaleString();
                summaryWords.textContent = sumCount.toLocaleString();
                reductionPercent.textContent = savedSecs >= 60 ? `${Math.round(savedSecs / 60)}m` : `${savedSecs}s`;
                reductionBadge.textContent = `${reduction}% shorter`;

                loading.style.display = 'none';
                resultCard.style.display = 'block';
                trackToolUsage();
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                throw new Error(data.message || data.error || 'Request failed');
            }
        } catch (error) {
            console.error('Summarization error:', error);
            loading.style.display = 'none';
            showError('Service temporarily unavailable. Please try again.');
        }

        summarizeBtn.disabled = false;
        summarizeBtn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Summarize Text';
    }

    summarizeBtn.addEventListener('click', summarizeText);

    textInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            summarizeText();
        }
    });

    copyBtn.addEventListener('click', () => {
        if (!lastSummaryPlain) return;
        navigator.clipboard.writeText(lastSummaryPlain).then(() => {
            const orig = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            setTimeout(() => { copyBtn.innerHTML = orig; }, 1800);
        }).catch(() => showError('Failed to copy summary.'));
    });

    downloadBtn?.addEventListener('click', () => {
        if (!lastSummaryPlain) return;
        const blob = new Blob([lastSummaryPlain], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'summary.txt';
        a.click();
        URL.revokeObjectURL(url);
    });

    newBtn.addEventListener('click', () => {
        textInput.value = '';
        lastSummaryPlain = '';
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

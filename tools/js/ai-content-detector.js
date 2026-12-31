// ===== AI CONTENT DETECTOR v2 - FULL ANALYSIS + REAL WRITING SIGNALS =====

document.addEventListener('DOMContentLoaded', function() {
    const WORKER_URL = 'https://proxy.toolsnova-official.workers.dev/api/ai';
    const MAX_CHARS = 6000;

    const textInput = document.getElementById('textInput');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const clearInputBtn = document.getElementById('clearInputBtn');
    const errorMessage = document.getElementById('errorMessage');
    const loading = document.getElementById('loading');
    const resultCard = document.getElementById('resultCard');
    const verdictBanner = document.getElementById('verdictBanner');
    const verdictTitle = document.getElementById('verdictTitle');
    const verdictSubtitle = document.getElementById('verdictSubtitle');
    const aiScore = document.getElementById('aiScore');
    const humanScore = document.getElementById('humanScore');
    const aiBarFill = document.getElementById('aiBarFill');
    const humanBarFill = document.getElementById('humanBarFill');
    const confidenceBadge = document.getElementById('confidenceBadge');
    const metricBurstiness = document.getElementById('metricBurstiness');
    const metricVocab = document.getElementById('metricVocab');
    const metricAvgSent = document.getElementById('metricAvgSent');
    const metricPhrases = document.getElementById('metricPhrases');
    const analysisText = document.getElementById('analysisText');
    const indicatorsList = document.getElementById('indicatorsList');
    const highlightedOutput = document.getElementById('highlightedOutput');
    const copyReportBtn = document.getElementById('copyReportBtn');
    const newBtn = document.getElementById('newBtn');
    const charCount = document.getElementById('charCount');
    const wordCount = document.getElementById('wordCount');
    const sentenceCount = document.getElementById('sentenceCount');
    const limitPill = document.getElementById('limitPill');
    const sampleBtns = document.querySelectorAll('.ai-sample-chip');
    const tabBtns = document.querySelectorAll('.ai-tab-btn');

    let lastReport = '';

    const AI_PHRASES = [
        'paradigm shift', 'delve', 'tapestry', 'multifaceted', 'furthermore',
        'moreover', 'in conclusion', 'it is important to note', 'crucial role',
        'pivotal', 'underscores', 'testament to', 'rapid advancement',
        'transformative', 'poised to revolutionize', 'seamless', 'holistic',
        'leverage', 'foster', 'realm of', 'landscape', 'ever-evolving',
        'characterized by', 'ranging from', 'comprehensive'
    ];

    const samples = {
        ai: `The rapid advancement of artificial intelligence has precipitated a paradigm shift across multiple sectors of the global economy. Furthermore, this transformative technology, characterized by its ability to simulate human cognitive functions, is poised to revolutionize industries ranging from healthcare to finance. In conclusion, organizations must leverage these multifaceted tools to foster sustainable innovation in an ever-evolving digital landscape.`,
        human: `I've been thinking a lot about AI lately, and honestly it's kind of scary but also exciting? Like, my friend just lost his job because they replaced half his team with automation software, and that really sucks. At the same time, it saved me two hours debugging CSS yesterday. Weird times, right?`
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

    function splitSentences(text) {
        return (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [])
            .map(s => s.trim())
            .filter(Boolean);
    }

    function updateStats() {
        const text = textInput.value;
        const len = text.length;
        charCount.textContent = len.toLocaleString();
        wordCount.textContent = countWords(text).toLocaleString();
        sentenceCount.textContent = text.trim() ? splitSentences(text).length.toLocaleString() : '0';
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

    // Real client-side linguistic metrics
    function computeWritingSignals(text) {
        const sentences = splitSentences(text);
        const words = (text.toLowerCase().match(/[a-z']+/g) || []);
        const totalWords = Math.max(1, words.length);
        const uniqueWords = new Set(words).size;
        const vocabRatio = Math.round((uniqueWords / totalWords) * 100);

        const lengths = sentences.map(s => countWords(s)).filter(n => n > 0);
        const avgSent = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
        const variance = lengths.length > 1
            ? lengths.reduce((sum, n) => sum + Math.pow(n - avgSent, 2), 0) / lengths.length
            : 0;
        const stdDev = Math.sqrt(variance);

        // Found AI phrases
        const lower = text.toLowerCase();
        const foundPhrases = AI_PHRASES.filter(p => lower.includes(p));

        // Contractions / casual human markers
        const hasContractions = /\b(i'm|i've|don't|can't|won't|isn't|it's|that's|didn't|wasn't|they're|we're|you're|kind of|honestly|pretty much|tbh|lol)\b/i.test(text);
        const hasQuestionOrExclaim = /[?!]/.test(text);

        // Compute statistical AI signal score (0-100)
        let statScore = 50;
        if (lengths.length >= 2) {
            if (stdDev < 3.5) statScore += 14;
            else if (stdDev > 6.5) statScore -= 14;
        }
        if (avgSent > 22) statScore += 10;
        else if (avgSent < 13 && avgSent > 0) statScore -= 8;
        statScore += Math.min(28, foundPhrases.length * 7);
        if (hasContractions) statScore -= 12;
        if (hasQuestionOrExclaim) statScore -= 6;
        if (vocabRatio > 72 && foundPhrases.length === 0) statScore -= 5;
        statScore = Math.max(5, Math.min(95, statScore));

        // Build sentence highlighting HTML
        const highlightHtml = sentences.map(sent => {
            const sl = sent.toLowerCase();
            const flagged = AI_PHRASES.some(p => sl.includes(p));
            return `<span class="ai-highlight-sent${flagged ? ' flag' : ''}">${escapeHtml(sent)}</span>`;
        }).join(' ');

        return {
            burstinessLabel: lengths.length < 2 ? 'Low data' : (stdDev >= 6.5 ? 'High' : stdDev >= 3.5 ? 'Medium' : 'Uniform'),
            vocabRatio,
            avgSent: Math.round(avgSent),
            foundPhrases,
            hasContractions,
            stdDev,
            statScore,
            highlightHtml
        };
    }

    function combineVerdict(modelText, signals) {
        const lower = modelText.toLowerCase();
        let modelScore = 50;
        if (lower.includes('likely ai') || lower.includes('ai-generated') || lower.includes('written by ai')) {
            modelScore = 82;
        } else if (lower.includes('likely human') || lower.includes('human-written') || lower.includes('written by a human')) {
            modelScore = 18;
        } else {
            modelScore = 50;
        }

        // Blend 65% AI reasoning + 35% statistical signals
        const aiProb = Math.round(Math.max(4, Math.min(96, modelScore * 0.65 + signals.statScore * 0.35)));
        const humanProb = 100 - aiProb;

        let verdictClass = 'verdict-mixed';
        let title = 'Mixed / Uncertain';
        let confidence = 'Medium Confidence';
        if (aiProb >= 65) {
            verdictClass = 'verdict-ai';
            title = 'Likely AI-Generated';
            confidence = aiProb >= 80 ? 'High Confidence' : 'Moderate Confidence';
        } else if (aiProb <= 35) {
            verdictClass = 'verdict-human';
            title = 'Likely Human-Written';
            confidence = aiProb <= 20 ? 'High Confidence' : 'Moderate Confidence';
        } else {
            confidence = 'Low Confidence';
        }

        const indicators = [];
        if (signals.foundPhrases.length > 0) {
            indicators.push({
                icon: 'triangle-exclamation',
                color: '#f59e0b',
                text: `Found ${signals.foundPhrases.length} common AI-style phrase${signals.foundPhrases.length > 1 ? 's' : ''}: ${signals.foundPhrases.slice(0, 5).map(p => `"${p}"`).join(', ')}`
            });
        } else {
            indicators.push({
                icon: 'circle-check',
                color: '#10b981',
                text: 'No classic AI filler phrases detected.'
            });
        }
        if (signals.burstinessLabel === 'Uniform') {
            indicators.push({ icon: 'wave-square', color: '#ef4444', text: 'Uniform sentence lengths — common in AI drafts.' });
        } else if (signals.burstinessLabel === 'High') {
            indicators.push({ icon: 'wave-square', color: '#10b981', text: 'Strong variation in sentence length — typical of human writing.' });
        }
        if (signals.hasContractions) {
            indicators.push({ icon: 'comment', color: '#10b981', text: 'Natural conversational phrasing / contractions detected.' });
        }

        return { aiProb, humanProb, verdictClass, title, confidence, indicators };
    }

    async function analyzeContent() {
        const text = textInput.value.trim();

        if (!text) {
            showError('Please enter some text to analyze.');
            return;
        }
        if (text.length < 50) {
            showError('Please enter at least 50 characters for a reliable check.');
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

        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
        loading.style.display = 'block';
        resultCard.style.display = 'none';
        errorMessage.style.display = 'none';

        try {
            const response = await fetch(WORKER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, action: 'detect' })
            });

            const data = await response.json();

            if (response.status === 429) {
                loading.style.display = 'none';
                showError(data.message || 'Daily AI limit reached. Please try again tomorrow!');
            } else if (response.status === 403) {
                loading.style.display = 'none';
                showError('Domain not allowed by API proxy. Test on http://localhost:5500 or https://toolsnova.github.io.');
            } else if (data.success) {
                const fullAnalysis = (data.result || '').trim();
                const signals = computeWritingSignals(text);
                const result = combineVerdict(fullAnalysis, signals);

                verdictBanner.className = `ai-verdict-banner ${result.verdictClass}`;
                verdictTitle.textContent = result.title;
                verdictSubtitle.textContent = `Blended score from AI reasoning + writing-pattern analysis`;
                confidenceBadge.textContent = result.confidence;

                aiScore.textContent = `${result.aiProb}%`;
                humanScore.textContent = `${result.humanProb}%`;
                aiBarFill.style.width = `${result.aiProb}%`;
                humanBarFill.style.width = `${result.humanProb}%`;

                metricBurstiness.textContent = signals.burstinessLabel;
                metricVocab.textContent = `${signals.vocabRatio}%`;
                metricAvgSent.textContent = signals.avgSent;
                metricPhrases.textContent = signals.foundPhrases.length;

                analysisText.textContent = fullAnalysis;
                highlightedOutput.innerHTML = signals.highlightHtml;

                indicatorsList.innerHTML = result.indicators.map(ind => `
                    <div class="ai-change-chip-row">
                        <i class="fas fa-${ind.icon}" style="color: ${ind.color};"></i>
                        <span>${escapeHtml(ind.text)}</span>
                    </div>
                `).join('');

                lastReport = `AI Content Detector Report\nVerdict: ${result.title} (${result.confidence})\nAI Probability: ${result.aiProb}% | Human Probability: ${result.humanProb}%\nSentence Variety: ${signals.burstinessLabel} | Vocabulary Richness: ${signals.vocabRatio}% | Avg Words/Sentence: ${signals.avgSent}\n\nAnalysis:\n${fullAnalysis}`;

                tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === 'summary'));
                document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
                document.getElementById('summaryTab')?.classList.add('active');

                loading.style.display = 'none';
                resultCard.style.display = 'block';
                trackToolUsage();
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                throw new Error(data.message || data.error || 'Request failed');
            }
        } catch (error) {
            console.error('Analysis error:', error);
            loading.style.display = 'none';
            showError('Service temporarily unavailable. Please try again.');
        }

        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fas fa-magnifying-glass"></i> Analyze Content';
    }

    analyzeBtn.addEventListener('click', analyzeContent);

    textInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            analyzeContent();
        }
    });

    copyReportBtn?.addEventListener('click', () => {
        if (!lastReport) return;
        navigator.clipboard.writeText(lastReport).then(() => {
            const orig = copyReportBtn.innerHTML;
            copyReportBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            setTimeout(() => { copyReportBtn.innerHTML = orig; }, 1800);
        }).catch(() => showError('Failed to copy report.'));
    });

    newBtn.addEventListener('click', () => {
        textInput.value = '';
        lastReport = '';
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

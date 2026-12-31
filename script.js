// ===== GOOGLE ANALYTICS =====
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-EWG766C86Y', {
    'send_page_view': true,
    'cookie_flags': 'SameSite=None;Secure'
});

// ===== TOOLSNOVA - COMPLETE WITH FIREBASE AUTH =====

// Initialize Firebase
const firebaseConfig = {
    apiKey: "AIzaSyC6rF7Pg7j-NPioZ8Ei70GCj_megjD7UQw",
    authDomain: "toolsnova-user.firebaseapp.com",
    projectId: "toolsnova-user",
    storageBucket: "toolsnova-user.firebasestorage.app",
    messagingSenderId: "907228879212",
    appId: "1:907228879212:web:7e82b085899deb14857b49",
    measurementId: "G-EWG766C86Y"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// ===== DOM ELEMENTS =====
const popularGrid = document.getElementById('popularToolsGrid');
const searchGrid = document.getElementById('searchResultsGrid');
const mediaGrid = document.getElementById('mediaToolsGrid');
const aiGrid = document.getElementById('aiToolsGrid');
const imageGrid = document.getElementById('imageToolsGrid');
const codeGrid = document.getElementById('codeToolsGrid');
const calculatorToolsGrid = document.getElementById('calculatorToolsGrid');
const searchInput = document.getElementById('mainSearchInput');
const popularSection = document.getElementById('popularToolsSection');
const searchSection = document.getElementById('searchResultsSection');
const clearBtn = document.getElementById('clearSearch');
const resultCount = document.getElementById('resultCount');
const themeToggle = document.querySelector('.theme-toggle');
const mobileBtn = document.querySelector('.mobile-menu-btn');
const usesLeft = document.getElementById('usesLeft');
const usageCounter = document.getElementById('usageCounter');
const welcomeMessage = document.getElementById('welcomeMessage');
const userBadge = document.getElementById('userBadge');
const authLinks = document.getElementById('authLinks');
const userMenu = document.getElementById('userMenu');
const userGreeting = document.getElementById('userGreeting');
const logoutBtn = document.getElementById('logoutBtn');
const footerLogout = document.getElementById('footerLogout');
const footerUserInfo = document.getElementById('footerUserInfo');
const footerGuestInfo = document.getElementById('footerGuestInfo');
const footerLogin = document.getElementById('footerLogin');
const footerSignup = document.getElementById('footerSignup');

// ===== GUEST USAGE TRACKING - FIXED VERSION =====
const maxGuestUses = 3;

// Helper function to get current guest uses (unified)
function getCurrentGuestUses() {
    let uses1 = parseInt(localStorage.getItem('toolsnova_guest_uses')) || 0;
    let uses2 = parseInt(localStorage.getItem('toolsnova_tools_used')) || 0;
    // Return the higher value to be safe, and sync them
    const total = Math.max(uses1, uses2);
    if (uses1 !== total || uses2 !== total) {
        localStorage.setItem('toolsnova_guest_uses', total);
        localStorage.setItem('toolsnova_tools_used', total);
    }
    return total;
}

// Update global variable
let guestUses = getCurrentGuestUses();

// ===== TOOLS DATABASE - ONLY TOOLS THAT EXIST IN tools.html =====
const tools = [
    { id: 1, name: "YouTube Thumbnail Downloader", desc: "Download any video thumbnail in HD quality", icon: "fa-brands fa-youtube", cat: "media", popular: true, url: "tools/yt-thumbnail.html", keywords: "yt thumb thumbnail image cover picture photo download save hd 1080p maxres youtube video grabber" },
    { id: 2, name: "YouTube to MP3", desc: "Convert YouTube videos to MP3 audio", icon: "fa-solid fa-music", cat: "media", popular: true, url: "https://toolsnova.github.io/YouTube-to-MP3-ToolsNova/", keywords: "yt mp3 audio music song sound download downloader convert converter extract video youtube" },
    { id: 3, name: "YouTube Transcript Generator", desc: "Get transcripts from any YouTube video", icon: "fa-solid fa-closed-captioning", cat: "media", popular: true, url: "tools/yt-transcript.html", keywords: "yt transcript captions subtitles cc srt vtt txt text script extract youtube video" },
    { id: 4, name: "Image Compressor", desc: "Reduce image file size without losing quality", icon: "fa-solid fa-compress", cat: "media", popular: false, url: "tools/image-compressor.html", keywords: "compress shrink optimize smaller size kb mb photo pic picture image jpg jpeg png webp reduce" },
    { id: 5, name: "QR Code Generator", desc: "Create QR codes for URLs, text, WiFi", icon: "fa-solid fa-qrcode", cat: "media", popular: true, url: "tools/qr-generator.html", keywords: "qr qrcode barcode scan link url wifi text generator maker create" },
    { id: 7, name: "Background Remover", desc: "Remove image backgrounds with AI", icon: "fa-solid fa-eraser", cat: "ai", popular: true, url: "tools/background-remover.html", keywords: "bg remove background eraser cutout transparent png photo pic picture ai backdrop clear" },
    { id: 8, name: "AI Content Detector", desc: "Check if text was written by AI", icon: "fa-solid fa-robot", cat: "ai", popular: true, url: "tools/ai-content-detector.html", keywords: "ai detector check chatgpt gpt human written plagiarism text scanner analyzer" },
    { id: 9, name: "AI Grammar Checker", desc: "Fix grammar and spelling mistakes", icon: "fa-solid fa-spell-check", cat: "ai", popular: false, url: "tools/ai-grammar-checker.html", keywords: "grammar spell spelling punctuation proofread fix check correct writing english text ai" },
    { id: 10, name: "AI Text Summarizer", desc: "Summarize long articles and texts", icon: "fa-solid fa-compress-alt", cat: "ai", popular: false, url: "tools/ai-text-summarizer.html", keywords: "summarize summary summariser tldr shorten article essay notes key points bullet ai text" },
    { id: 11, name: "Image Editor", desc: "Crop, rotate, adjust images", icon: "fa-solid fa-paint-brush", cat: "image", popular: true, url: "tools/image-editor.html", keywords: "edit photo pic picture image filters adjust crop rotate flip draw effects" },
    { id: 12, name: "Image to PNG Converter", desc: "Convert images to PNG format", icon: "fa-solid fa-file-image", cat: "image", popular: true, url: "tools/image-to-png.html", keywords: "convert converter png jpg jpeg webp gif bmp image photo pic format change" },
    { id: 13, name: "Screenshot to Text (OCR)", desc: "Extract text from images", icon: "fa-solid fa-file-lines", cat: "image", popular: true, url: "tools/ocr.html", keywords: "ocr screenshot image photo pic to text extract read scan words copy character recognition" },
    { id: 14, name: "Brightness & Contrast", desc: "Adjust image brightness and contrast", icon: "fa-solid fa-sun", cat: "image", popular: false, url: "tools/brightness-contrast.html", keywords: "bright brightness contrast lighten darken exposure lighting photo pic picture image adjust" },
    { id: 15, name: "Crop & Rotate", desc: "Crop, rotate, and flip images", icon: "fa-solid fa-crop", cat: "image", popular: true, url: "tools/crop-rotate.html", keywords: "crop rotate flip turn trim cut photo pic picture image mirror" },
    { id: 16, name: "Resize Image", desc: "Change image dimensions", icon: "fa-solid fa-expand", cat: "image", popular: true, url: "tools/resize-image.html", keywords: "resize scale dimension width height px pixel size photo pic picture image shrink enlarge" },
    { id: 17, name: "Python Editor", desc: "Write and run Python code online", icon: "fa-brands fa-python", cat: "code", popular: true, url: "tools/python-editor.html", keywords: "py python ide compiler run runner execute code script editor sandbox online dev" },
    { id: 18, name: "Live HTML/CSS/JS Editor", desc: "Live preview HTML, CSS, JavaScript", icon: "fa-brands fa-html5", cat: "code", popular: true, url: "tools/live-editor.html", keywords: "html css js javascript codepen playground sandbox web live editor code preview dev" },
    { id: 19, name: "JSON Formatter", desc: "Format and validate JSON data", icon: "fa-solid fa-code", cat: "code", popular: true, url: "tools/json-formatter.html", keywords: "json format formatter beautify prettify validate validator minify parser tree api code dev" },
    { id: 20, name: "CSS Minifier", desc: "Compress CSS code", icon: "fa-brands fa-css3", cat: "code", popular: false, url: "tools/css-minifier.html", keywords: "css minify minifier compress optimize shrink stylesheet style code dev" },
    { id: 21, name: "HTML Preview", desc: "Live HTML rendering", icon: "fa-brands fa-html5", cat: "code", popular: false, url: "tools/html-preview.html", keywords: "html preview viewer render test live editor code webpage dev" },
    { id: 22, name: "Age Calculator", desc: "Calculate exact age in years, months, days", icon: "fa-solid fa-cake-candles", cat: "calc", popular: true, url: "tools/age-calculator.html", keywords: "age birthday dob birth date years months days calculator calc how old" },
    { id: 23, name: "Discount Calculator", desc: "Calculate sale prices and discounts", icon: "fa-solid fa-tags", cat: "calc", popular: true, url: "tools/discount-calculator.html", keywords: "discount sale price off percent percentage savings money shopping calculator calc" },
    { id: 24, name: "Currency Converter", desc: "Convert between currencies with live rates", icon: "fa-solid fa-coins", cat: "calc", popular: true, url: "tools/currency-converter.html", keywords: "currency money forex exchange rate convert converter usd eur inr gbp jpy cad aud calculator calc" },
    { id: 25, name: "BMI Calculator", desc: "Calculate Body Mass Index", icon: "fa-solid fa-weight-scale", cat: "calc", popular: false, url: "tools/bmi-calculator.html", keywords: "bmi body mass index weight height health fitness calculator calc" }
];

// ===== DISPLAY TOOLS (whole card clickable + category accent) =====
function displayTools(grid, items) {
    if (!grid) return;
    let html = '';
    for (let i = 0; i < items.length; i++) {
        const t = items[i];
        html += `
            <a href="${t.url}" class="tool-card tool-link cat-${t.cat}" onclick="return handleToolClick(event, ${t.id})">
                <div class="tool-icon"><i class="${t.icon}"></i></div>
                <h3>${t.name}</h3>
                <p>${t.desc}</p>
                <div class="tool-meta">
                    <span class="tool-category">${t.cat}</span>
                    <span class="tool-arrow"><i class="fa-solid fa-arrow-right"></i></span>
                </div>
            </a>
        `;
    }
    grid.innerHTML = html;
}

// ===== CHECK IF USER CAN USE TOOL =====
function canUseTool() {
    const user = auth.currentUser;
    // Logged in users have unlimited access
    if (user) return true;
    
    // Get current guest uses
    const currentUses = getCurrentGuestUses();
    return currentUses < maxGuestUses;
}

// ===== TRACK TOOL USAGE (only for guests) =====
function trackToolUse() {
    const user = auth.currentUser;
    if (user) return true; // No tracking for logged in users
    
    // Get current guest uses
    let currentUses = getCurrentGuestUses();
    
    if (currentUses >= maxGuestUses) {
        console.log('Guest limit reached - blocking usage');
        return false;
    }
    
    // Increment and save to BOTH keys for compatibility
    const newUses = currentUses + 1;
    localStorage.setItem('toolsnova_guest_uses', newUses);
    localStorage.setItem('toolsnova_tools_used', newUses);
    
    // Update global variable and display
    guestUses = newUses;
    updateGuestDisplay();
    
    console.log(`Guest use tracked: ${newUses}/${maxGuestUses}`);
    
    // Show warning when reaching limit
    if (newUses === maxGuestUses) {
        showNotification('Last free use! Sign up for unlimited access.', 'warning');
    }
    
    return true;
}

// ===== UPDATE GUEST DISPLAY =====
function updateGuestDisplay() {
    const currentUses = getCurrentGuestUses();
    const remaining = Math.max(0, maxGuestUses - currentUses);
    
    // Update global variable
    guestUses = currentUses;
    
    // Update UI elements (preserve inner HTML / signup link inside #usageCounter)
    if (usesLeft) {
        usesLeft.textContent = remaining;
    } else if (usageCounter) {
        usageCounter.textContent = `${remaining}/${maxGuestUses} uses left`;
    }
    
    // Update user badge
    if (userBadge && !auth.currentUser) {
        if (remaining === 0) {
            userBadge.textContent = 'Limit reached - Sign up!';
            userBadge.style.background = '#ef4444';
        } else {
            userBadge.textContent = `Guest: ${remaining}/3 uses left`;
            userBadge.style.background = '#f59e0b';
        }
    }
}

// ===== HANDLE TOOL CLICK =====
window.handleToolClick = function(event, toolId) {
    if (!canUseTool()) {
        event.preventDefault();
        showNotification('You have used all 3 guest tries. Please sign up for unlimited access!', 'error');
        setTimeout(() => { window.location.href = 'signup.html'; }, 2000);
        return false;
    }
    return true;
};

// ===== LOAD TOOLS =====
const popularTools = tools.filter(t => t.popular).slice(0, 8);
if (popularGrid) displayTools(popularGrid, popularTools);
if (mediaGrid) displayTools(mediaGrid, tools.filter(t => t.cat === 'media').slice(0, 3));
if (aiGrid) displayTools(aiGrid, tools.filter(t => t.cat === 'ai').slice(0, 3));
if (imageGrid) displayTools(imageGrid, tools.filter(t => t.cat === 'image').slice(0, 3));
if (codeGrid) displayTools(codeGrid, tools.filter(t => t.cat === 'code').slice(0, 3));
if (calculatorToolsGrid) displayTools(calculatorToolsGrid, tools.filter(t => t.cat === 'calc').slice(0, 3));

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'info') {
    let notification = document.getElementById('globalNotification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'globalNotification';
        notification.className = 'global-notification';
        document.body.appendChild(notification);
    }
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    
    notification.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
    notification.className = `global-notification ${type} show`;
    
    setTimeout(() => { notification.classList.remove('show'); }, 3000);
}

// Add notification styles
if (!document.getElementById('notificationStyle')) {
    const notificationStyle = document.createElement('style');
    notificationStyle.id = 'notificationStyle';
    notificationStyle.textContent = `
        .global-notification {
            position: fixed;
            top: 80px;
            right: 30px;
            background: var(--bg-primary);
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 14px 24px;
            display: flex;
            align-items: center;
            gap: 12px;
            box-shadow: 0 10px 25px -5px rgba(0,0,0,0.2);
            z-index: 10002;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            font-size: 0.9rem;
            font-weight: 500;
            min-width: 280px;
        }
        .global-notification.show { transform: translateX(0); }
        .global-notification.success { border-left: 4px solid #10b981; }
        .global-notification.success i { color: #10b981; }
        .global-notification.error { border-left: 4px solid #ef4444; }
        .global-notification.error i { color: #ef4444; }
        .global-notification.warning { border-left: 4px solid #f59e0b; }
        .global-notification.warning i { color: #f59e0b; }
        @media (max-width: 768px) {
            .global-notification { top: 70px; right: 20px; left: 20px; transform: translateY(-100px); min-width: auto; }
            .global-notification.show { transform: translateY(0); }
        }
    `;
    document.head.appendChild(notificationStyle);
}

// ===== LOGOUT WITH CONFIRMATION POPUP =====
function showLogoutConfirmation() {
    let modalOverlay = document.getElementById('logoutModal');
    if (!modalOverlay) {
        modalOverlay = document.createElement('div');
        modalOverlay.id = 'logoutModal';
        modalOverlay.className = 'modal-overlay';
        document.body.appendChild(modalOverlay);
    }
    
    modalOverlay.innerHTML = `
        <div class="modal-container" style="max-width: 380px;">
            <div class="modal-header">
                <h3><i class="fas fa-sign-out-alt" style="color: var(--warning);"></i> Confirm Logout</h3>
                <button class="modal-close" onclick="closeLogoutModal()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
                <p>Are you sure you want to logout?</p>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 8px;">You will need to login again to access your account.</p>
            </div>
            <div class="modal-footer">
                <button class="modal-btn modal-btn-cancel" onclick="closeLogoutModal()">Cancel</button>
                <button class="modal-btn modal-btn-confirm" id="confirmLogoutBtn">Logout</button>
            </div>
        </div>
    `;
    
    modalOverlay.classList.add('active');
    
    const confirmBtn = document.getElementById('confirmLogoutBtn');
    if (confirmBtn) {
        confirmBtn.onclick = () => {
            closeLogoutModal();
            executeLogout();
        };
    }
    
    const handleEscape = (e) => {
        if (e.key === 'Escape') { closeLogoutModal(); document.removeEventListener('keydown', handleEscape); }
    };
    document.addEventListener('keydown', handleEscape);
}

function closeLogoutModal() {
    const modal = document.getElementById('logoutModal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => { modal.innerHTML = ''; }, 300);
    }
}

function executeLogout() {
    auth.signOut().then(() => {
        showNotification('Logged out successfully!', 'success');
        setTimeout(() => { window.location.href = 'index.html'; }, 1500);
    }).catch((error) => {
        showNotification('Error logging out: ' + error.message, 'error');
    });
}

window.closeLogoutModal = closeLogoutModal;

// ===== DELETE ACCOUNT FUNCTION =====
window.deleteUserAccount = function() {
    const user = auth.currentUser;
    if (!user) {
        showNotification('You need to be logged in to delete your account.', 'error');
        return;
    }
    
    let modalOverlay = document.getElementById('deleteAccountModal');
    if (!modalOverlay) {
        modalOverlay = document.createElement('div');
        modalOverlay.id = 'deleteAccountModal';
        modalOverlay.className = 'modal-overlay';
        document.body.appendChild(modalOverlay);
    }
    
    modalOverlay.innerHTML = `
        <div class="modal-container" style="max-width: 450px;">
            <div class="modal-header" style="border-bottom-color: #ef4444;">
                <h3><i class="fas fa-exclamation-triangle" style="color: #ef4444;"></i> Delete Account - Permanent!</h3>
                <button class="modal-close" onclick="closeDeleteAccountModal()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
                <p style="margin-bottom: 16px;">Are you sure you want to permanently delete your account?</p>
                <div class="warning-text" style="background: rgba(239,68,68,0.15); margin-bottom: 16px;">
                    <i class="fas fa-skull-crossbones"></i> <strong>This action CANNOT be undone!</strong>
                </div>
                <p style="color: var(--text-secondary); font-size: 0.9rem;">The following will be deleted:</p>
                <ul style="margin: 8px 0 16px 20px; color: var(--text-secondary); font-size: 0.85rem;">
                    <li>• Your account and email address</li>
                    <li>• All your chat history</li>
                    <li>• All your saved data</li>
                </ul>
                <div class="warning-text" style="margin-top: 16px;">
                    <i class="fas fa-exclamation-circle"></i>
                    <span>Type <strong style="color: #ef4444;">DELETE</strong> to confirm</span>
                </div>
                <input type="text" id="deleteConfirmInput" placeholder="Type DELETE to confirm" 
                    style="width: 100%; margin-top: 16px; padding: 12px 16px; border: 2px solid var(--border); border-radius: 12px; 
                    background: var(--bg-primary); color: var(--text-primary); font-size: 1rem; outline: none;">
            </div>
            <div class="modal-footer">
                <button class="modal-btn modal-btn-cancel" onclick="closeDeleteAccountModal()">Cancel</button>
                <button class="modal-btn modal-btn-danger" id="confirmDeleteBtn" disabled style="opacity: 0.5;">Delete Account</button>
            </div>
        </div>
    `;
    
    modalOverlay.classList.add('active');
    
    const confirmInput = document.getElementById('deleteConfirmInput');
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    
    if (confirmInput && confirmBtn) {
        confirmInput.oninput = (e) => {
            if (e.target.value === 'DELETE') {
                confirmBtn.disabled = false;
                confirmBtn.style.opacity = '1';
            } else {
                confirmBtn.disabled = true;
                confirmBtn.style.opacity = '0.5';
            }
        };
        
        confirmBtn.onclick = () => {
            if (confirmInput.value === 'DELETE') {
                closeDeleteAccountModal();
                executeAccountDeletion();
            }
        };
    }
}

function closeDeleteAccountModal() {
    const modal = document.getElementById('deleteAccountModal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => { modal.innerHTML = ''; }, 300);
    }
}

function executeAccountDeletion() {
    const user = auth.currentUser;
    if (!user) return;
    
    showNotification('Authenticating...', 'info');
    
    const password = prompt("For security, enter your password to confirm deletion:");
    if (!password) {
        showNotification('Password required to delete account', 'error');
        return;
    }
    
    const credential = firebase.auth.EmailAuthProvider.credential(user.email, password);
    
    user.reauthenticateWithCredential(credential)
        .then(() => {
            showNotification('Deleting your account...', 'info');
            return user.delete();
        })
        .then(() => {
            localStorage.clear();
            showNotification('Account deleted successfully!', 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 2000);
        })
        .catch((error) => {
            if (error.code === 'auth/wrong-password') {
                showNotification('Wrong password!', 'error');
            } else {
                showNotification('Error: ' + error.message, 'error');
            }
        });
}

window.closeDeleteAccountModal = closeDeleteAccountModal;

// ===== AUTH STATE =====
auth.onAuthStateChanged((user) => {
    if (user) {
        if (authLinks) authLinks.style.display = 'none';
        if (userMenu) { userMenu.style.display = 'flex'; if (userGreeting) userGreeting.textContent = `Hi, ${user.email.split('@')[0]}`; }
        if (footerLogin) footerLogin.style.display = 'none';
        if (footerSignup) footerSignup.style.display = 'none';
        if (footerLogout) footerLogout.style.display = 'block';
        if (footerGuestInfo) footerGuestInfo.style.display = 'none';
        if (footerUserInfo) footerUserInfo.style.display = 'flex';
        if (usageCounter) usageCounter.style.display = 'none';
        if (welcomeMessage) welcomeMessage.style.display = 'inline-flex';
        if (userBadge) userBadge.textContent = 'Unlimited Access';
    } else {
        if (authLinks) authLinks.style.display = 'flex';
        if (userMenu) userMenu.style.display = 'none';
        if (footerLogin) footerLogin.style.display = 'block';
        if (footerSignup) footerSignup.style.display = 'block';
        if (footerLogout) footerLogout.style.display = 'none';
        if (footerGuestInfo) footerGuestInfo.style.display = 'flex';
        if (footerUserInfo) footerUserInfo.style.display = 'none';
        if (usageCounter) usageCounter.style.display = 'inline-flex';
        if (welcomeMessage) welcomeMessage.style.display = 'none';
        updateGuestDisplay();
    }
});

// ===== LOGOUT BUTTONS =====
if (logoutBtn) logoutBtn.onclick = (e) => { e.preventDefault(); showLogoutConfirmation(); };
if (footerLogout) footerLogout.onclick = (e) => { e.preventDefault(); showLogoutConfirmation(); };

// ===== SMART SEARCH (aliases, multi-word, typo tolerance, relevance ranking) =====
function normalizeSearchText(str) {
    return String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    const prev = new Array(b.length + 1);
    const curr = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
        curr[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
        }
        for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
    }
    return prev[b.length];
}

function scoreToolMatch(tool, rawQuery) {
    const query = normalizeSearchText(rawQuery);
    if (!query) return 0;

    const name = normalizeSearchText(tool.name);
    const desc = normalizeSearchText(tool.desc);
    const cat = normalizeSearchText(tool.cat);
    const keywords = normalizeSearchText(tool.keywords || '');
    const haystack = `${name} ${keywords} ${desc} ${cat}`;
    const hayWords = haystack.split(' ');
    const nameWords = name.split(' ');

    // Phrase bonuses
    let score = 0;
    if (name === query) score += 200;
    else if (name.startsWith(query)) score += 120;
    else if (name.includes(query)) score += 80;
    else if (keywords.includes(query)) score += 50;
    else if (desc.includes(query)) score += 30;

    // Multi-word + fuzzy token matching
    const tokens = query.split(' ');
    let matchedTokens = 0;
    for (const token of tokens) {
        if (nameWords.some(w => w === token)) {
            score += 40;
            matchedTokens++;
        } else if (nameWords.some(w => w.startsWith(token))) {
            score += 30;
            matchedTokens++;
        } else if (name.includes(token)) {
            score += 22;
            matchedTokens++;
        } else if (keywords.split(' ').some(w => w === token || w.startsWith(token))) {
            score += 18;
            matchedTokens++;
        } else if (desc.includes(token) || cat === token) {
            score += 10;
            matchedTokens++;
        } else if (token.length >= 4) {
            const maxDist = token.length >= 7 ? 2 : 1;
            let bestDist = maxDist + 1;
            for (const w of hayWords) {
                if (w.length < 3) continue;
                const d = editDistance(token, w);
                if (d < bestDist) bestDist = d;
            }
            if (bestDist <= maxDist) {
                score += bestDist === 1 ? 10 : 4;
                matchedTokens++;
            }
        }
    }

    // Require every word in a multi-word query to match (exact, alias, or typo)
    if (matchedTokens < tokens.length) return 0;
    return score;
}

function escapeSearchHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function runToolSearch(rawValue) {
    const value = rawValue.trim();
    if (value.length > 0) {
        const results = tools
            .map(tool => ({ tool, score: scoreToolMatch(tool, value) }))
            .filter(entry => entry.score > 0)
            .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
            .map(entry => entry.tool);

        if (resultCount) resultCount.textContent = `(${results.length} ${results.length === 1 ? 'tool' : 'tools'})`;
        if (results.length > 0) {
            displayTools(searchGrid, results);
        } else {
            searchGrid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:60px;">
                <i class="fas fa-search" style="font-size: 3rem; opacity: 0.5;"></i>
                <h3>No tools found for "${escapeSearchHtml(value)}"</h3>
                <p style="color: var(--text-secondary); margin-top: 8px;">Try keywords like <strong>yt</strong>, <strong>bg</strong>, <strong>image</strong>, <strong>ai</strong>, <strong>json</strong>, or <strong>calculator</strong>.</p>
            </div>`;
        }
        if (popularSection) popularSection.style.display = 'none';
        if (searchSection) searchSection.style.display = 'block';
    } else {
        if (popularSection) popularSection.style.display = 'block';
        if (searchSection) searchSection.style.display = 'none';
    }
}

if (searchInput) {
    searchInput.oninput = function() {
        runToolSearch(this.value);
    };
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            this.value = '';
            runToolSearch('');
        }
    });
}

if (clearBtn) {
    clearBtn.onclick = () => {
        if (searchInput) {
            searchInput.value = '';
            searchInput.focus();
        }
        runToolSearch('');
    };
}

// Quick search chips on homepage
document.querySelectorAll('.quick-chip').forEach(chip => {
    chip.addEventListener('click', () => {
        const q = chip.getAttribute('data-query') || '';
        if (searchInput) {
            searchInput.value = q;
            runToolSearch(q);
            const targetSection = document.getElementById('searchResultsSection');
            if (targetSection) targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ===== DARK MODE (unified persistence key across navbar, mobile & sidebar) =====
function applyDarkMode(isDark) {
    document.body.classList.toggle('dark-mode', isDark);
    localStorage.setItem('toolsnova_darkmode', String(isDark));
    localStorage.setItem('darkMode', String(isDark));
    const mainIcon = document.querySelector('.theme-toggle i');
    if (mainIcon) mainIcon.className = isDark ? 'fas fa-sun' : 'far fa-moon';
    const desktopBtn = document.getElementById('desktopDarkToggle');
    if (desktopBtn) desktopBtn.innerHTML = isDark ? '<i class="fas fa-sun"></i><span>Light Mode</span>' : '<i class="fas fa-moon"></i><span>Dark Mode</span>';
    const mobileBtnToggle = document.getElementById('mobileDarkToggle');
    if (mobileBtnToggle) mobileBtnToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i> Light Mode' : '<i class="fas fa-moon"></i> Dark Mode';
}

const savedDark = localStorage.getItem('toolsnova_darkmode');
const legacyDark = localStorage.getItem('darkMode');
if (savedDark === 'true' || (savedDark === null && legacyDark === 'true')) {
    applyDarkMode(true);
}

if (themeToggle) {
    themeToggle.onclick = function() {
        applyDarkMode(!document.body.classList.contains('dark-mode'));
    };
}

// ===== MOBILE MENU =====
if (mobileBtn) {
    const overlay = document.createElement('div');
    overlay.className = 'mobile-menu-overlay';
    const menu = document.createElement('div');
    menu.className = 'mobile-menu';
    document.body.appendChild(overlay);
    document.body.appendChild(menu);
    
    function updateMobileMenu() {
        const user = auth.currentUser;
        const isInTools = window.location.pathname.includes('/tools/');
        const isSatellite = window.location.pathname.includes('/YouTube-to-MP3-ToolsNova');
        
        // Use absolute URLs on satellite
        let basePath;
        if (isSatellite) {
            basePath = 'https://toolsnova.github.io/';
        } else {
            basePath = isInTools ? '../' : './';
        }
        
        const currentPath = window.location.pathname;
        const activeHash = currentPath.includes('tools.html') ? window.location.hash.replace('#', '') : '';
        const isDark = document.body.classList.contains('dark-mode');
        const isMobileActive = (href) => {
            if (href === 'index.html' && (currentPath === '/' || currentPath === '/index.html' || currentPath.endsWith('index.html'))) return true;
            if (href === 'tools.html' && currentPath.includes('tools.html') && !window.location.hash) return true;
            if (href === 'changelog.html' && currentPath.includes('changelog')) return true;
            if (href === 'about.html' && currentPath.includes('about')) return true;
            if (href === 'privacy.html' && currentPath.includes('privacy')) return true;
            if (href === 'terms.html' && currentPath.includes('terms')) return true;
            if (href === 'contact.html' && currentPath.includes('contact')) return true;
            return false;
        };
        const userName = user ? user.email.split('@')[0] : '';
        const userInitial = userName ? userName.charAt(0).toUpperCase() : 'U';

        let menuLinks = `
            <div class="mobile-menu-header">
                <a href="${basePath}index.html" class="mobile-menu-logo">
                    <span class="sidebar-logo-mark"><i class="fas fa-star"></i></span>
                    <span class="sidebar-logo-text">ToolsNova</span>
                </a>
                <button type="button" class="mobile-menu-close" aria-label="Close menu"><i class="fas fa-times"></i></button>
            </div>
            <div class="mobile-menu-nav">
                <div class="mobile-menu-section">
                    <a href="${basePath}index.html" class="mobile-link ${isMobileActive('index.html') ? 'active' : ''}"><i class="fas fa-home"></i><span>Home</span></a>
                    <a href="${basePath}tools.html" class="mobile-link ${isMobileActive('tools.html') ? 'active' : ''}"><i class="fas fa-border-all"></i><span>All Tools</span></a>
                    <a href="${basePath}changelog.html" class="mobile-link ${isMobileActive('changelog.html') ? 'active' : ''}"><i class="fas fa-rocket"></i><span>What's New</span></a>
                </div>
                <div class="mobile-menu-category-title">Categories</div>
                <div class="mobile-menu-section">
                    <a href="${basePath}tools.html#media" class="mobile-link cat-link-media ${activeHash === 'media' ? 'active' : ''}"><i class="fas fa-video"></i><span>Media Tools</span></a>
                    <a href="${basePath}tools.html#ai" class="mobile-link cat-link-ai ${activeHash === 'ai' ? 'active' : ''}"><i class="fas fa-wand-magic-sparkles"></i><span>AI Tools</span></a>
                    <a href="${basePath}tools.html#image" class="mobile-link cat-link-image ${activeHash === 'image' ? 'active' : ''}"><i class="fas fa-image"></i><span>Image Editor</span></a>
                    <a href="${basePath}tools.html#code" class="mobile-link cat-link-code ${activeHash === 'code' ? 'active' : ''}"><i class="fas fa-code"></i><span>Code Editors</span></a>
                    <a href="${basePath}tools.html#calc" class="mobile-link cat-link-calc ${activeHash === 'calc' ? 'active' : ''}"><i class="fas fa-calculator"></i><span>Calculators</span></a>
                </div>
                <div class="mobile-menu-category-title">Company</div>
                <div class="mobile-menu-section">
                    <a href="${basePath}about.html" class="mobile-link ${isMobileActive('about.html') ? 'active' : ''}"><i class="fas fa-info-circle"></i><span>About</span></a>
                    <a href="${basePath}privacy.html" class="mobile-link ${isMobileActive('privacy.html') ? 'active' : ''}"><i class="fas fa-shield-alt"></i><span>Privacy</span></a>
                    <a href="${basePath}terms.html" class="mobile-link ${isMobileActive('terms.html') ? 'active' : ''}"><i class="fas fa-file-contract"></i><span>Terms</span></a>
                    <a href="${basePath}contact.html" class="mobile-link ${isMobileActive('contact.html') ? 'active' : ''}"><i class="fas fa-envelope"></i><span>Contact</span></a>
                </div>
            </div>
            <div class="mobile-menu-footer">
                <button type="button" class="mobile-link" id="mobileDarkToggle">
                    <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}"></i><span>${isDark ? 'Light Mode' : 'Dark Mode'}</span>
                </button>`;
        
        if (user) {
            menuLinks += `
                <div class="mobile-user-info">
                    <span class="sidebar-avatar">${userInitial}</span>
                    <span class="sidebar-user-name">${userName}</span>
                </div>
                <a href="#" class="mobile-link mobile-logout" id="mobileLogout"><i class="fas fa-sign-out-alt"></i><span>Logout</span></a>
                <a href="#" class="mobile-link mobile-delete" id="mobileDeleteAccount"><i class="fas fa-trash-alt"></i><span>Delete Account</span></a>`;
        } else {
            menuLinks += `
                <a href="${basePath}login.html" class="mobile-link"><i class="fas fa-sign-in-alt"></i><span>Login</span></a>
                <a href="${basePath}signup.html" class="mobile-link mobile-cta"><i class="fas fa-user-plus"></i><span>Sign Up</span></a>`;
        }
        menuLinks += `</div>`;
        menu.innerHTML = menuLinks;
        
        document.querySelector('.mobile-menu-close')?.addEventListener('click', closeMenu);
        menu.querySelectorAll('a.mobile-link').forEach(a => {
            if (a.id !== 'mobileLogout' && a.id !== 'mobileDeleteAccount') {
                a.addEventListener('click', closeMenu);
            }
        });
        document.getElementById('mobileLogout')?.addEventListener('click', (e) => { e.preventDefault(); closeMenu(); showLogoutConfirmation(); });
        document.getElementById('mobileDeleteAccount')?.addEventListener('click', (e) => { e.preventDefault(); closeMenu(); window.deleteUserAccount(); });
        
        const mobileDarkToggle = document.getElementById('mobileDarkToggle');
        if (mobileDarkToggle) {
            mobileDarkToggle.onclick = (e) => {
                e.preventDefault();
                applyDarkMode(!document.body.classList.contains('dark-mode'));
            };
        }
    }
    
    updateMobileMenu();
    window.addEventListener('hashchange', updateMobileMenu);
    auth.onAuthStateChanged(() => updateMobileMenu());
    
    function closeMenu() { menu.classList.remove('active'); overlay.classList.remove('active'); document.body.style.overflow = ''; }
    overlay.onclick = closeMenu;
    
    let isDragging = false, moved = false, offsetX = 0, offsetY = 0;
    const savedX = localStorage.getItem('btn_x'), savedY = localStorage.getItem('btn_y');
    if (savedX && savedY) {
        let x = parseInt(savedX), y = parseInt(savedY);
        const maxX = window.innerWidth - mobileBtn.offsetWidth, maxY = window.innerHeight - mobileBtn.offsetHeight;
        mobileBtn.style.left = Math.max(0, Math.min(x, maxX)) + "px";
        mobileBtn.style.top = Math.max(0, Math.min(y, maxY)) + "px";
        mobileBtn.style.right = "auto";
    }
    
    function openMenu() { menu.classList.add('active'); overlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
    window.openMenu = openMenu;
    
    mobileBtn.ontouchstart = (e) => { isDragging = true; moved = false; const touch = e.touches[0]; offsetX = touch.clientX - mobileBtn.offsetLeft; offsetY = touch.clientY - mobileBtn.offsetTop; };
    mobileBtn.ontouchmove = (e) => { if (!isDragging) return; moved = true; const touch = e.touches[0]; let x = touch.clientX - offsetX, y = touch.clientY - offsetY; const maxX = window.innerWidth - mobileBtn.offsetWidth, maxY = window.innerHeight - mobileBtn.offsetHeight; mobileBtn.style.left = Math.max(0, Math.min(x, maxX)) + "px"; mobileBtn.style.top = Math.max(0, Math.min(y, maxY)) + "px"; mobileBtn.style.right = "auto"; };
    mobileBtn.ontouchend = (e) => { isDragging = false; if (!moved) { e.preventDefault(); openMenu(); } const rect = mobileBtn.getBoundingClientRect(); let finalX = rect.left < window.innerWidth / 2 ? 10 : window.innerWidth - mobileBtn.offsetWidth - 10; mobileBtn.style.left = finalX + "px"; localStorage.setItem('btn_x', mobileBtn.getBoundingClientRect().left); localStorage.setItem('btn_y', mobileBtn.getBoundingClientRect().top); };
    mobileBtn.onclick = () => { if (!isDragging && !moved) openMenu(); };
}

// ===== DESKTOP SIDEBAR =====
let sidebarInitialized = false;
function initDesktopSidebar() {
    if (sidebarInitialized || window.innerWidth <= 768) return;
    let sidebar = document.getElementById('desktopSidebar');
    let toggleBtn = document.querySelector('.desktop-sidebar-toggle');
    if (!sidebar) { sidebar = document.createElement('div'); sidebar.className = 'desktop-sidebar'; sidebar.id = 'desktopSidebar'; document.body.appendChild(sidebar); }
    if (!toggleBtn) { toggleBtn = document.createElement('button'); toggleBtn.className = 'desktop-sidebar-toggle'; toggleBtn.innerHTML = '<i class="fas fa-chevron-left"></i>'; document.body.appendChild(toggleBtn); }
    
    const savedState = localStorage.getItem('desktopSidebarOpen');
    const isSidebarOpen = savedState !== 'false';
    if (isSidebarOpen) { sidebar.classList.remove('collapsed'); toggleBtn.innerHTML = '<i class="fas fa-chevron-left"></i>'; document.body.classList.remove('sidebar-collapsed'); }
    else { sidebar.classList.add('collapsed'); toggleBtn.innerHTML = '<i class="fas fa-chevron-right"></i>'; document.body.classList.add('sidebar-collapsed'); }
    sidebarInitialized = true;
    
    function toggleSidebarFunc() {
        const isOpen = !sidebar.classList.contains('collapsed');
        if (isOpen) { sidebar.classList.add('collapsed'); toggleBtn.innerHTML = '<i class="fas fa-chevron-right"></i>'; document.body.classList.add('sidebar-collapsed'); localStorage.setItem('desktopSidebarOpen', 'false'); }
        else { sidebar.classList.remove('collapsed'); toggleBtn.innerHTML = '<i class="fas fa-chevron-left"></i>'; document.body.classList.remove('sidebar-collapsed'); localStorage.setItem('desktopSidebarOpen', 'true'); }
        setTimeout(() => window.dispatchEvent(new Event('resize')), 50);
    }
    toggleBtn.onclick = toggleSidebarFunc;
    
    function updateSidebarContent() {
        const user = auth.currentUser;
        const currentPath = window.location.pathname;
        const isInTools = currentPath.includes('/tools/');
        const isSatellite = currentPath.includes('/YouTube-to-MP3-ToolsNova');
        
        // Set basePath - use absolute URLs on satellite, relative on main site
        let basePath;
        if (isSatellite) {
            basePath = 'https://toolsnova.github.io/';
        } else {
            basePath = isInTools ? '../' : './';
        }
        
        function isActive(href) {
            if (href === 'index.html' && (currentPath === '/' || currentPath === '/index.html' || currentPath.endsWith('index.html'))) return true;
            if (href === 'tools.html' && (currentPath.includes('tools.html') || currentPath === '/tools.html') && !window.location.hash) return true;
            if (href === 'changelog.html' && (currentPath.includes('changelog') || currentPath.includes('changelog.html'))) return true;
            if (href === 'about.html' && (currentPath.includes('about') || currentPath.includes('about.html'))) return true;
            if (href === 'privacy.html' && (currentPath.includes('privacy') || currentPath.includes('privacy.html'))) return true;
            if (href === 'terms.html' && (currentPath.includes('terms') || currentPath.includes('terms.html'))) return true;
            if (href === 'contact.html' && (currentPath.includes('contact') || currentPath.includes('contact.html'))) return true;
            return false;
        }
        const activeHash = currentPath.includes('tools.html') ? window.location.hash.replace('#', '') : '';
        const isDark = document.body.classList.contains('dark-mode');
        const userName = user ? user.email.split('@')[0] : '';
        const userInitial = userName ? userName.charAt(0).toUpperCase() : 'U';
        
        let html = `
            <div class="desktop-sidebar-header">
                <a href="${basePath}index.html" class="desktop-sidebar-logo">
                    <span class="sidebar-logo-mark"><i class="fas fa-star"></i></span>
                    <span class="sidebar-logo-text">ToolsNova</span>
                </a>
            </div>
            <div class="desktop-sidebar-nav">
                <div class="desktop-sidebar-section">
                    <a href="${basePath}index.html" class="desktop-sidebar-link ${isActive('index.html') ? 'active' : ''}" data-tooltip="Home"><i class="fas fa-home"></i><span>Home</span></a>
                    <a href="${basePath}tools.html" class="desktop-sidebar-link ${isActive('tools.html') ? 'active' : ''}" data-tooltip="All Tools"><i class="fas fa-border-all"></i><span>All Tools</span></a>
                    <a href="${basePath}changelog.html" class="desktop-sidebar-link ${isActive('changelog.html') ? 'active' : ''}" data-tooltip="What's New"><i class="fas fa-rocket"></i><span>What's New</span></a>
                </div>
                <div class="desktop-sidebar-category-title">Categories</div>
                <div class="desktop-sidebar-section">
                    <a href="${basePath}tools.html#media" class="desktop-sidebar-link cat-link-media ${activeHash === 'media' ? 'active' : ''}" data-tooltip="Media Tools"><i class="fas fa-video"></i><span>Media Tools</span></a>
                    <a href="${basePath}tools.html#ai" class="desktop-sidebar-link cat-link-ai ${activeHash === 'ai' ? 'active' : ''}" data-tooltip="AI Tools"><i class="fas fa-wand-magic-sparkles"></i><span>AI Tools</span></a>
                    <a href="${basePath}tools.html#image" class="desktop-sidebar-link cat-link-image ${activeHash === 'image' ? 'active' : ''}" data-tooltip="Image Editor"><i class="fas fa-image"></i><span>Image Editor</span></a>
                    <a href="${basePath}tools.html#code" class="desktop-sidebar-link cat-link-code ${activeHash === 'code' ? 'active' : ''}" data-tooltip="Code Editors"><i class="fas fa-code"></i><span>Code Editors</span></a>
                    <a href="${basePath}tools.html#calc" class="desktop-sidebar-link cat-link-calc ${activeHash === 'calc' ? 'active' : ''}" data-tooltip="Calculators"><i class="fas fa-calculator"></i><span>Calculators</span></a>
                </div>
                <div class="desktop-sidebar-category-title">Company</div>
                <div class="desktop-sidebar-section">
                    <a href="${basePath}about.html" class="desktop-sidebar-link ${isActive('about.html') ? 'active' : ''}" data-tooltip="About"><i class="fas fa-info-circle"></i><span>About</span></a>
                    <a href="${basePath}privacy.html" class="desktop-sidebar-link ${isActive('privacy.html') ? 'active' : ''}" data-tooltip="Privacy"><i class="fas fa-shield-alt"></i><span>Privacy</span></a>
                    <a href="${basePath}terms.html" class="desktop-sidebar-link ${isActive('terms.html') ? 'active' : ''}" data-tooltip="Terms"><i class="fas fa-file-contract"></i><span>Terms</span></a>
                    <a href="${basePath}contact.html" class="desktop-sidebar-link ${isActive('contact.html') ? 'active' : ''}" data-tooltip="Contact"><i class="fas fa-envelope"></i><span>Contact</span></a>
                </div>
            </div>
            <div class="desktop-sidebar-footer">
                <button type="button" class="desktop-sidebar-link" id="desktopDarkToggle" data-tooltip="${isDark ? 'Light Mode' : 'Dark Mode'}">
                    <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}"></i><span>${isDark ? 'Light Mode' : 'Dark Mode'}</span>
                </button>`;
        
        if (user) {
            html += `
                <div class="desktop-sidebar-user-info" data-tooltip="${userName}">
                    <span class="sidebar-avatar">${userInitial}</span>
                    <span class="sidebar-user-name">${userName}</span>
                </div>
                <a href="#" class="desktop-sidebar-link desktop-sidebar-logout" id="desktopSidebarLogout" data-tooltip="Logout"><i class="fas fa-sign-out-alt"></i><span>Logout</span></a>
                <a href="#" class="desktop-sidebar-link desktop-sidebar-delete" id="desktopDeleteAccount" data-tooltip="Delete Account"><i class="fas fa-trash-alt"></i><span>Delete Account</span></a>`;
        } else {
            html += `
                <a href="${basePath}login.html" class="desktop-sidebar-link" data-tooltip="Login"><i class="fas fa-sign-in-alt"></i><span>Login</span></a>
                <a href="${basePath}signup.html" class="desktop-sidebar-link desktop-sidebar-cta" data-tooltip="Sign Up"><i class="fas fa-user-plus"></i><span>Sign Up</span></a>`;
        }
        html += `</div>`;
        
        if (sidebar.innerHTML !== html) sidebar.innerHTML = html;
        
        document.getElementById('desktopDarkToggle')?.addEventListener('click', () => {
            applyDarkMode(!document.body.classList.contains('dark-mode'));
        });
        
        document.getElementById('desktopSidebarLogout')?.addEventListener('click', (e) => { 
            e.preventDefault(); 
            showLogoutConfirmation(); 
        });
        
        document.getElementById('desktopDeleteAccount')?.addEventListener('click', (e) => { 
            e.preventDefault(); 
            window.deleteUserAccount(); 
        });
    }
    
    updateSidebarContent();
    window.addEventListener('hashchange', updateSidebarContent);
    
    if (auth) {
        auth.onAuthStateChanged(() => updateSidebarContent());
    }
}

// ===== FAQ ACCORDION FUNCTIONALITY =====
function initFaqAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    if (faqQuestions.length === 0) return;
    
    faqQuestions.forEach(question => {
        question.removeEventListener('click', handleFaqClick);
        question.addEventListener('click', handleFaqClick);
    });
}

function handleFaqClick() {
    const faqItem = this.parentElement;
    const isActive = faqItem.classList.contains('active');
    
    document.querySelectorAll('.faq-item').forEach(item => {
        if (item !== faqItem) {
            item.classList.remove('active');
        }
    });
    
    if (!isActive) {
        faqItem.classList.add('active');
    } else {
        faqItem.classList.remove('active');
    }
}

// ===== ACTIVE NAVIGATION HIGHLIGHT - FIXED =====
function highlightActiveNav() {
    const currentPath = window.location.pathname;
    const currentPage = currentPath.split('/').pop() || 'index.html';
    const isInToolsFolder = currentPath.includes('/tools/');
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        
        if (!href) return;
        
        // Skip ONLY signup link when on signup page
        if (currentPage === 'signup.html' && href.includes('signup')) {
            return; // Don't highlight signup button on signup page
        }
        
        // Skip ONLY login link when on login page
        if (currentPage === 'login.html' && href.includes('login')) {
            return; // Don't highlight login button on login page
        }
        
        if ((href === 'tools.html' || href === './tools.html') && 
            (currentPage === 'tools.html' || isInToolsFolder)) {
            link.classList.add('active');
        }
        else if ((href === 'changelog.html' || href === './changelog.html') && 
                 currentPage === 'changelog.html') {
            link.classList.add('active');
        }
        else if ((href === 'index.html' || href === './index.html') && 
                 (currentPage === 'index.html' || currentPage === '' || currentPath === '/' || currentPath.endsWith('/index.html'))) {
            link.classList.add('active');
        }
        else if ((href === 'about.html' || href === './about.html') && 
                 currentPage === 'about.html') {
            link.classList.add('active');
        }
    });
}

// ===== SATELLITE SITE LINK FIXER - ENHANCED =====
(function fixSatelliteLinks() {
    const isSatellite = window.location.hostname === 'toolsnova.github.io' && 
                        window.location.pathname.includes('/YouTube-to-MP3-ToolsNova');
    
    if (isSatellite) {
        console.log('Satellite mode: Fixing links to point to main site');
        
        const MAIN_SITE = 'https://toolsnova.github.io';
        
        function fixAllLinks() {
            // Fix all types of internal links
            const selectors = [
                'a[href^="./"]',
                'a[href^="../"]', 
                'a[href^="/"]',
                'a[href^="index.html"]',
                'a[href^="tools.html"]',
                'a[href^="about.html"]',
                'a[href^="login.html"]',
                'a[href^="signup.html"]',
                'a[href^="changelog.html"]',
                'a[href^="privacy.html"]',
                'a[href^="terms.html"]',
                'a[href^="contact.html"]',
                '.mobile-link',      // Mobile menu links
                '.desktop-sidebar-link' // Sidebar links
            ];
            
            const links = document.querySelectorAll(selectors.join(','));
            
            links.forEach(link => {
                const originalHref = link.getAttribute('href');
                if (originalHref && !originalHref.startsWith('http') && !originalHref.startsWith('https') && originalHref !== '#') {
                    // Remove leading dots, slashes, and clean the path
                    let cleanPath = originalHref.replace(/^\.\.?\//, '').replace(/^\//, '');
                    
                    // Don't add MAIN_SITE if it's already a full URL
                    if (!cleanPath.startsWith('http')) {
                        link.href = `${MAIN_SITE}/${cleanPath}`;
                    }
                    
                    // Open in same tab (remove target=_blank if exists)
                    if (link.target === '_blank') {
                        link.removeAttribute('target');
                    }
                }
            });
            
            console.log('Satellite: Fixed', links.length, 'links');
        }
        
        // Run immediately
        fixAllLinks();
        
        // Run after a delay for dynamically loaded content
        setTimeout(fixAllLinks, 500);
        setTimeout(fixAllLinks, 1000);
        
        // Observe DOM changes
        const observer = new MutationObserver(function() {
            fixAllLinks();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        
        // When mobile menu opens, fix again
        const mobileBtn = document.querySelector('.mobile-menu-btn');
        if (mobileBtn) {
            mobileBtn.addEventListener('click', function() {
                setTimeout(fixAllLinks, 50);
            });
        }
        
        // When sidebar toggle, fix again
        const sidebarToggle = document.querySelector('.desktop-sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', function() {
                setTimeout(fixAllLinks, 50);
            });
        }
    }
})();

// ===== RESET GUEST USES (for testing - remove in production) =====
window.resetGuestUses = function() {
    localStorage.removeItem('toolsnova_guest_uses');
    localStorage.removeItem('toolsnova_tools_used');
    guestUses = 0;
    updateGuestDisplay();
    showNotification('Guest uses reset to 0/3', 'success');
    console.log('Guest uses reset');
};

window.checkGuestUses = function() {
    const uses = getCurrentGuestUses();
    console.log(`Current guest uses: ${uses}/${maxGuestUses}`);
    console.log(`Auth user: ${auth.currentUser ? 'Logged in' : 'Guest'}`);
    return { uses, maxUses: maxGuestUses, isLoggedIn: !!auth.currentUser };
};

// ===== SHOW LIMIT REACHED MODAL =====
function showLimitReachedModal() {
    // Check if modal already exists
    let modalOverlay = document.getElementById('limitReachedModal');
    if (modalOverlay) {
        modalOverlay.classList.add('active');
        return;
    }
    
    modalOverlay = document.createElement('div');
    modalOverlay.id = 'limitReachedModal';
    modalOverlay.className = 'modal-overlay';
    document.body.appendChild(modalOverlay);
    
    const authBase = window.location.pathname.includes('/tools/') ? '../' : '';
    modalOverlay.innerHTML = `
        <div class="modal-container" style="max-width: 400px; text-align: center;">
            <div class="modal-header" style="justify-content: center; border-bottom: none;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #f59e0b; margin-bottom: 10px;"></i>
            </div>
            <div class="modal-body" style="text-align: center;">
                <h3 style="margin-bottom: 12px; font-size: 1.5rem;">⚠️ Free Limit Reached</h3>
                <p style="margin-bottom: 20px; color: var(--text-secondary);">
                    You have used all <strong>3 free tries</strong>.
                </p>
                <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding: 20px; border-radius: 16px; margin: 20px 0;">
                    <i class="fas fa-crown" style="font-size: 32px; color: #ffd700; margin-bottom: 10px; display: block;"></i>
                    <p style="color: white; font-weight: bold; margin-bottom: 15px;">Sign up for unlimited access!</p>
                    <div style="display: flex; gap: 10px; justify-content: center;">
                        <a href="${authBase}signup.html" style="background: white; color: #3b82f6; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: bold;">Sign Up Free</a>
                        <a href="${authBase}login.html" style="background: transparent; color: white; border: 1px solid white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">Login</a>
                    </div>
                </div>
                <p style="font-size: 0.85rem; color: var(--text-secondary);">
                    ✨ No credit card required<br>
                    🚀 Unlimited access to all tools<br>
                    💾 Save your history
                </p>
            </div>
            <div class="modal-footer" style="justify-content: center; border-top: none;">
                <button class="modal-btn modal-btn-cancel" onclick="closeLimitReachedModal()">Close</button>
            </div>
        </div>
    `;
    
    modalOverlay.classList.add('active');
    
    // Close on escape
    const handleEscape = (e) => {
        if (e.key === 'Escape') {
            closeLimitReachedModal();
            document.removeEventListener('keydown', handleEscape);
        }
    };
    document.addEventListener('keydown', handleEscape);
}

window.closeLimitReachedModal = function() {
    const modal = document.getElementById('limitReachedModal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
};

// ===== GLOBAL TOOL LINK INTERCEPTOR - STRONGER VERSION =====
function initGlobalLinkInterceptor() {
    function isToolLink(link) {
        if (!link) return false;
        const href = link.getAttribute('href');
        if (!href || href === '#' || href.startsWith('javascript:')) return false;
        if (href.includes('login.html') || href.includes('signup.html')) return false;
        if (href.includes('YouTube-to-MP3-ToolsNova')) return true;
        if (href.startsWith('http')) return false;
        if (link.matches('.tool-link, .tool-card a')) return true;
        return /(tools\/|yt-thumbnail|video-to-mp3|yt-transcript|age-calculator|discount-calculator|bmi-calculator|currency-converter|image-compressor|qr-generator|background-remover|ai-content-detector|ai-grammar-checker|ai-text-summarizer|image-editor|image-to-png|ocr|python-editor|live-editor|json-formatter|css-minifier|html-preview|resize-image|crop-rotate|brightness-contrast)/.test(href);
    }

    // Single delegated capture-phase listener (no MutationObserver needed)
    document.addEventListener('click', function(event) {
        const target = event.target.closest('a');
        if (!isToolLink(target)) return;

        if (!auth.currentUser && getCurrentGuestUses() >= maxGuestUses) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            showLimitReachedModal();
            return false;
        }
    }, true);
}

// ===== ALSO BLOCK THE YOUTUBE TO MP3 SATELLITE LINK =====
function blockSatelliteLink() {
    const satLink = document.querySelector('a[href*="YouTube-to-MP3-ToolsNova"]');
    if (satLink) {
        satLink.addEventListener('click', function(e) {
            const user = auth.currentUser;
            if (!user) {
                const currentUses = getCurrentGuestUses();
                if (currentUses >= maxGuestUses) {
                    e.preventDefault();
                    showLimitReachedModal();
                    return false;
                }
            }
            return true;
        });
    }
}

// ===== INITIALIZE EVERYTHING =====
document.addEventListener('DOMContentLoaded', function() {
    initDesktopSidebar();
    initFaqAccordion();
    highlightActiveNav();
    updateGuestDisplay();
    initGlobalLinkInterceptor();
    setTimeout(blockSatelliteLink, 500);
});

// ===== GLOBAL EXPORTS =====
window.auth = auth;
window.canUseTool = canUseTool;
window.trackToolUse = trackToolUse;
window.guestUses = guestUses;
window.maxGuestUses = maxGuestUses;
window.getCurrentGuestUses = getCurrentGuestUses;
window.isGuestUser = () => !auth.currentUser;
window.showNotification = showNotification;
window.dispatchEvent(new Event('toolsnova-auth-ready'));
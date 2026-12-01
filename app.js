function initApp() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const pages = document.querySelectorAll('.page');

    const platformBtns = document.querySelectorAll('.platform-btn');
    const idTypeRadios = document.querySelectorAll('input[name="idType"]');
    const identifierLabel = document.getElementById('identifier-label');
    const identifierIcon = document.getElementById('identifier-icon');
    const identifierInput = document.getElementById('identifier-input');
    const messageInput = document.getElementById('message-input');
    const generateBtn = document.getElementById('generate-btn');

    const emptyState = document.getElementById('empty-state');
    const resultContent = document.getElementById('result-content');
    const finalUrlInput = document.getElementById('final-url');
    const encodedPreview = document.getElementById('encoded-text-preview');
    const copyBtn = document.getElementById('copy-btn');
    const testLinkBtn = document.getElementById('test-link-btn');
    const downloadQrBtn = document.getElementById('download-qr-btn');
    const qrContainer = document.getElementById('qrcode-container');

    const historyGrid = document.getElementById('history-grid');
    const clearHistoryBtn = document.getElementById('clear-history-btn');

    let currentPlatform = 'whatsapp';
    let currentIdType = 'phone';

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            const targetPage = document.getElementById(targetId);
            if (targetPage) targetPage.classList.add('active');

            if (targetId === 'history') renderHistory();
        });
    });

    platformBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            platformBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentPlatform = btn.getAttribute('data-platform');
            updateInputUI();
        });
    });

    idTypeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentIdType = e.target.value;
            updateInputUI();
        });
    });

    function updateInputUI() {
        identifierInput.value = '';
        if (currentIdType === 'phone') {
            if (currentPlatform === 'whatsapp') {
                identifierLabel.textContent = 'رقم الهاتف (مع رمز الدولة بدون + أو أصفار)';
                identifierInput.placeholder = 'مثال: 201000000000';
            } else {
                identifierLabel.textContent = 'رقم الهاتف المرتبط بتليجرام (مع رمز الدولة)';
                identifierInput.placeholder = 'مثال: +201000000000';
            }
            identifierIcon.className = 'fa-solid fa-phone';
        } else {
            identifierLabel.textContent = currentPlatform === 'whatsapp'
                ? 'اسم المستخدم في واتساب (Username)'
                : 'اسم المستخدم في تليجرام (Username)';
            identifierInput.placeholder = 'مثال: username (بدون @)';
            identifierIcon.className = 'fa-solid fa-at';
        }
    }

    generateBtn.addEventListener('click', () => {
        let rawId = identifierInput.value.trim();
        const rawMessage = messageInput.value.trim();

        if (!rawId) {
            showToast('يرجى إدخال رقم الهاتف أو اسم المستخدم أولاً!');
            return;
        }

        const encodedMessage = encodeURIComponent(rawMessage);
        let generatedUrl = '';

        if (currentPlatform === 'whatsapp') {
            if (currentIdType === 'phone') {
                const cleanPhone = rawId.replace(/[^0-9]/g, '');
                generatedUrl = `https://wa.me/${cleanPhone}`;
            } else {
                const cleanUser = rawId.replace(/^@/, '');
                generatedUrl = `https://wa.me/${cleanUser}`;
            }
            if (rawMessage) {
                generatedUrl += `?text=${encodedMessage}`;
            }
        } else {
            if (currentIdType === 'username') {
                const cleanUser = rawId.replace(/^@/, '');
                generatedUrl = `https://t.me/${cleanUser}`;
            } else {
                let cleanPhone = rawId.replace(/[^0-9+]/g, '');
                if (!cleanPhone.startsWith('+')) cleanPhone = '+' + cleanPhone;
                generatedUrl = `https://t.me/${cleanPhone}`;
            }
            if (rawMessage) {
                generatedUrl += `?text=${encodedMessage}`;
            }
        }

        emptyState.classList.add('hidden');
        resultContent.classList.remove('hidden');

        finalUrlInput.value = generatedUrl;
        testLinkBtn.href = generatedUrl;
        encodedPreview.textContent = rawMessage ? encodedMessage : 'لا توجد رسالة مرفقة';

        qrContainer.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
            new QRCode(qrContainer, {
                text: generatedUrl,
                width: 170,
                height: 170,
                colorDark: "#240046",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });
        } else {
            qrContainer.innerHTML = '<p style="color:#240046;font-size:12px;">تعذر تحميل مكتبة QR بدون إنترنت</p>';
        }

        saveToHistory({
            id: Date.now(),
            platform: currentPlatform,
            target: rawId,
            message: rawMessage || 'بدون رسالة',
            url: generatedUrl,
            date: new Date().toLocaleDateString('ar-EG')
        });

        showToast('تم توليد الرابط وتشفير الرسالة بنجاح!');
    });

    function copyTextSafe(text) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(() => {
                showToast('تم نسخ الرابط إلى الحافظة!');
            }).catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
    }

    function fallbackCopy(text) {
        const tempInput = document.createElement('input');
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        showToast('تم نسخ الرابط إلى الحافظة!');
    }

    copyBtn.addEventListener('click', () => {
        copyTextSafe(finalUrlInput.value);
    });

    downloadQrBtn.addEventListener('click', () => {
        const img = qrContainer.querySelector('img');
        const canvas = qrContainer.querySelector('canvas');
        const dataUrl = img ? img.src : (canvas ? canvas.toDataURL('image/png') : null);
        if (dataUrl) {
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = `ZenonLinks-${currentPlatform}.png`;
            link.click();
        }
    });

    function getHistory() {
        try {
            return JSON.parse(localStorage.getItem('zenonLinksHistory')) || [];
        } catch (e) {
            return [];
        }
    }

    function saveToHistory(item) {
        try {
            let history = getHistory();
            history.unshift(item);
            if (history.length > 20) history.pop();
            localStorage.setItem('zenonLinksHistory', JSON.stringify(history));
        } catch (e) {}
    }

    function renderHistory() {
        const history = getHistory();
        historyGrid.innerHTML = '';

        if (history.length === 0) {
            historyGrid.innerHTML = `<p style="text-align:center; grid-column: 1/-1; color: var(--text-muted);">لا توجد روابط محفوظة في السجل حتى الآن.</p>`;
            return;
        }

        history.forEach(item => {
            const isWa = item.platform === 'whatsapp';
            const card = document.createElement('div');
            card.className = 'card glass-card';
            card.innerHTML = `
                <div class="history-item-header">
                    <span class="badge-platform ${isWa ? 'badge-wa' : 'badge-tg'}">
                        <i class="fa-brands fa-${item.platform}"></i> ${isWa ? 'واتساب' : 'تليجرام'}
                    </span>
                    <small style="color: var(--text-muted);">${item.date}</small>
                </div>
                <p><strong>المستلم:</strong> ${item.target}</p>
                <p style="font-size:0.9rem; color: var(--text-muted); margin-top:5px;"><strong>الرسالة:</strong> ${item.message}</p>
                <span class="history-url">${item.url}</span>
                <div style="display:flex; gap:10px; margin-top:15px;">
                    <button type="button" class="neon-btn-outline copy-hist-btn" data-url="${item.url}">نسخ</button>
                    <a href="${item.url}" target="_blank" class="neon-btn-secondary">فتح</a>
                </div>
            `;
            historyGrid.appendChild(card);
        });

        document.querySelectorAll('.copy-hist-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                copyTextSafe(btn.getAttribute('data-url'));
            });
        });
    }

    clearHistoryBtn.addEventListener('click', () => {
        try {
            localStorage.removeItem('zenonLinksHistory');
        } catch (e) {}
        renderHistory();
        showToast('تم مسح السجل بنجاح');
    });

    function showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
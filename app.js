document.addEventListener('DOMContentLoaded', () => {
    const navBtns = document.querySelectorAll('.nav-btn');
    const pages = document.querySelectorAll('.page');

    const platformBtns = document.querySelectorAll('.platform-btn');
    const tgTypeSelector = document.getElementById('tg-type-selector');
    const tgTypeRadios = document.querySelectorAll('input[name="tgType"]');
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
    let currentTgType = 'username';

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');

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

    tgTypeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentTgType = e.target.value;
            updateInputUI();
        });
    });

    function updateInputUI() {
        identifierInput.value = '';
        if (currentPlatform === 'whatsapp') {
            tgTypeSelector.classList.add('hidden');
            identifierLabel.textContent = 'رقم الهاتف (مع رمز الدولة بدون + أو أصفار)';
            identifierInput.placeholder = 'مثال: 201000000000';
            identifierIcon.className = 'fa-solid fa-phone';
        } else {
            tgTypeSelector.classList.remove('hidden');
            if (currentTgType === 'username') {
                identifierLabel.textContent = 'اسم المستخدم في تليجرام (Username)';
                identifierInput.placeholder = 'مثال: username (بدون @)';
                identifierIcon.className = 'fa-solid fa-at';
            } else {
                identifierLabel.textContent = 'رقم الهاتف المرتبط بتليجرام (مع رمز الدولة)';
                identifierInput.placeholder = 'مثال: +201000000000';
                identifierIcon.className = 'fa-solid fa-phone';
            }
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
            const cleanPhone = rawId.replace(/[^0-9]/g, '');
            generatedUrl = `https://wa.me/${cleanPhone}`;
            if (rawMessage) {
                generatedUrl += `?text=${encodedMessage}`;
            }
        } else {
            if (currentTgType === 'username') {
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
        new QRCode(qrContainer, {
            text: generatedUrl,
            width: 170,
            height: 170,
            colorDark: "#240046",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });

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

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(finalUrlInput.value);
        showToast('تم نسخ الرابط إلى الحافظة!');
    });

    downloadQrBtn.addEventListener('click', () => {
        const img = qrContainer.querySelector('img');
        if (img) {
            const link = document.createElement('a');
            link.href = img.src;
            link.download = `NeonLink-${currentPlatform}.png`;
            link.click();
        }
    });

    function saveToHistory(item) {
        let history = JSON.parse(localStorage.getItem('neonLinksHistory')) || [];
        history.unshift(item);
        if (history.length > 20) history.pop();
        localStorage.setItem('neonLinksHistory', JSON.stringify(history));
    }

    function renderHistory() {
        const history = JSON.parse(localStorage.getItem('neonLinksHistory')) || [];
        historyGrid.innerHTML = '';

        if (history.length === 0) {
            historyGrid.innerHTML = `<p style="text-align:center; grid-column: 1/-1; color: var(--text-secondary);">لا توجد روابط محفوظة في السجل حتى الآن.</p>`;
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
                    <small style="color: var(--text-secondary);">${item.date}</small>
                </div>
                <p><strong>المستلم:</strong> ${item.target}</p>
                <p style="font-size:0.9rem; color: var(--text-secondary); margin-top:5px;"><strong>الرسالة:</strong> ${item.message}</p>
                <span class="history-url">${item.url}</span>
                <div style="display:flex; gap:10px; margin-top:15px;">
                    <button class="neon-btn-outline copy-hist-btn" data-url="${item.url}">نسخ</button>
                    <a href="${item.url}" target="_blank" class="neon-btn-secondary">فتح</a>
                </div>
            `;
            historyGrid.appendChild(card);
        });

        document.querySelectorAll('.copy-hist-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                navigator.clipboard.writeText(btn.getAttribute('data-url'));
                showToast('تم نسخ الرابط من السجل!');
            });
        });
    }

    clearHistoryBtn.addEventListener('click', () => {
        localStorage.removeItem('neonLinksHistory');
        renderHistory();
        showToast('تم مسح السجل بنجاح');
    });

    function showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
});

function initApp() {
    var navBtns = document.querySelectorAll('.nav-btn');
    var pages = document.querySelectorAll('.page');

    var platformBtns = document.querySelectorAll('.platform-btn');
    var idTypeRadios = document.querySelectorAll('input[name="idType"]');
    var identifierLabel = document.getElementById('identifier-label');
    var identifierIcon = document.getElementById('identifier-icon');
    var identifierInput = document.getElementById('identifier-input');
    var messageInput = document.getElementById('message-input');
    var generateBtn = document.getElementById('generate-btn');

    var emptyState = document.getElementById('empty-state');
    var resultContent = document.getElementById('result-content');
    var finalUrlInput = document.getElementById('final-url');
    var encodedPreview = document.getElementById('encoded-text-preview');
    var copyBtn = document.getElementById('copy-btn');
    var testLinkBtn = document.getElementById('test-link-btn');
    var downloadQrBtn = document.getElementById('download-qr-btn');
    var qrContainer = document.getElementById('qrcode-container');

    var historyGrid = document.getElementById('history-grid');
    var clearHistoryBtn = document.getElementById('clear-history-btn');

    var currentPlatform = 'whatsapp';
    var currentIdType = 'phone';
    var memoryHistory = [];

    function showToast(msg) {
        var toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(function() {
            toast.classList.remove('show');
        }, 3000);
    }

    function copyTextSafe(text) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(function() {
                showToast('تم النسخ بنجاح!');
            }).catch(function() {
                fallbackCopy(text);
            });
        } else {
            fallbackCopy(text);
        }
    }

    function fallbackCopy(text) {
        var tempInput = document.createElement('textarea');
        tempInput.value = text;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.focus();
        tempInput.select();
        try {
            document.execCommand('copy');
            showToast('تم النسخ بنجاح!');
        } catch (err) {
            showToast('تعذر النسخ التلقائي، يرجى النسخ يدوياً');
        }
        document.body.removeChild(tempInput);
    }

    function getHistory() {
        try {
            var data = localStorage.getItem('zenonLinksHistory');
            return data ? JSON.parse(data) : memoryHistory;
        } catch (e) {
            return memoryHistory;
        }
    }

    function saveToHistory(item) {
        var history = getHistory();
        history.unshift(item);
        if (history.length > 20) history.pop();
        memoryHistory = history;
        try {
            localStorage.setItem('zenonLinksHistory', JSON.stringify(history));
        } catch (e) {}
    }

    function renderHistory() {
        if (!historyGrid) return;
        var history = getHistory();
        historyGrid.innerHTML = '';

        if (history.length === 0) {
            historyGrid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--text-secondary);">لا توجد روابط محفوظة في السجل حتى الآن.</p>';
            return;
        }

        for (var i = 0; i < history.length; i++) {
            var item = history[i];
            var isWa = item.platform === 'whatsapp';
            var card = document.createElement('div');
            card.className = 'card glass-card';
            card.innerHTML =
                '<div class="history-item-header">' +
                    '<span class="badge-platform ' + (isWa ? 'badge-wa' : 'badge-tg') + '">' +
                        '<i class="fa-brands fa-' + item.platform + '"></i> ' + (isWa ? 'واتساب' : 'تليجرام') +
                    '</span>' +
                    '<small style="color: var(--text-secondary);">' + item.date + '</small>' +
                '</div>' +
                '<p><strong>المستلم:</strong> ' + item.target + '</p>' +
                '<p style="font-size:0.9rem; color: var(--text-secondary); margin-top:5px;"><strong>الرسالة:</strong> ' + item.message + '</p>' +
                '<span class="history-url">' + item.url + '</span>' +
                '<div style="display:flex; gap:10px; margin-top:15px;">' +
                    '<button type="button" class="neon-btn-outline copy-hist-btn" data-url="' + item.url + '">نسخ</button>' +
                    '<a href="' + item.url + '" target="_blank" rel="noopener noreferrer" class="neon-btn-secondary">فتح</a>' +
                '</div>';
            historyGrid.appendChild(card);
        }

        var copyHistBtns = document.querySelectorAll('.copy-hist-btn');
        for (var j = 0; j < copyHistBtns.length; j++) {
            copyHistBtns[j].addEventListener('click', function() {
                var url = this.getAttribute('data-url');
                copyTextSafe(url);
            });
        }
    }

    for (var i = 0; i < navBtns.length; i++) {
        navBtns[i].addEventListener('click', function(e) {
            e.preventDefault();
            for (var j = 0; j < navBtns.length; j++) {
                navBtns[j].classList.remove('active');
            }
            for (var k = 0; k < pages.length; k++) {
                pages[k].classList.remove('active');
            }
            this.classList.add('active');
            var targetId = this.getAttribute('data-target');
            var targetPage = document.getElementById(targetId);
            if (targetPage) {
                targetPage.classList.add('active');
            }
            if (targetId === 'history') {
                renderHistory();
            }
        });
    }

    function updateInputUI() {
        identifierInput.value = '';
        if (currentPlatform === 'whatsapp') {
            if (currentIdType === 'phone') {
                identifierLabel.textContent = 'رقم الهاتف في واتساب (مع رمز الدولة بدون + أو أصفار)';
                identifierInput.placeholder = 'مثال: 201000000000';
                identifierIcon.className = 'fa-solid fa-phone';
            } else {
                identifierLabel.textContent = 'اسم المستخدم في واتساب (Username)';
                identifierInput.placeholder = 'مثال: username (بدون @)';
                identifierIcon.className = 'fa-solid fa-at';
            }
        } else {
            if (currentIdType === 'phone') {
                identifierLabel.textContent = 'رقم الهاتف المرتبط بتليجرام (مع رمز الدولة)';
                identifierInput.placeholder = 'مثال: +201000000000';
                identifierIcon.className = 'fa-solid fa-phone';
            } else {
                identifierLabel.textContent = 'اسم المستخدم في تليجرام (Username)';
                identifierInput.placeholder = 'مثال: username (بدون @)';
                identifierIcon.className = 'fa-solid fa-at';
            }
        }
    }

    for (var p = 0; p < platformBtns.length; p++) {
        platformBtns[p].addEventListener('click', function() {
            for (var q = 0; q < platformBtns.length; q++) {
                platformBtns[q].classList.remove('active');
            }
            this.classList.add('active');
            currentPlatform = this.getAttribute('data-platform');
            updateInputUI();
        });
    }

    for (var r = 0; r < idTypeRadios.length; r++) {
        idTypeRadios[r].addEventListener('change', function() {
            currentIdType = this.value;
            updateInputUI();
        });
    }

    if (generateBtn) {
        generateBtn.addEventListener('click', function() {
            var rawId = identifierInput.value.trim();
            var rawMessage = messageInput.value.trim();

            if (!rawId) {
                showToast('يرجى إدخال رقم الهاتف أو اسم المستخدم أولاً!');
                return;
            }

            var encodedMessage = encodeURIComponent(rawMessage);
            var generatedUrl = '';

            if (currentPlatform === 'whatsapp') {
                if (currentIdType === 'phone') {
                    var cleanPhone = rawId.replace(/[^0-9]/g, '');
                    if (!cleanPhone) {
                        showToast('يرجى إدخال رقم هاتف صحيح!');
                        return;
                    }
                    generatedUrl = 'https://wa.me/' + cleanPhone;
                } else {
                    var cleanWaUser = rawId.replace(/^@+/, '').replace(/\s+/g, '');
                    if (!cleanWaUser) {
                        showToast('يرجى إدخال اسم مستخدم صحيح!');
                        return;
                    }
                    generatedUrl = 'https://wa.me/' + cleanWaUser;
                }
                if (rawMessage) {
                    generatedUrl += '?text=' + encodedMessage;
                }
            } else {
                if (currentIdType === 'username') {
                    var cleanUser = rawId.replace(/^@+/, '').replace(/\s+/g, '');
                    if (!cleanUser) {
                        showToast('يرجى إدخال اسم مستخدم صحيح!');
                        return;
                    }
                    generatedUrl = 'https://t.me/' + cleanUser;
                } else {
                    var cleanTgPhone = rawId.replace(/[^0-9+]/g, '');
                    if (!cleanTgPhone) {
                        showToast('يرجى إدخال رقم هاتف صحيح!');
                        return;
                    }
                    if (cleanTgPhone.charAt(0) !== '+') {
                        cleanTgPhone = '+' + cleanTgPhone;
                    }
                    generatedUrl = 'https://t.me/' + cleanTgPhone;
                }
                if (rawMessage) {
                    generatedUrl += '?text=' + encodedMessage;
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
                    colorDark: '#240046',
                    colorLight: '#ffffff',
                    correctLevel: QRCode.CorrectLevel.H
                });
            } else {
                qrContainer.innerHTML = '<p style="color:#240046; font-size:0.85rem; padding:10px;">تعذر تحميل مكتبة QR (تحقق من الإنترنت)</p>';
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
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', function() {
            copyTextSafe(finalUrlInput.value);
        });
    }

    if (downloadQrBtn) {
        downloadQrBtn.addEventListener('click', function() {
            var img = qrContainer.querySelector('img');
            var canvas = qrContainer.querySelector('canvas');
            var dataUrl = '';

            if (img && img.src) {
                dataUrl = img.src;
            } else if (canvas) {
                dataUrl = canvas.toDataURL('image/png');
            }

            if (dataUrl) {
                var link = document.createElement('a');
                link.href = dataUrl;
                link.download = 'ZenonLinks-' + currentPlatform + '.png';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else {
                showToast('لا يوجد رمز QR جاهز للتحميل');
            }
        });
    }

    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', function() {
            memoryHistory = [];
            try {
                localStorage.removeItem('zenonLinksHistory');
            } catch (e) {}
            renderHistory();
            showToast('تم مسح السجل بنجاح');
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

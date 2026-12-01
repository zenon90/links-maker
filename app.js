(function initZenonLinks() {
    var navItems = document.querySelectorAll('.nav-item');
    var pages = document.querySelectorAll('.page');
    var menuToggleBtn = document.getElementById('menu-toggle-btn');
    var closeSidebarBtn = document.getElementById('close-sidebar-btn');
    var rightSidebar = document.getElementById('right-sidebar');
    var sidebarBackdrop = document.getElementById('sidebar-backdrop');

    var platformTabs = document.querySelectorAll('.platform-tab');
    var idTypeRadios = document.querySelectorAll('input[name="idType"]');
    var identifierLabel = document.getElementById('identifier-label');
    var identifierIcon = document.getElementById('identifier-icon');
    var identifierInput = document.getElementById('identifier-input');
    var messageInput = document.getElementById('message-input');
    var generateBtn = document.getElementById('generate-btn');

    var emptyState = document.getElementById('empty-state');
    var resultBox = document.getElementById('result-box');
    var finalUrlInput = document.getElementById('final-url');
    var encodedPreview = document.getElementById('encoded-preview');
    var copyBtn = document.getElementById('copy-btn');
    var testLinkBtn = document.getElementById('test-link-btn');
    var downloadQrBtn = document.getElementById('download-qr-btn');
    var qrContainer = document.getElementById('qrcode-container');

    var historyGrid = document.getElementById('history-grid');
    var clearHistoryBtn = document.getElementById('clear-history-btn');

    var currentPlatform = 'whatsapp';
    var currentIdType = 'phone';

    function openSidebar() {
        rightSidebar.classList.add('open');
        sidebarBackdrop.classList.add('open');
    }

    function closeSidebar() {
        rightSidebar.classList.remove('open');
        sidebarBackdrop.classList.remove('open');
    }

    if (menuToggleBtn) menuToggleBtn.addEventListener('click', openSidebar);
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSidebar);
    if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeSidebar);

    function switchPage(targetId) {
        navItems.forEach(function(item) {
            if (item.getAttribute('data-target') === targetId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        pages.forEach(function(page) {
            if (page.id === targetId) {
                page.classList.add('active');
            } else {
                page.classList.remove('active');
            }
        });

        closeSidebar();
        if (targetId === 'history') {
            renderHistory();
        }
    }

    navItems.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var target = btn.getAttribute('data-target');
            switchPage(target);
        });
    });

    function updateInputFields() {
        identifierInput.value = '';
        if (currentIdType === 'phone') {
            if (currentPlatform === 'whatsapp') {
                identifierLabel.textContent = 'رقم الهاتف (مع رمز الدولة بدون + أو أصفار)';
                identifierInput.placeholder = 'مثال: 201000000000';
            } else {
                identifierLabel.textContent = 'رقم الهاتف في تليجرام (مع رمز الدولة)';
                identifierInput.placeholder = 'مثال: +201000000000';
            }
            identifierIcon.className = 'fa-solid fa-phone';
        } else {
            if (currentPlatform === 'whatsapp') {
                identifierLabel.textContent = 'اسم المستخدم في واتساب (Username)';
                identifierInput.placeholder = 'مثال: username (بدون @)';
            } else {
                identifierLabel.textContent = 'اسم المستخدم في تليجرام (Username)';
                identifierInput.placeholder = 'مثال: username (بدون @)';
            }
            identifierIcon.className = 'fa-solid fa-at';
        }
    }

    platformTabs.forEach(function(tab) {
        tab.addEventListener('click', function() {
            platformTabs.forEach(function(t) { t.classList.remove('active'); });
            tab.classList.add('active');
            currentPlatform = tab.getAttribute('data-platform');
            updateInputFields();
        });
    });

    idTypeRadios.forEach(function(radio) {
        radio.addEventListener('change', function(e) {
            currentIdType = e.target.value;
            updateInputFields();
        });
    });

    generateBtn.addEventListener('click', function() {
        var rawId = identifierInput.value.trim();
        var rawMsg = messageInput.value.trim();

        if (!rawId) {
            showToast('يرجى إدخال رقم الهاتف أو اسم المستخدم أولاً');
            return;
        }

        var encodedMsg = encodeURIComponent(rawMsg);
        var url = '';

        if (currentPlatform === 'whatsapp') {
            if (currentIdType === 'phone') {
                var cleanPhone = rawId.replace(/[^0-9]/g, '');
                url = 'https://wa.me/' + cleanPhone;
            } else {
                var cleanUser = rawId.replace(/^@/, '');
                url = 'https://wa.me/' + cleanUser;
            }
        } else {
            if (currentIdType === 'phone') {
                var tgPhone = rawId.replace(/[^0-9+]/g, '');
                if (tgPhone.charAt(0) !== '+') tgPhone = '+' + tgPhone;
                url = 'https://t.me/' + tgPhone;
            } else {
                var tgUser = rawId.replace(/^@/, '');
                url = 'https://t.me/' + tgUser;
            }
        }

        if (rawMsg) {
            url += '?text=' + encodedMsg;
        }

        emptyState.classList.add('hidden');
        resultBox.classList.remove('hidden');

        finalUrlInput.value = url;
        testLinkBtn.href = url;
        encodedPreview.textContent = rawMsg ? encodedMsg : 'لا توجد رسالة مرفقة';

        qrContainer.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
            new QRCode(qrContainer, {
                text: url,
                width: 165,
                height: 165,
                colorDark: '#240046',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.H
            });
        }

        saveHistory({
            platform: currentPlatform,
            target: rawId,
            message: rawMsg || 'بدون رسالة',
            url: url,
            date: new Date().toLocaleDateString('ar-EG')
        });

        showToast('تم توليد الرابط وتشفير الرسالة بنجاح');
    });

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(function() {
                showToast('تم النسخ إلى الحافظة');
            }).catch(function() {
                fallbackCopy(text);
            });
        } else {
            fallbackCopy(text);
        }
    }

    function fallbackCopy(text) {
        var temp = document.createElement('textarea');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast('تم النسخ إلى الحافظة');
    }

    copyBtn.addEventListener('click', function() {
        copyText(finalUrlInput.value);
    });

    downloadQrBtn.addEventListener('click', function() {
        var img = qrContainer.querySelector('img');
        var canvas = qrContainer.querySelector('canvas');
        var dataUrl = img ? img.src : (canvas ? canvas.toDataURL('image/png') : '');
        if (dataUrl) {
            var a = document.createElement('a');
            a.href = dataUrl;
            a.download = 'Zenon-Links-' + currentPlatform + '.png';
            a.click();
        }
    });

    function getHistory() {
        try {
            return JSON.parse(localStorage.getItem('zenonLinksData')) || [];
        } catch (e) {
            return [];
        }
    }

    function saveHistory(item) {
        try {
            var list = getHistory();
            list.unshift(item);
            if (list.length > 25) list.pop();
            localStorage.setItem('zenonLinksData', JSON.stringify(list));
        } catch (e) {}
    }

    function renderHistory() {
        var list = getHistory();
        historyGrid.innerHTML = '';

        if (list.length === 0) {
            historyGrid.innerHTML = '<p style="text-align:center; grid-column:1/-1; color:var(--text-muted);">لا توجد روابط محفوظة في السجل حتى الآن.</p>';
            return;
        }

        list.forEach(function(item) {
            var isWa = item.platform === 'whatsapp';
            var card = document.createElement('div');
            card.className = 'card';
            card.innerHTML =
                '<div class="history-header">' +
                    '<span class="badge ' + (isWa ? 'badge-wa' : 'badge-tg') + '">' +
                        '<i class="fa-brands fa-' + item.platform + '"></i> ' + (isWa ? 'واتساب' : 'تليجرام') +
                    '</span>' +
                    '<small style="color:var(--text-muted);">' + item.date + '</small>' +
                '</div>' +
                '<p><strong>المستلم:</strong> ' + item.target + '</p>' +
                '<p style="font-size:0.9rem; color:var(--text-muted); margin-top:4px;"><strong>الرسالة:</strong> ' + item.message + '</p>' +
                '<span class="history-link">' + item.url + '</span>' +
                '<div style="display:flex; gap:8px; margin-top:12px;">' +
                    '<button type="button" class="btn-outline hist-copy-btn" data-url="' + item.url + '">نسخ</button>' +
                    '<a href="' + item.url + '" target="_blank" class="btn-secondary">فتح</a>' +
                '</div>';
            historyGrid.appendChild(card);
        });

        document.querySelectorAll('.hist-copy-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                copyText(btn.getAttribute('data-url'));
            });
        });
    }

    clearHistoryBtn.addEventListener('click', function() {
        try {
            localStorage.removeItem('zenonLinksData');
        } catch (e) {}
        renderHistory();
        showToast('تم مسح السجل');
    });

    function showToast(msg) {
        var toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(function() {
            toast.classList.remove('show');
        }, 2800);
    }
})();
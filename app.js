(function() {
    function initZenonLinks() {
        const navLinks = document.querySelectorAll('.nav-link, .side-link');
        const pages = document.querySelectorAll('.page');
        const menuToggle = document.getElementById('menu-toggle');
        const sidebar = document.getElementById('right-sidebar');
        const sidebarBackdrop = document.getElementById('sidebar-backdrop');
        const sidebarClose = document.getElementById('sidebar-close');
        const brandLogo = document.querySelector('.brand');

        const platBtns = document.querySelectorAll('.plat-btn');
        const typeRadios = document.querySelectorAll('input[name="idType"]');
        const idLabel = document.getElementById('id-label');
        const idIcon = document.getElementById('id-icon');
        const idInput = document.getElementById('id-input');
        const msgInput = document.getElementById('msg-input');
        const generateBtn = document.getElementById('generate-btn');

        const emptyResult = document.getElementById('empty-result');
        const activeResult = document.getElementById('active-result');
        const resultUrl = document.getElementById('result-url');
        const encodedPreview = document.getElementById('encoded-preview');
        const copyBtn = document.getElementById('copy-btn');
        const openLinkBtn = document.getElementById('open-link-btn');
        const downloadQrBtn = document.getElementById('download-qr-btn');
        const qrBox = document.getElementById('qrcode');

        const historyList = document.getElementById('history-list');
        const clearHistoryBtn = document.getElementById('clear-history-btn');

        let platform = 'whatsapp';
        let idType = 'phone';

        function openSidebar() {
            sidebar.classList.add('open');
            sidebarBackdrop.classList.add('open');
        }

        function closeSidebar() {
            sidebar.classList.remove('open');
            sidebarBackdrop.classList.remove('open');
        }

        if (menuToggle) menuToggle.addEventListener('click', openSidebar);
        if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
        if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeSidebar);

        function switchPage(targetId) {
            navLinks.forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-target') === targetId);
            });
            pages.forEach(page => {
                page.classList.toggle('active', page.id === targetId);
            });
            if (targetId === 'history') renderHistory();
            closeSidebar();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        navLinks.forEach(btn => {
            btn.addEventListener('click', () => {
                switchPage(btn.getAttribute('data-target'));
            });
        });

        if (brandLogo) {
            brandLogo.addEventListener('click', () => switchPage('generator'));
        }

        function updateFormLabels() {
            idInput.value = '';
            if (idType === 'phone') {
                idLabel.textContent = platform === 'whatsapp'
                    ? 'رقم الهاتف (مع رمز الدولة بدون + أو أصفار)'
                    : 'رقم الهاتف المرتبط بتليجرام (مع رمز الدولة)';
                idInput.placeholder = platform === 'whatsapp' ? 'مثال: 201117092028' : 'مثال: +201117092028';
                idIcon.className = 'fa-solid fa-phone';
            } else {
                idLabel.textContent = platform === 'whatsapp'
                    ? 'اسم المستخدم في واتساب (Username)'
                    : 'اسم المستخدم في تليجرام (Username)';
                idInput.placeholder = 'مثال: zenon (بدون @)';
                idIcon.className = 'fa-solid fa-at';
            }
        }

        platBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                platBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                platform = btn.getAttribute('data-platform');
                updateFormLabels();
            });
        });

        typeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                idType = e.target.value;
                updateFormLabels();
            });
        });

        generateBtn.addEventListener('click', () => {
            const rawId = idInput.value.trim();
            const rawMsg = msgInput.value.trim();

            if (!rawId) {
                showToast('يرجى إدخال رقم الهاتف أو اسم المستخدم أولاً');
                return;
            }

            const encodedMsg = encodeURIComponent(rawMsg);
            let finalUrl = '';

            if (platform === 'whatsapp') {
                if (idType === 'phone') {
                    const cleanPhone = rawId.replace(/[^0-9]/g, '');
                    finalUrl = `https://wa.me/${cleanPhone}`;
                } else {
                    const cleanUser = rawId.replace(/^@/, '');
                    finalUrl = `https://wa.me/${cleanUser}`;
                }
            } else {
                if (idType === 'phone') {
                    let cleanPhone = rawId.replace(/[^0-9+]/g, '');
                    if (!cleanPhone.startsWith('+')) cleanPhone = '+' + cleanPhone;
                    finalUrl = `https://t.me/${cleanPhone}`;
                } else {
                    const cleanUser = rawId.replace(/^@/, '');
                    finalUrl = `https://t.me/${cleanUser}`;
                }
            }

            if (rawMsg) {
                finalUrl += `?text=${encodedMsg}`;
            }

            emptyResult.classList.add('hidden');
            activeResult.classList.remove('hidden');

            resultUrl.value = finalUrl;
            openLinkBtn.href = finalUrl;
            encodedPreview.textContent = rawMsg ? encodedMsg : 'لا توجد رسالة مرفقة';

            qrBox.innerHTML = '';
            if (typeof QRCode !== 'undefined') {
                new QRCode(qrBox, {
                    text: finalUrl,
                    width: 165,
                    height: 165,
                    colorDark: '#240046',
                    colorLight: '#ffffff',
                    correctLevel: QRCode.CorrectLevel.H
                });
            }

            saveHistory({
                platform,
                target: rawId,
                message: rawMsg || 'بدون رسالة',
                url: finalUrl,
                date: new Date().toLocaleDateString('ar-EG')
            });

            showToast('تم توليد الرابط وتشفير الرسالة بنجاح!');
        });

        function copyText(text) {
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(() => showToast('تم نسخ الرابط!'));
            } else {
                const temp = document.createElement('textarea');
                temp.value = text;
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                document.body.removeChild(temp);
                showToast('تم نسخ الرابط!');
            }
        }

        copyBtn.addEventListener('click', () => copyText(resultUrl.value));

        downloadQrBtn.addEventListener('click', () => {
            const img = qrBox.querySelector('img');
            const canvas = qrBox.querySelector('canvas');
            const dataUrl = img ? img.src : (canvas ? canvas.toDataURL('image/png') : '');
            if (dataUrl) {
                const a = document.createElement('a');
                a.href = dataUrl;
                a.download = `ZenonLinks-${platform}.png`;
                a.click();
            }
        });

        function getHistory() {
            try {
                return JSON.parse(localStorage.getItem('zenonLinksHistory')) || [];
            } catch (e) {
                return [];
            }
        }

        function saveHistory(item) {
            try {
                const list = getHistory();
                list.unshift(item);
                if (list.length > 20) list.pop();
                localStorage.setItem('zenonLinksHistory', JSON.stringify(list));
            } catch (e) {}
        }

        function renderHistory() {
            const list = getHistory();
            historyList.innerHTML = '';
            if (list.length === 0) {
                historyList.innerHTML = '<p style="text-align:center; grid-column:1/-1; color:var(--text-dim);">لا توجد روابط محفوظة حتى الآن.</p>';
                return;
            }
            list.forEach(item => {
                const isWa = item.platform === 'whatsapp';
                const div = document.createElement('div');
                div.className = 'card';
                div.innerHTML = `
                    <div class="hist-head">
                        <span class="badge ${isWa ? 'wa' : 'tg'}">${isWa ? 'واتساب' : 'تليجرام'}</span>
                        <small style="color:var(--text-dim);">${item.date}</small>
                    </div>
                    <p><strong>المستلم:</strong> ${item.target}</p>
                    <p><strong>الرسالة:</strong> ${item.message}</p>
                    <span class="hist-url">${item.url}</span>
                    <div style="display:flex; gap:8px; margin-top:10px;">
                        <button class="btn-outline copy-hist" data-url="${item.url}">نسخ</button>
                        <a href="${item.url}" target="_blank" class="btn-cyan">فتح</a>
                    </div>
                `;
                historyList.appendChild(div);
            });

            document.querySelectorAll('.copy-hist').forEach(btn => {
                btn.addEventListener('click', () => copyText(btn.getAttribute('data-url')));
            });
        }

        clearHistoryBtn.addEventListener('click', () => {
            try { localStorage.removeItem('zenonLinksHistory'); } catch (e) {}
            renderHistory();
            showToast('تم مسح السجل');
        });

        function showToast(msg) {
            const toast = document.getElementById('toast');
            toast.textContent = msg;
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 2500);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initZenonLinks);
    } else {
        initZenonLinks();
    }
})();
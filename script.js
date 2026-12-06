<<<<<<< HEAD
// === 1. БУРГЕР-МЕНЮ У ПРАВОМУ ВЕРХНЬОМУ КУТІ ===
const burgerBtn = document.getElementById('burgerBtn');
const sideMenu = document.getElementById('sideMenu');
const menuOverlay = document.getElementById('menuOverlay');
const menuLinks = document.querySelectorAll('.side-menu a');

function toggleMenu(forceClose = false) {
    const isOpen = forceClose ? false : !sideMenu.classList.contains('open');
    burgerBtn.classList.toggle('active', isOpen);
    sideMenu.classList.toggle('open', isOpen);
    menuOverlay.classList.toggle('open', isOpen);
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
}

burgerBtn.addEventListener('click', () => toggleMenu());
menuOverlay.addEventListener('click', () => toggleMenu(true));
menuLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(true));
});

// === 2. НАЛАШТУВАННЯ API КЛЮЧА ===
// Якщо пізніше зробиш власний проксі (напр. Cloudflare Worker), вкажи його URL тут:
const PROXY_URL = ''; 
const GEMINI_MODEL = 'gemini-2.5-flash';

const apiModal = document.getElementById('apiModal');
const apiKeyInput = document.getElementById('apiKeyInput');
const openApiModalBtn = document.getElementById('openApiModalBtn');

function updateKeyButtonStatus() {
    const savedKey = localStorage.getItem('deepcheck_gemini_key');
    if (savedKey || PROXY_URL) {
        openApiModalBtn.textContent = '✅ ШІ підключено';
        openApiModalBtn.style.borderColor = '#2dd4bf';
    } else {
        openApiModalBtn.textContent = '🔑 API ключ';
        openApiModalBtn.style.borderColor = '#26334d';
    }
}

openApiModalBtn.addEventListener('click', () => {
    apiKeyInput.value = localStorage.getItem('deepcheck_gemini_key') || '';
    apiModal.style.display = 'flex';
});

function closeApiModal() {
    apiModal.style.display = 'none';
}

function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (key) {
        localStorage.setItem('deepcheck_gemini_key', key);
    } else {
        localStorage.removeItem('deepcheck_gemini_key');
    }
    updateKeyButtonStatus();
    closeApiModal();
}

updateKeyButtonStatus();

// === 3. ПЕРЕМИКАННЯ ВКЛАДОК МЕДІА / ТЕКСТ ===
function openTab(tabName, button) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    document.getElementById('result-box').style.display = 'none';

    if (tabName === 'media') {
        document.getElementById('media-zone').style.display = 'flex';
        document.getElementById('text-zone').style.display = 'none';
    } else {
        document.getElementById('media-zone').style.display = 'none';
        document.getElementById('text-zone').style.display = 'flex';
    }
}

// === 4. ЗАВАНТАЖЕННЯ ТА DRAG-AND-DROP ЗОБРАЖЕНЬ ===
let selectedFile = null;
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const previewBox = document.getElementById('media-preview-box');
const previewImage = document.getElementById('previewImage');

function handleFileSelect(input) {
    if (input.files && input.files[0]) {
        processChosenFile(input.files[0]);
    }
}

function processChosenFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Будь ласка, оберіть зображення (JPG, PNG або WEBP).');
        return;
    }
    if (file.size > 20 * 1024 * 1024) {
        alert('Файл занадто великий. Максимальний розмір — 20 МБ.');
        return;
    }

    selectedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        dropZone.style.display = 'none';
        previewBox.style.display = 'flex';
        document.getElementById('result-box').style.display = 'none';
    };
    reader.readAsDataURL(file);
}

function resetMedia() {
    selectedFile = null;
    fileInput.value = '';
    previewImage.src = '';
    previewBox.style.display = 'none';
    dropZone.style.display = 'flex';
    document.getElementById('result-box').style.display = 'none';
}

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processChosenFile(e.dataTransfer.files[0]);
    }
});

// === 5. ЗАПИТИ ДО ШІ (GEMINI API) ===
function getEndpointUrl() {
    if (PROXY_URL) return PROXY_URL;
    const apiKey = localStorage.getItem('deepcheck_gemini_key');
    if (!apiKey) return null;
    return `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function renderResult(rawText) {
    const resultBox = document.getElementById('result-box');
    const resultScore = document.getElementById('resultScore');
    const progressFill = document.getElementById('progressFill');
    const resultContent = document.getElementById('resultContent');

    // Шукаємо відсоток у першому рядку відповіді (наприклад: "Ймовірність ШІ: 85%")
    const match = rawText.match(/(\d{1,3})\s*%/);
    const percent = match ? Math.min(100, Math.max(0, parseInt(match[1], 10))) : null;

    if (percent !== null) {
        resultScore.textContent = `Ймовірність ШІ: ${percent}%`;
        progressFill.style.width = `${percent}%`;
        if (percent >= 70) {
            progressFill.style.backgroundColor = '#f97316'; // Помаранчевий/червоний
        } else if (percent >= 35) {
            progressFill.style.backgroundColor = '#facc15'; // Жовтий
        } else {
            progressFill.style.backgroundColor = '#2dd4bf'; // Зелений
        }
    } else {
        resultScore.textContent = 'Результат перевірки';
        progressFill.style.width = '100%';
        progressFill.style.backgroundColor = '#38bdf8';
    }

    resultContent.textContent = rawText;
    resultBox.style.display = 'block';
}

async function analyzeMedia() {
    if (!selectedFile) return;

    const url = getEndpointUrl();
    if (!url) {
        apiModal.style.display = 'flex';
        return;
    }

    const btn = document.getElementById('analyzeMediaBtn');
    btn.disabled = true;
    btn.textContent = 'ШІ аналізує фото...';

    try {
        const base64Data = await fileToBase64(selectedFile);
        const prompt = `Ти експерт-криміналіст із виявлення діпфейків та зображень, згенерованих ШІ.
Проаналізуй це зображення.
Відповідай українською мовою строго у такому форматі:
Ймовірність ШІ: XX%
Вердикт: (одне речення — чи схоже фото на реальне, чи на діпфейк/генерацію)
Знайдені ознаки:
• (ознака 1: шкіра, очі, зуби, пальці, волосся, освітлення, фон або цифровий шум)
• (ознака 2)
• (ознака 3)`;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        { text: prompt },
                        {
                            inline_data: {
                                mime_type: selectedFile.type,
                                data: base64Data
                            }
                        }
                    ]
                }]
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error?.message || 'Помилка звернення до Gemini API');
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Не вдалося отримати відповідь від моделі.';
        renderResult(reply);
    } catch (error) {
        renderResult(`Помилка: ${error.message}\nПеревірте правильність API-ключа у правому верхньому куті.`);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Перевірити через ШІ';
    }
}

async function analyzeText() {
    const text = document.getElementById('textInput').value.trim();
    if (!text) {
        alert('Вставте текст для перевірки.');
        return;
    }

    const url = getEndpointUrl();
    if (!url) {
        apiModal.style.display = 'flex';
        return;
    }

    const btn = document.getElementById('analyzeTextBtn');
    btn.disabled = true;
    btn.textContent = 'ШІ перевіряє текст...';

    try {
        const prompt = `Ти аналітик медіаграмотності. Перевір наведений нижче текст на ознаки генерації штучним інтелектом, клікбейту або інформаційної маніпуляції.
Відповідай українською мовою строго у такому форматі:
Ймовірність ШІ: XX%
Вердикт: (короткий висновок одним реченням)
Ознаки аналізу:
• (ознака 1)
• (ознака 2)
• (ознака 3)

Текст для перевірки:
"""${text}"""`;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error?.message || 'Помилка звернення до Gemini API');
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Не вдалося отримати відповідь від моделі.';
        renderResult(reply);
    } catch (error) {
        renderResult(`Помилка: ${error.message}\nПеревірте правильність API-ключа у правому верхньому куті.`);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Перевірити текст';
    }
}
=======

>>>>>>> 0d40199f13c1f1b6bf7432bd0eaa79e72577810c

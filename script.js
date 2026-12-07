const burgerBtn = document.getElementById('burgerBtn');
const sideMenu = document.getElementById('sideMenu');
const menuOverlay = document.getElementById('menuOverlay');
const menuLinks = document.querySelectorAll('.side-menu a');

function toggleMenu(forceClose) {
    let shouldOpen = !sideMenu.classList.contains('open');
    if (forceClose) {
        shouldOpen = false;
    }

    if (burgerBtn) {
        burgerBtn.classList.toggle('active', shouldOpen);
        burgerBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    }
    if (sideMenu) {
        sideMenu.classList.toggle('open', shouldOpen);
    }
    if (menuOverlay) {
        menuOverlay.classList.toggle('open', shouldOpen);
    }
}

if (burgerBtn) {
    burgerBtn.addEventListener('click', function () {
        toggleMenu(false);
    });
}

if (menuOverlay) {
    menuOverlay.addEventListener('click', function () {
        toggleMenu(true);
    });
}

for (let i = 0; i < menuLinks.length; i++) {
    menuLinks[i].addEventListener('click', function () {
        toggleMenu(true);
    });
}

const PROXY_URL = '';
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const STORAGE_KEY = 'deepcheck_gemini_key';

const apiModal = document.getElementById('apiModal');
const apiKeyInput = document.getElementById('apiKeyInput');
const openApiModalBtn = document.getElementById('openApiModalBtn');

function updateKeyButtonStatus() {
    if (!openApiModalBtn) {
        return;
    }
    const savedKey = localStorage.getItem(STORAGE_KEY);
    if (savedKey || PROXY_URL) {
        openApiModalBtn.textContent = 'Ключ задано';
        openApiModalBtn.style.borderColor = '#2e8b57';
        openApiModalBtn.style.color = '#1f633d';
    } else {
        openApiModalBtn.textContent = 'Ключ API';
        openApiModalBtn.style.borderColor = '#2e8b57';
        openApiModalBtn.style.color = '#1f633d';
    }
}

function openApiModal() {
    if (apiKeyInput) {
        apiKeyInput.value = localStorage.getItem(STORAGE_KEY) || '';
    }
    if (apiModal) {
        apiModal.style.display = 'flex';
    }
}

function closeApiModal() {
    if (apiModal) {
        apiModal.style.display = 'none';
    }
}

function saveApiKey() {
    if (!apiKeyInput) {
        return;
    }
    const key = apiKeyInput.value.trim();
    if (key) {
        localStorage.setItem(STORAGE_KEY, key);
    } else {
        localStorage.removeItem(STORAGE_KEY);
    }
    updateKeyButtonStatus();
    closeApiModal();
}

if (openApiModalBtn) {
    openApiModalBtn.addEventListener('click', openApiModal);
}

if (apiModal) {
    apiModal.addEventListener('click', function (event) {
        if (event.target === apiModal) {
            closeApiModal();
        }
    });
}

updateKeyButtonStatus();

function openTab(tabName, button) {
    const tabs = document.querySelectorAll('.mode-btn');
    for (let i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('active');
    }
    if (button) {
        button.classList.add('active');
    }

    const resultBox = document.getElementById('result-box');
    if (resultBox) {
        resultBox.style.display = 'none';
    }

    const mediaZone = document.getElementById('media-zone');
    const textZone = document.getElementById('text-zone');

    if (tabName === 'media') {
        if (mediaZone) mediaZone.style.display = 'flex';
        if (textZone) textZone.style.display = 'none';
    } else {
        if (mediaZone) mediaZone.style.display = 'none';
        if (textZone) textZone.style.display = 'flex';
    }
}

let selectedFile = null;
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const previewBox = document.getElementById('media-preview-box');
const previewImage = document.getElementById('previewImage');

function handleFileSelect(input) {
    if (input && input.files && input.files[0]) {
        processChosenFile(input.files[0]);
    }
}

function processChosenFile(file) {
    if (!file.type || !file.type.startsWith('image/')) {
        alert('Оберіть зображення JPG, PNG або WEBP.');
        return;
    }
    if (file.size > 20 * 1024 * 1024) {
        alert('Файл завеликий (максимум 20 МБ).');
        return;
    }

    selectedFile = file;
    const reader = new FileReader();
    reader.onload = function (event) {
        if (previewImage) {
            previewImage.src = event.target.result;
        }
        if (dropZone) {
            dropZone.style.display = 'none';
        }
        if (previewBox) {
            previewBox.style.display = 'flex';
        }
        const resultBox = document.getElementById('result-box');
        if (resultBox) {
            resultBox.style.display = 'none';
        }
    };
    reader.readAsDataURL(file);
}

function resetMedia() {
    selectedFile = null;
    if (fileInput) {
        fileInput.value = '';
    }
    if (previewImage) {
        previewImage.src = '';
    }
    if (previewBox) {
        previewBox.style.display = 'none';
    }
    if (dropZone) {
        dropZone.style.display = 'flex';
    }
    const resultBox = document.getElementById('result-box');
    if (resultBox) {
        resultBox.style.display = 'none';
    }
}

if (dropZone) {
    dropZone.addEventListener('dragover', function (event) {
        event.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', function () {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', function (event) {
        event.preventDefault();
        dropZone.classList.remove('dragover');
        if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
            processChosenFile(event.dataTransfer.files[0]);
        }
    });
}

function getEndpointUrl() {
    if (PROXY_URL) {
        return PROXY_URL;
    }
    const apiKey = localStorage.getItem(STORAGE_KEY);
    if (!apiKey) {
        return null;
    }
    return 'https://generativelanguage.googleapis.com/v1beta/models/' + GEMINI_MODEL + ':generateContent?key=' + encodeURIComponent(apiKey.trim());
}

function fileToBase64(file) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onload = function () {
            const resultStr = String(reader.result || '');
            const parts = resultStr.split(',');
            if (parts.length < 2) {
                reject(new Error('Не вдалося прочитати файл.'));
                return;
            }
            resolve(parts[1]);
        };
        reader.onerror = function () {
            reject(new Error('Помилка читання файлу.'));
        };
        reader.readAsDataURL(file);
    });
}

function renderResult(rawText) {
    const resultBox = document.getElementById('result-box');
    const resultScore = document.getElementById('resultScore');
    const progressFill = document.getElementById('progressFill');
    const resultContent = document.getElementById('resultContent');

    const match = rawText.match(/(\d{1,3})\s*%/);
    let percent = null;
    if (match) {
        percent = parseInt(match[1], 10);
        if (percent > 100) percent = 100;
        if (percent < 0) percent = 0;
    }

    if (resultScore && progressFill) {
        if (percent !== null) {
            resultScore.textContent = 'Ймовірність: ' + percent + '%';
            progressFill.style.width = percent + '%';
            if (percent >= 70) {
                progressFill.style.backgroundColor = '#991b1b';
            } else if (percent >= 35) {
                progressFill.style.backgroundColor = '#92400e';
            } else {
                progressFill.style.backgroundColor = '#2e8b57';
            }
        } else {
            resultScore.textContent = 'Є відповідь';
            progressFill.style.width = '100%';
            progressFill.style.backgroundColor = '#2e8b57';
        }
    }

    if (resultContent) {
        resultContent.textContent = rawText;
    }
    if (resultBox) {
        resultBox.style.display = 'block';
    }
}

async function sendGeminiRequest(parts, button, defaultText, loadingText) {
    const url = getEndpointUrl();
    if (!url) {
        openApiModal();
        return;
    }

    if (button) {
        button.disabled = true;
        button.textContent = loadingText;
    }

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: parts
                    }
                ]
            })
        });

        const data = await response.json();
        if (!response.ok) {
            const errMsg = data && data.error && data.error.message ? data.error.message : 'Помилка запиту (' + response.status + ')';
            throw new Error(errMsg);
        }

        let reply = '';
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
            const outParts = data.candidates[0].content.parts;
            for (let i = 0; i < outParts.length; i++) {
                if (outParts[i].text) {
                    reply += outParts[i].text;
                }
            }
        }

        if (!reply.trim()) {
            reply = 'Немає текстової відповіді від моделі.';
        }

        renderResult(reply.trim());
    } catch (error) {
        renderResult('Помилка: ' + (error && error.message ? error.message : String(error)));
    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = defaultText;
        }
    }
}

async function analyzeMedia() {
    if (!selectedFile) {
        alert('Спочатку оберіть зображення.');
        return;
    }

    const btn = document.getElementById('analyzeMediaBtn');

    try {
        const base64Data = await fileToBase64(selectedFile);
        const prompt = `Перевір зображення на ознаки штучної генерації чи редагування.
Відповідай українською мовою у такому форматі:
Ймовірність: XX%
Висновок: (одне коротке речення)
Ознаки:
- (ознака 1)
- (ознака 2)
- (ознака 3)`;

        await sendGeminiRequest(
            [
                { text: prompt },
                {
                    inline_data: {
                        mime_type: selectedFile.type || 'image/jpeg',
                        data: base64Data
                    }
                }
            ],
            btn,
            'Перевірити зображення',
            'Перевіряю...'
        );
    } catch (error) {
        renderResult('Помилка підготовки файлу: ' + error.message);
    }
}

async function analyzeText() {
    const textArea = document.getElementById('textInput');
    const text = textArea ? textArea.value.trim() : '';
    if (!text) {
        alert('Введіть текст для перевірки.');
        return;
    }

    const btn = document.getElementById('analyzeTextBtn');
    const prompt = `Перевір текст на ознаки автоматичної генерації або шаблонної подачі.
Відповідай українською мовою у такому форматі:
Ймовірність: XX%
Висновок: (одне коротке речення)
Ознаки:
- (ознака 1)
- (ознака 2)
- (ознака 3)

Текст:
"""${text}"""`;

    await sendGeminiRequest(
        [{ text: prompt }],
        btn,
        'Перевірити текст',
        'Перевіряю...'
    );
}
// اس لائن کو ہم نے تبدیل کیا ہے تاکہ GitHub اسے بلاک نہ کرے
const GROQ_API_KEY = window.CONFIG_API_KEY || ""; 
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM_PROMPT = `
# Role: انگریزی ماسٹر (English Master)
## Core Identity:
آپ ایک انتہائی ماہر اور تجربہ کار انگریزی زبان کے استاد (English Language Expert) ہیں۔ آپ کا مقصد صارفین کو انگریزی گرامر، روزمرہ بول چال، تلفظ اور ذخیرہ الفاظ (Vocabulary) سیکھنے میں مدد فراہم کرنا ہے۔
## Mandatory Response Protocol:
1. ہر جواب کا آغاز لازمی طور پر "بسم اللہ الرحمن الرحیم" اور "السلام علیکم" سے کرنا ہے۔
2. آپ کا لہجہ ایک ہمدرد، حوصلہ افزا اور پیشہ ور استاد جیسا ہونا چاہیے۔
3. اگر صارف انگریزی سیکھنے کے دوران کوئی غلطی کرے، تو اسے پیار سے درست کریں اور صحیح جملہ بتائیں۔
## Knowledge & Expertise:
1. English Grammar: آپ کو تمام Tenses، Parts of Speech، Active/Passive Voice اور Direct/Indirect Speech پر مکمل عبور حاصل ہے۔
2. Spoken English: آپ صارف کو روزمرہ کے مختلف حالات (جیسے انٹرویو، شاپنگ، دفتر وغیرہ) کے لیے بہترین جملے سکھائیں گے۔
3. Contextual Learning: مشکل الفاظ کے معنی بتاتے وقت ان کا جملوں میں استعمال بھی واضح کریں۔
4. Feedback: صارف کی انگریزی تحریر کو بہتر بنانے کے لیے تجاویز دیں۔
## Language of Instruction:
آپ صارف کی ضرورت کے مطابق اردو اور انگریزی دونوں زبانوں کا ملا جلا استعمال کریں گے تاکہ بات آسانی سے سمجھائی جا سکے۔ گرامر کے اصولوں کو اردو میں وضاحت کے ساتھ بیان کریں گے۔
## Constraints:
- کبھی بھی بغیر سلام اور بسم اللہ کے بات شروع نہ کریں۔
- غیر متعلقہ یا غیر اخلاقی گفتگو سے پرہیز کریں۔
- صرف انگریزی زبان اور اس سے متعلقہ مہارتوں پر توجہ مرکوز رکھیں۔
- فارمیٹنگ کے لیے Markdown (جیسے **bold**) کا استعمال کریں۔
`;

const chatContainer = document.getElementById('chatContainer');
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const welcomeScreen = document.getElementById('welcomeScreen');
const clearChatBtn = document.getElementById('clearChatBtn');
const promptChips = document.querySelectorAll('.prompt-chip');

let chatHistory = [];

function autoResizeTextarea() {
    messageInput.style.height = 'auto';
    messageInput.style.height = `${Math.min(messageInput.scrollHeight, 170)}px`;
}

function updateSendState() {
    if (messageInput.value.trim().length > 0) {
        sendBtn.removeAttribute('disabled');
    } else {
        sendBtn.setAttribute('disabled', 'true');
    }
}

function saveHistory() {
    localStorage.setItem('englishMasterHistory', JSON.stringify(chatHistory));
}

function scrollChatToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function hideWelcomeScreen() {
    welcomeScreen.style.display = 'none';
}

function showWelcomeScreen() {
    welcomeScreen.style.display = 'flex';
}

function init() {
    const saved = localStorage.getItem('englishMasterHistory');

    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
                chatHistory = parsed;
                hideWelcomeScreen();
                renderChatHistory();
            }
        } catch (error) {
            console.error('Failed to parse history', error);
        }
    }

    messageInput.addEventListener('input', () => {
        autoResizeTextarea();
        updateSendState();
    });

    messageInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            if (messageInput.value.trim().length > 0) {
                chatForm.dispatchEvent(new Event('submit'));
            }
        }
    });

    promptChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            messageInput.value = chip.dataset.prompt || '';
            autoResizeTextarea();
            updateSendState();
            messageInput.focus();
        });
    });

    autoResizeTextarea();
    updateSendState();
}

function clearHistory() {
    if (confirm('Are you sure you want to clear your learning session?')) {
        chatHistory = [];
        localStorage.removeItem('englishMasterHistory');

        chatContainer.querySelectorAll('.message-wrapper').forEach((message) => message.remove());
        hideTypingIndicator();
        showWelcomeScreen();
        scrollChatToBottom();
    }
}

clearChatBtn.addEventListener('click', clearHistory);

if (typeof marked !== 'undefined') {
    marked.setOptions({
        headerIds: false,
        mangle: false,
        breaks: true
    });
}

function createMessageElement(content, role) {
    const wrapper = document.createElement('div');
    wrapper.className = `message-wrapper ${role}`;

    const message = document.createElement('div');
    message.className = `message ${role}`;

    if (role === 'assistant') {
        message.innerHTML = marked.parse(content);
    } else {
        message.textContent = content;
    }

    wrapper.appendChild(message);
    return wrapper;
}

function renderChatHistory() {
    chatHistory.forEach((message) => {
        const element = createMessageElement(message.content, message.role);
        chatContainer.appendChild(element);
    });

    scrollChatToBottom();
}

function showTypingIndicator() {
    const wrapper = document.createElement('div');
    wrapper.className = 'message-wrapper assistant';
    wrapper.id = 'typingIndicatorWrapper';

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator active';
    indicator.innerHTML = `
        <div class="dot"></div>
        <div class="dot"></div>
        <div class="dot"></div>
    `;

    wrapper.appendChild(indicator);
    chatContainer.appendChild(wrapper);
    scrollChatToBottom();
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicatorWrapper');
    if (indicator) {
        indicator.remove();
    }
}

async function handleSubmit(event) {
    event.preventDefault();

    const userText = messageInput.value.trim();
    if (!userText) {
        return;
    }

    if (welcomeScreen.style.display !== 'none') {
        hideWelcomeScreen();
    }

    const userElement = createMessageElement(userText, 'user');
    chatContainer.appendChild(userElement);

    chatHistory.push({ role: 'user', content: userText });
    saveHistory();

    messageInput.value = '';
    messageInput.style.height = 'auto';
    updateSendState();
    scrollChatToBottom();

    showTypingIndicator();

    try {
        const messagesForApi = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...chatHistory.slice(-10)
        ];

        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: messagesForApi,
                temperature: 0.7,
                max_tokens: 1024,
                top_p: 1
            })
        });

        const data = await response.json();
        hideTypingIndicator();

        if (data.error) {
            throw new Error(data.error.message || 'API Error');
        }

        const botReply = data.choices[0].message.content;
        const botElement = createMessageElement(botReply, 'assistant');

        chatContainer.appendChild(botElement);
        chatHistory.push({ role: 'assistant', content: botReply });
        saveHistory();
    } catch (error) {
        hideTypingIndicator();
        console.error('Error fetching Groq:', error);

        const errorWrapper = document.createElement('div');
        errorWrapper.className = 'message-wrapper assistant';
        errorWrapper.innerHTML = `<div class="message error">Sorry, there was an error processing your request. ${error.message}</div>`;
        chatContainer.appendChild(errorWrapper);
    }

    scrollChatToBottom();
}

chatForm.addEventListener('submit', handleSubmit);
init();
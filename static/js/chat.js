/* NextGen AI Chatbot Core JavaScript Engine */

document.addEventListener('DOMContentLoaded', () => {
    initChatApp();
});

// Application State
const state = {
    currentConversationId: null,
    conversations: [],
    isProcessing: false,
    recognition: null,
    isListening: false
};

function initChatApp() {
    setupMarkedRenderer();
    setupEventListeners();
    setupSpeechRecognition();
    loadConversations();
}

/* Configure Marked.js for Code Highlighting & Copy Button Header */
function setupMarkedRenderer() {
    const renderer = new marked.Renderer();

    renderer.code = function (code, language) {
        const lang = (language || 'text').toLowerCase();
        const validLang = hljs.getLanguage(lang) ? lang : 'plaintext';
        let highlightedCode;
        
        try {
            highlightedCode = hljs.highlight(code, { language: validLang }).value;
        } catch (err) {
            highlightedCode = code;
        }

        const codeId = 'code-' + Math.random().toString(36).substr(2, 9);
        // Escape code for raw data attribute
        const escapedRaw = code.replace(/"/g, '&quot;');

        return `
            <div class="code-container my-3 rounded-3 overflow-hidden shadow-sm">
                <div class="code-header d-flex justify-content-between align-items-center bg-dark text-white-50 px-3 py-1 fs-xs border-bottom border-secondary border-opacity-25">
                    <span class="font-monospace fw-semibold"><i class="fa-solid fa-code me-1 text-primary"></i> ${validLang}</span>
                    <button class="btn btn-xs btn-outline-light rounded px-2 py-0 copy-code-btn" data-code="${escapedRaw}">
                        <i class="fa-regular fa-copy me-1"></i> Copy code
                    </button>
                </div>
                <pre class="m-0 p-3 bg-black text-light font-monospace fs-sm"><code id="${codeId}" class="language-${validLang}">${highlightedCode}</code></pre>
            </div>
        `;
    };

    marked.setOptions({
        renderer: renderer,
        gfm: true,
        breaks: true
    });
}

/* Setup UI Event Listeners */
function setupEventListeners() {
    // Chat Form Submit
    const chatForm = document.getElementById('chatForm');
    const userInputTextarea = document.getElementById('userInputTextarea');

    if (chatForm && userInputTextarea) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleSendMessage();
        });

        // Auto-expand Textarea & Shift+Enter support
        userInputTextarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
            }
        });

        userInputTextarea.addEventListener('input', () => {
            // Auto resize height
            userInputTextarea.style.height = 'auto';
            userInputTextarea.style.height = Math.min(userInputTextarea.scrollHeight, 150) + 'px';

            // Update Char counter
            const count = userInputTextarea.value.length;
            const counterEl = document.getElementById('charCounter');
            if (counterEl) counterEl.textContent = `${count} / 2000`;
        });
    }

    // New Chat Button
    document.getElementById('newChatBtn')?.addEventListener('click', () => {
        startNewChat();
    });

    // Preset Prompt Chips
    document.querySelectorAll('.prompt-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const promptText = chip.getAttribute('data-prompt');
            if (promptText) {
                userInputTextarea.value = promptText;
                handleSendMessage();
            }
        });
    });

    // Search Conversation History
    document.getElementById('searchChatInput')?.addEventListener('input', (e) => {
        filterConversations(e.target.value);
    });

    // Export Chat Button
    document.getElementById('exportChatBtn')?.addEventListener('click', handleExportChat);

    // Delete Current Chat Button
    document.getElementById('deleteCurrentChatBtn')?.addEventListener('click', () => {
        if (!state.currentConversationId) {
            showToast('No active conversation to delete.', 'warning');
            return;
        }
        const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
        modal.show();
    });

    document.getElementById('confirmDeleteBtn')?.addEventListener('click', async () => {
        if (state.currentConversationId) {
            await deleteConversationApi(state.currentConversationId);
            const modalEl = document.getElementById('deleteModal');
            const modal = bootstrap.Modal.getInstance(modalEl);
            modal?.hide();
        }
    });

    // Rename Chat Button
    document.getElementById('renameCurrentChatBtn')?.addEventListener('click', () => {
        if (!state.currentConversationId) return;
        const currentTitle = document.querySelector('#currentChatTitle span')?.textContent || '';
        document.getElementById('newTitleInput').value = currentTitle;
        const modal = new bootstrap.Modal(document.getElementById('renameModal'));
        modal.show();
    });

    document.getElementById('saveTitleBtn')?.addEventListener('click', async () => {
        const newTitle = document.getElementById('newTitleInput').value.trim();
        if (newTitle && state.currentConversationId) {
            await renameConversationApi(state.currentConversationId, newTitle);
            const modalEl = document.getElementById('renameModal');
            const modal = bootstrap.Modal.getInstance(modalEl);
            modal?.hide();
        }
    });

    // Mobile Sidebar Drawer Toggle
    const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
    const closeSidebarBtn = document.getElementById('closeSidebarBtn');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const chatSidebar = document.getElementById('chatSidebar');

    function toggleMobileSidebar(show) {
        chatSidebar?.classList.toggle('show', show);
        sidebarOverlay?.classList.toggle('show', show);
    }

    mobileSidebarToggle?.addEventListener('click', () => toggleMobileSidebar(true));
    closeSidebarBtn?.addEventListener('click', () => toggleMobileSidebar(false));
    sidebarOverlay?.addEventListener('click', () => toggleMobileSidebar(false));

    // Global Delegate Click for Copy Code Buttons
    document.addEventListener('click', (e) => {
        const copyBtn = e.target.closest('.copy-code-btn');
        if (copyBtn) {
            const rawCode = copyBtn.getAttribute('data-code');
            if (rawCode) {
                navigator.clipboard.writeText(rawCode).then(() => {
                    copyBtn.innerHTML = '<i class="fa-solid fa-check text-success me-1"></i> Copied!';
                    setTimeout(() => {
                        copyBtn.innerHTML = '<i class="fa-regular fa-copy me-1"></i> Copy code';
                    }, 2000);
                });
            }
        }
    });
}

/* Web Speech API - Voice Input */
function setupSpeechRecognition() {
    const micBtn = document.getElementById('micBtn');
    const micIcon = document.getElementById('micIcon');
    const voiceStatusText = document.getElementById('voiceStatusText');

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        if (micBtn) {
            micBtn.style.display = 'none'; // Speech recognition not supported by browser
        }
        return;
    }

    state.recognition = new SpeechRecognition();
    state.recognition.continuous = false;
    state.recognition.interimResults = true;
    state.recognition.lang = 'en-US';

    state.recognition.onstart = () => {
        state.isListening = true;
        micIcon.className = 'fa-solid fa-microphone-slash text-danger fa-beat-fade';
        micBtn.classList.add('btn-light');
        if (voiceStatusText) voiceStatusText.textContent = 'Listening... Speak into your microphone.';
    };

    state.recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }
        const userInputTextarea = document.getElementById('userInputTextarea');
        if (userInputTextarea) {
            userInputTextarea.value = transcript;
            userInputTextarea.dispatchEvent(new Event('input'));
        }
    };

    state.recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        stopListening();
    };

    state.recognition.onend = () => {
        stopListening();
    };

    micBtn?.addEventListener('click', () => {
        if (state.isListening) {
            state.recognition.stop();
        } else {
            try {
                state.recognition.start();
            } catch (err) {
                console.error(err);
            }
        }
    });

    function stopListening() {
        state.isListening = false;
        micIcon.className = 'fa-solid fa-microphone';
        micBtn.classList.remove('btn-light');
        if (voiceStatusText) voiceStatusText.textContent = 'Press Enter to send, Shift + Enter for new line';
    }
}

/* Load Conversation History List */
async function loadConversations() {
    const historySpinner = document.getElementById('historySpinner');
    historySpinner?.classList.remove('d-none');

    try {
        const response = await fetch('/api/conversations');
        const data = await response.json();

        if (data.success) {
            state.conversations = data.data;
            renderCategorizedConversations(state.conversations);
        }
    } catch (err) {
        console.error('Failed to load conversations:', err);
    } finally {
        historySpinner?.classList.add('d-none');
    }
}

/* Group & Render Conversations by Date */
function renderCategorizedConversations(convList) {
    const container = document.getElementById('conversationList');
    if (!container) return;

    if (!convList || convList.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4 text-secondary small">
                <i class="fa-solid fa-comments text-opacity-25 fa-2x mb-2"></i>
                <div>No previous conversations.</div>
            </div>
        `;
        return;
    }

    const now = new Date();
    const todayList = [];
    const yesterdayList = [];
    const weekList = [];
    const olderList = [];

    convList.forEach(conv => {
        const convDate = new Date(conv.updated_at || conv.created_at);
        const diffDays = Math.floor((now - convDate) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            todayList.push(conv);
        } else if (diffDays === 1) {
            yesterdayList.push(conv);
        } else if (diffDays <= 7) {
            weekList.push(conv);
        } else {
            olderList.push(conv);
        }
    });

    let html = '';

    if (todayList.length > 0) {
        html += `<div class="history-category-title">Today</div>`;
        html += todayList.map(c => renderConvItemHtml(c)).join('');
    }
    if (yesterdayList.length > 0) {
        html += `<div class="history-category-title">Yesterday</div>`;
        html += yesterdayList.map(c => renderConvItemHtml(c)).join('');
    }
    if (weekList.length > 0) {
        html += `<div class="history-category-title">Previous 7 Days</div>`;
        html += weekList.map(c => renderConvItemHtml(c)).join('');
    }
    if (olderList.length > 0) {
        html += `<div class="history-category-title">Older</div>`;
        html += olderList.map(c => renderConvItemHtml(c)).join('');
    }

    container.innerHTML = html;

    // Attach Click Events to Conversation Items
    container.querySelectorAll('.conv-item').forEach(item => {
        item.addEventListener('click', (e) => {
            if (e.target.closest('.delete-conv-btn')) return; // Ignore if delete icon clicked
            const convId = parseInt(item.getAttribute('data-id'));
            switchConversation(convId);
        });

        item.querySelector('.delete-conv-btn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            const convId = parseInt(item.getAttribute('data-id'));
            deleteConversationApi(convId);
        });
    });
}

function renderConvItemHtml(conv) {
    const isActive = conv.id === state.currentConversationId ? 'active' : '';
    return `
        <div class="conv-item ${isActive}" data-id="${conv.id}">
            <div class="d-flex align-items-center gap-2 overflow-hidden">
                <i class="fa-regular fa-message text-secondary fs-xs"></i>
                <span class="text-truncate">${escapeHtml(conv.title)}</span>
            </div>
            <div class="conv-actions">
                <button class="btn btn-icon btn-xs text-secondary hover-danger delete-conv-btn" title="Delete">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        </div>
    `;
}

function filterConversations(query) {
    if (!query.trim()) {
        renderCategorizedConversations(state.conversations);
        return;
    }
    const filtered = state.conversations.filter(c => 
        c.title.toLowerCase().includes(query.toLowerCase())
    );
    renderCategorizedConversations(filtered);
}

/* Start New Conversation */
function startNewChat() {
    state.currentConversationId = null;
    document.getElementById('messagesList').innerHTML = '';
    document.getElementById('welcomeScreen')?.classList.remove('d-none');
    document.getElementById('currentChatTitle').querySelector('span').textContent = 'New Chat';
    renderCategorizedConversations(state.conversations);
}

/* Switch Active Conversation */
async function switchConversation(convId) {
    if (state.currentConversationId === convId) return;

    state.currentConversationId = convId;
    renderCategorizedConversations(state.conversations);

    try {
        const response = await fetch(`/api/conversations/${convId}`);
        const data = await response.json();

        if (data.success && data.data) {
            const conv = data.data;
            document.getElementById('currentChatTitle').querySelector('span').textContent = conv.title;
            document.getElementById('welcomeScreen')?.classList.add('d-none');

            const messagesList = document.getElementById('messagesList');
            messagesList.innerHTML = '';

            conv.messages.forEach(msg => {
                appendMessageBubble(msg.role, msg.content, msg.timestamp, false);
            });

            scrollToBottom();
        }
    } catch (err) {
        showToast('Failed to load conversation history.', 'error');
    }
}

/* Send Message Flow */
async function handleSendMessage() {
    if (state.isProcessing) return;

    const userInputTextarea = document.getElementById('userInputTextarea');
    const messageText = userInputTextarea.value.trim();

    if (!messageText) return;

    state.isProcessing = true;

    // Reset textarea
    userInputTextarea.value = '';
    userInputTextarea.style.height = 'auto';
    document.getElementById('charCounter').textContent = '0 / 2000';

    // Hide welcome screen
    document.getElementById('welcomeScreen')?.classList.add('d-none');

    // Append User Message to UI
    appendMessageBubble('user', messageText, new Date().toISOString());
    scrollToBottom();

    // Show Typing Indicator
    const typingIndicator = document.getElementById('typingIndicator');
    typingIndicator?.classList.remove('d-none');
    scrollToBottom();

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: messageText,
                conversation_id: state.currentConversationId
            })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            state.currentConversationId = data.conversation_id;
            
            // Append AI Response
            appendMessageBubble('assistant', data.response.content, data.response.timestamp);
            
            // Update Title Header
            document.getElementById('currentChatTitle').querySelector('span').textContent = data.title;

            // Refresh History
            await loadConversations();
        } else {
            showToast(data.message || 'Error generating AI response.', 'error');
            appendErrorMessageBubble(data.message || 'Sorry, I couldn\'t generate a response right now. Please try again.');
        }
    } catch (err) {
        console.error('Chat error:', err);
        showToast('Network error while connecting to AI backend.', 'error');
        appendErrorMessageBubble('Network error. Please check your connection and try again.');
    } finally {
        typingIndicator?.classList.add('d-none');
        state.isProcessing = false;
        scrollToBottom();
    }
}

/* Regenerate Last Response */
async function handleRegenerateResponse() {
    if (!state.currentConversationId || state.isProcessing) return;

    state.isProcessing = true;
    const typingIndicator = document.getElementById('typingIndicator');
    typingIndicator?.classList.remove('d-none');

    try {
        const response = await fetch('/api/chat/regenerate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conversation_id: state.currentConversationId })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            // Remove last assistant message element from UI
            const messagesList = document.getElementById('messagesList');
            const lastAiMsg = messagesList.querySelector('.message-row.ai-row:last-child');
            if (lastAiMsg) lastAiMsg.remove();

            // Append regenerated response
            appendMessageBubble('assistant', data.response.content, data.response.timestamp);
        } else {
            showToast(data.message || 'Failed to regenerate response.', 'error');
        }
    } catch (err) {
        showToast('Error during regeneration.', 'error');
    } finally {
        typingIndicator?.classList.add('d-none');
        state.isProcessing = false;
        scrollToBottom();
    }
}

/* Render Message Bubble in DOM */
function appendMessageBubble(role, content, timestampStr, scroll = true) {
    const messagesList = document.getElementById('messagesList');
    if (!messagesList) return;

    const isUser = role === 'user';
    const rowClass = isUser ? 'user-row' : 'ai-row';
    const timestampFormatted = timestampStr ? new Date(timestampStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

    let formattedContent = content;
    if (!isUser) {
        // Sanitize & Parse Markdown
        const rawMarkdown = marked.parse(content);
        formattedContent = DOMPurify.sanitize(rawMarkdown);
    } else {
        formattedContent = escapeHtml(content).replace(/\n/g, '<br>');
    }

    const messageHtml = `
        <div class="message-row ${rowClass}">
            ${!isUser ? `
                <div class="avatar ai-avatar rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm">
                    <i class="fa-solid fa-robot"></i>
                </div>
            ` : ''}
            
            <div class="message-bubble-wrapper">
                <div class="message-bubble shadow-sm">
                    ${formattedContent}
                </div>
                <div class="message-actions align-items-center justify-content-${isUser ? 'end' : 'start'}">
                    <span class="fs-xs text-secondary opacity-75">${timestampFormatted}</span>
                    
                    ${!isUser ? `
                        <button class="copy-full-msg-btn" title="Copy Text" data-text="${escapeHtml(content)}">
                            <i class="fa-regular fa-copy"></i>
                        </button>
                        <button class="regenerate-msg-btn" title="Regenerate Answer">
                            <i class="fa-solid fa-rotate"></i>
                        </button>
                        <button class="like-btn" title="Helpful"><i class="fa-regular fa-thumbs-up"></i></button>
                    ` : ''}
                </div>
            </div>

            ${isUser ? `
                <div class="avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm">
                    U
                </div>
            ` : ''}
        </div>
    `;

    messagesList.insertAdjacentHTML('beforeend', messageHtml);

    // Attach Listeners to Newly Inserted Message Action Buttons
    const lastRow = messagesList.lastElementChild;
    if (lastRow) {
        lastRow.querySelector('.copy-full-msg-btn')?.addEventListener('click', function () {
            const rawText = this.getAttribute('data-text');
            navigator.clipboard.writeText(rawText).then(() => {
                showToast('Response copied to clipboard!', 'success');
            });
        });

        lastRow.querySelector('.regenerate-msg-btn')?.addEventListener('click', handleRegenerateResponse);

        lastRow.querySelector('.like-btn')?.addEventListener('click', function () {
            this.classList.toggle('text-success');
            showToast('Feedback recorded. Thank you!', 'info');
        });
    }

    if (scroll) scrollToBottom();
}

function appendErrorMessageBubble(msg) {
    appendMessageBubble('assistant', `⚠️ **Error:** ${msg}`, new Date().toISOString());
}

/* API Calls */
async function renameConversationApi(convId, newTitle) {
    try {
        const res = await fetch(`/api/conversations/${convId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: newTitle })
        });
        const data = await res.json();
        if (data.success) {
            showToast('Title updated successfully!', 'success');
            document.getElementById('currentChatTitle').querySelector('span').textContent = newTitle;
            await loadConversations();
        } else {
            showToast(data.message || 'Failed to rename.', 'error');
        }
    } catch (err) {
        showToast('Error updating title.', 'error');
    }
}

async function deleteConversationApi(convId) {
    try {
        const res = await fetch(`/api/conversations/${convId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
            showToast('Conversation deleted.', 'info');
            if (state.currentConversationId === convId) {
                startNewChat();
            }
            await loadConversations();
        } else {
            showToast(data.message || 'Failed to delete conversation.', 'error');
        }
    } catch (err) {
        showToast('Error deleting conversation.', 'error');
    }
}

function handleExportChat() {
    if (!state.currentConversationId) {
        showToast('No active conversation to export.', 'warning');
        return;
    }
    window.location.href = `/api/chat/export/${state.currentConversationId}`;
}

/* Utility Helpers */
function scrollToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function escapeHtml(str) {
    return (str || '').replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

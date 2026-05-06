(function () {
  if (window.RagSasChat) return;

  function createElement(tag, style, html) {
    var el = document.createElement(tag);
    if (style) Object.assign(el.style, style);
    if (html) el.innerHTML = html;
    return el;
  }

  function delay(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  function safeLog(enabled, msg, meta) {
    if (!enabled) return;
    try {
      console.log('[RagSasChat]', msg, meta || '');
    } catch (_error) {}
  }

  function estimateBackoff(attempt) {
    return Math.min(1500 * attempt, 5000);
  }

  function init(config) {
    var options = config || {};
    var apiKey = options.apiKey || options.key || '';
    var baseUrl = (options.baseUrl || window.location.origin).replace(/\/$/, '');
    var title = options.title || 'Support Chat';
    var primaryColor = options.primaryColor || '#111827';
    var debug = Boolean(options.debug);
    var storageKey = options.storageKey || 'rag_sas_widget_session';
    var timeoutMs = options.timeoutMs || 12000;

    if (!apiKey) {
      throw new Error('apiKey is required to initialize RagSasChat');
    }

    var hooks = {
      onOpen: typeof options.onOpen === 'function' ? options.onOpen : function () {},
      onMessage: typeof options.onMessage === 'function' ? options.onMessage : function () {},
      onError: typeof options.onError === 'function' ? options.onError : function () {},
      onEscalate: typeof options.onEscalate === 'function' ? options.onEscalate : function () {},
    };

    var root = createElement('div', {
      position: 'fixed',
      right: '20px',
      bottom: '20px',
      zIndex: '999999',
      fontFamily: 'Inter, system-ui, sans-serif',
    });

    var openButton = createElement('button', {
      border: 'none',
      borderRadius: '999px',
      padding: '10px 14px',
      color: '#fff',
      background: primaryColor,
      cursor: 'pointer',
      boxShadow: '0 10px 25px rgba(0,0,0,.2)',
    });
    openButton.textContent = options.buttonLabel || 'Chat';

    var panel = createElement('div', {
      display: 'none',
      marginTop: '8px',
      width: '340px',
      height: '460px',
      border: '1px solid #d1d5db',
      borderRadius: '12px',
      background: '#fff',
      overflow: 'hidden',
      boxShadow: '0 10px 30px rgba(0,0,0,.2)',
    });

    var header = createElement('div', {
      background: primaryColor,
      color: '#fff',
      padding: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontSize: '14px',
      fontWeight: '600',
    });
    header.textContent = title;

    var closeBtn = createElement('button', {
      border: 'none',
      background: 'transparent',
      color: '#fff',
      fontSize: '18px',
      cursor: 'pointer',
      marginLeft: '8px',
    });
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Close chat');
    header.appendChild(closeBtn);

    var messages = createElement('div', {
      height: '330px',
      overflowY: 'auto',
      padding: '10px',
      background: '#f8fafc',
      fontSize: '13px',
    });

    var form = createElement('form', {
      display: 'flex',
      gap: '8px',
      borderTop: '1px solid #e5e7eb',
      padding: '8px',
      background: '#fff',
    });

    var input = createElement('input', {
      flex: '1',
      border: '1px solid #cbd5e1',
      borderRadius: '8px',
      padding: '8px',
      outline: 'none',
      fontSize: '13px',
    });
    input.setAttribute('placeholder', 'Ask a question...');

    var submit = createElement('button', {
      border: 'none',
      borderRadius: '8px',
      background: primaryColor,
      color: '#fff',
      padding: '8px 12px',
      cursor: 'pointer',
      fontSize: '13px',
    });
    submit.textContent = 'Send';

    form.appendChild(input);
    form.appendChild(submit);
    panel.appendChild(header);
    panel.appendChild(messages);
    panel.appendChild(form);
    root.appendChild(openButton);
    root.appendChild(panel);
    document.body.appendChild(root);

    var sessionToken = window.localStorage.getItem(storageKey);
    var embedSessionToken = window.localStorage.getItem(storageKey + '_embed');

    function appendMessage(role, text) {
      var item = createElement('div', { marginBottom: '8px' });
      var roleTag = createElement('div', { color: '#64748b', fontSize: '11px', marginBottom: '2px' });
      roleTag.textContent = role;
      var bubble = createElement('div', {
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '8px',
        background: role === 'You' ? '#eef2ff' : '#fff',
        whiteSpace: 'pre-wrap',
        lineHeight: '1.35',
      });
      bubble.textContent = text;
      item.appendChild(roleTag);
      item.appendChild(bubble);
      messages.appendChild(item);
      messages.scrollTop = messages.scrollHeight;
    }

    async function fetchWithRetry(path, payload) {
      var attempts = 0;
      while (attempts < 3) {
        attempts += 1;
        var controller = new AbortController();
        var timeout = setTimeout(function () { controller.abort(); }, timeoutMs);
        try {
          var response = await fetch(baseUrl + path, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': apiKey,
            },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });
          clearTimeout(timeout);
          var data = await response.json().catch(function () { return {}; });
          if (!response.ok) {
            if (response.status === 429 && attempts < 3) {
              await delay(estimateBackoff(attempts));
              continue;
            }
            throw new Error(data.message || 'Request failed');
          }
          return data;
        } catch (error) {
          clearTimeout(timeout);
          if (attempts >= 3) throw error;
          await delay(estimateBackoff(attempts));
        }
      }
      throw new Error('Request failed after retries');
    }

    async function ensureSession() {
      if (sessionToken && embedSessionToken) return sessionToken;
      var session = await fetchWithRetry('/public/chat/sessions', {});
      sessionToken = session.session_token;
      embedSessionToken = session.embed_session_token;
      if (sessionToken) window.localStorage.setItem(storageKey, sessionToken);
      if (embedSessionToken) window.localStorage.setItem(storageKey + '_embed', embedSessionToken);
      return sessionToken;
    }

    openButton.addEventListener('click', function () {
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      if (panel.style.display === 'block') hooks.onOpen();
    });

    closeBtn.addEventListener('click', function () {
      panel.style.display = 'none';
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var query = input.value.trim();
      if (!query) return;

      appendMessage('You', query);
      hooks.onMessage({ role: 'user', content: query });
      input.value = '';
      input.disabled = true;
      submit.disabled = true;

      try {
        var currentSession = await ensureSession();
        var response = await fetchWithRetry('/public/chat/messages', {
          query: query,
          session_token: currentSession,
          embed_session_token: embedSessionToken,
        });
        var answer = response.answer || "I don't know";
        appendMessage('Assistant', answer);
        hooks.onMessage({
          role: 'assistant',
          content: answer,
          sources: response.sources || [],
          usedDocuments: response.used_documents || [],
        });
      } catch (error) {
        var message = error && error.message ? error.message : 'Unable to send message';
        appendMessage('System', message);
        hooks.onError({ message: message });
        if (/agent|human|escalate/i.test(message)) {
          hooks.onEscalate({ message: message });
        }
      } finally {
        input.disabled = false;
        submit.disabled = false;
        input.focus();
      }
    });

    safeLog(debug, 'Widget initialized', {
      baseUrl: baseUrl,
      hasSession: Boolean(sessionToken),
    });

    return {
      destroy: function () {
        if (root.parentNode) {
          root.parentNode.removeChild(root);
        }
      },
      resetSession: function () {
        sessionToken = null;
        embedSessionToken = null;
        window.localStorage.removeItem(storageKey);
        window.localStorage.removeItem(storageKey + '_embed');
      },
    };
  }

  window.RagSasChat = {
    init: init,
  };
})();

(function initSupportWidget() {
  const cfg = window.PVZ_CLOUD_CONFIG || {};
  const API = (cfg.apiUrl || "").replace(/\/+$/, "");

  const form = document.getElementById("supportForm");
  const statusRes = document.getElementById("supportSubmitMsg");
  const lookupInput = document.getElementById("lookupTicketCode");
  const lookupBtn = document.getElementById("lookupTicketBtn");
  const lookupResult = document.getElementById("lookupResult");
  const publicList = document.getElementById("publicTicketsList");
  const catSelect = document.getElementById("supCategory");
  const idRow = document.getElementById("supIdHint");

  const adminToggle = document.getElementById("adminToggleBtn");
  const adminPanel = document.getElementById("adminPanel");
  const adminBootstrapBox = document.getElementById("adminBootstrapBox");
  const adminBootPass = document.getElementById("adminBootPass");
  const adminBootConfirm = document.getElementById("adminBootConfirm");
  const adminBootBtn = document.getElementById("adminBootBtn");
  const adminKeyInput = document.getElementById("adminKeyInput");
  const adminLoginBtn = document.getElementById("adminLoginBtn");
  const adminLogoutBtn = document.getElementById("adminLogoutBtn");
  const adminAuthBox = document.getElementById("adminAuthBox");
  const adminWorkBox = document.getElementById("adminWorkBox");
  const adminMsg = document.getElementById("adminMsg");
  const adminList = document.getElementById("adminTicketsList");
  const recUser = document.getElementById("recUsername");
  const recId = document.getElementById("recAccountId");
  const recPass = document.getElementById("recNewPass");
  const recBtn = document.getElementById("recResetBtn");
  const recMsg = document.getElementById("recMsg");

  const SS_ADMIN_KEY = "pvz_support_admin_key";
  let adminKey = sessionStorage.getItem(SS_ADMIN_KEY) || "";

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function statusBadge(st) {
    if (st === "answered") return '<span class="sup-badge answered">Отвечено автором</span>';
    if (st === "closed") return '<span class="sup-badge closed">Закрыто</span>';
    return '<span class="sup-badge open">Ожидает ответа</span>';
  }

  function catLabel(c) {
    return ({ complaint: "Жалоба", recovery: "Восстановление по ID", bug: "Баг", question: "Вопрос" })[c] || "Вопрос";
  }

  if (catSelect && idRow) {
    catSelect.addEventListener("change", () => {
      idRow.style.display = catSelect.value === "recovery" ? "block" : "none";
    });
  }

  async function apiFetch(path, opts = {}) {
    if (!API) throw new Error("Сервер поддержки ещё подключается.");
    const r = await fetch(API + path, opts);
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  }

  async function loadPublicTickets() {
    if (!publicList) return;
    if (!API) {
      publicList.innerHTML = '<div class="dl-meta">Сервер поддержки подключается...</div>';
      return;
    }
    try {
      const { ok, data } = await apiFetch("/api/support/public");
      if (!ok || !data.tickets || !data.tickets.length) {
        publicList.innerHTML = '<div class="dl-meta">Пока нет публичных обращений. Вы можете написать первым!</div>';
        return;
      }
      publicList.innerHTML = data.tickets.map(tk => `
        <div class="ticket-item">
          <div class="ticket-top">
            <div><strong>${esc(tk.subject)}</strong> <span class="dl-meta">• ${esc(tk.author_name)} (${esc(catLabel(tk.category))})</span></div>
            <div style="display:flex; gap:8px; align-items:center;">
              <span class="code-pill">${esc(tk.ticket_code)}</span>
              ${statusBadge(tk.status)}
            </div>
          </div>
          <p class="ticket-body">${esc(tk.message)}</p>
          ${tk.admin_reply ? `<div class="admin-reply-box"><strong>Ответ автора:</strong> ${esc(tk.admin_reply)}</div>` : ""}
        </div>
      `).join("");
    } catch (_) {
      publicList.innerHTML = '<div class="dl-meta">Не удалось загрузить обращения с сервера.</div>';
    }
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusRes.textContent = "Отправка на сервер...";
      statusRes.className = "sup-msg";
      const payload = {
        author_name: document.getElementById("supAuthor").value.trim(),
        category: document.getElementById("supCategory").value,
        account_id: document.getElementById("supAccountId").value.trim(),
        subject: document.getElementById("supSubject").value.trim(),
        message: document.getElementById("supMessage").value.trim(),
      };
      try {
        const { ok, data } = await apiFetch("/api/support/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!ok) {
          statusRes.textContent = data.message || "Ошибка отправки.";
          statusRes.className = "sup-msg err";
          return;
        }
        statusRes.innerHTML = `✅ Обращение создано! Ваш код: <strong style="color:var(--gold);">${esc(data.ticket_code)}</strong> — сохраните его для проверки ответа автора.`;
        statusRes.className = "sup-msg ok";
        form.reset();
        if (idRow) idRow.style.display = "none";
        if (lookupInput) {
          lookupInput.value = data.ticket_code;
          checkTicketCode(data.ticket_code);
        }
        loadPublicTickets();
      } catch (err) {
        statusRes.textContent = err.message || "Ошибка сети.";
        statusRes.className = "sup-msg err";
      }
    });
  }

  async function checkTicketCode(codeVal) {
    const code = (codeVal || "").trim().toUpperCase();
    if (!code) return;
    lookupResult.innerHTML = '<div class="dl-meta">Поиск...</div>';
    try {
      const { ok, data } = await apiFetch(`/api/support/ticket?code=${encodeURIComponent(code)}`);
      if (!ok || !data.ticket) {
        lookupResult.innerHTML = `<div class="sup-msg err">${esc(data.message || "Тикет не найден.")}</div>`;
        return;
      }
      const tk = data.ticket;
      lookupResult.innerHTML = `
        <div class="ticket-item" style="margin-top:10px;">
          <div class="ticket-top">
            <div><strong>${esc(tk.subject)}</strong> <span class="dl-meta">• ${esc(tk.author_name)} (${esc(catLabel(tk.category))})</span></div>
            ${statusBadge(tk.status)}
          </div>
          ${tk.account_id_masked ? `<div class="dl-meta" style="margin-top:4px;">ID восстановления: <code>${esc(tk.account_id_masked)}</code></div>` : ""}
          <p class="ticket-body">${esc(tk.message)}</p>
          ${tk.admin_reply
            ? `<div class="admin-reply-box"><strong>Ответ автора:</strong> ${esc(tk.admin_reply)}</div>`
            : `<div class="dl-meta" style="margin-top:8px;">Автор ещё не ответил. Проверьте позже по этому же коду.</div>`}
        </div>
      `;
    } catch (err) {
      lookupResult.innerHTML = `<div class="sup-msg err">${esc(err.message)}</div>`;
    }
  }

  if (lookupBtn) {
    lookupBtn.addEventListener("click", () => checkTicketCode(lookupInput.value));
  }

  async function loadAdminTickets() {
    if (!adminKey) return;
    adminList.innerHTML = '<div class="dl-meta">Загрузка всех обращений...</div>';
    try {
      const { ok, status, data } = await apiFetch("/api/admin/tickets", {
        headers: { Authorization: "Admin " + adminKey },
      });
      if (!ok) {
        if (status === 403) {
          adminKey = "";
          sessionStorage.removeItem(SS_ADMIN_KEY);
          adminAuthBox.style.display = "flex";
          adminWorkBox.style.display = "none";
          adminMsg.textContent = "Неверный админ-ключ.";
          adminMsg.className = "sup-msg err";
        }
        return;
      }
      adminAuthBox.style.display = "none";
      adminWorkBox.style.display = "block";
      adminMsg.textContent = "";
      if (!data.tickets || !data.tickets.length) {
        adminList.innerHTML = '<div class="dl-meta">Обращений пока нет.</div>';
        return;
      }
      adminList.innerHTML = data.tickets.map(tk => `
        <div class="ticket-item" data-code="${esc(tk.ticket_code)}">
          <div class="ticket-top">
            <div>
              <strong>${esc(tk.subject)}</strong>
              <span class="dl-meta">• ${esc(tk.author_name)} (${esc(catLabel(tk.category))})</span>
              ${tk.account_id ? `<span class="code-pill" style="margin-left:6px;">ID: ${esc(tk.account_id)}</span>` : ""}
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
              <span class="code-pill">${esc(tk.ticket_code)}</span>
              ${statusBadge(tk.status)}
            </div>
          </div>
          <p class="ticket-body">${esc(tk.message)}</p>
          <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
            <input type="text" class="sup-input adm-reply-in" value="${esc(tk.admin_reply)}" placeholder="Ваш ответ игроку..." style="flex:1; min-width:220px;">
            <select class="sup-input adm-status-sel" style="width:auto;">
              <option value="answered" ${tk.status === "answered" ? "selected" : ""}>Отвечено</option>
              <option value="closed" ${tk.status === "closed" ? "selected" : ""}>Закрыто</option>
              <option value="open" ${tk.status === "open" ? "selected" : ""}>Открыто</option>
            </select>
            <button type="button" class="btn btn-primary adm-send-btn" style="padding:8px 16px; font-size:0.9rem;">Ответить</button>
          </div>
        </div>
      `).join("");

      adminList.querySelectorAll(".adm-send-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const card = btn.closest(".ticket-item");
          const code = card.getAttribute("data-code");
          const reply = card.querySelector(".adm-reply-in").value.trim();
          const st = card.querySelector(".adm-status-sel").value;
          if (!reply) return;
          const r = await apiFetch("/api/admin/reply", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Admin " + adminKey },
            body: JSON.stringify({ ticket_code: code, admin_reply: reply, status: st }),
          });
          if (r.ok) {
            adminMsg.textContent = `✅ Ответ сохранён для ${code}`;
            adminMsg.className = "sup-msg ok";
            loadAdminTickets();
            loadPublicTickets();
          } else {
            adminMsg.textContent = r.data.message || "Ошибка ответа.";
            adminMsg.className = "sup-msg err";
          }
        });
      });
    } catch (err) {
      adminMsg.textContent = err.message;
      adminMsg.className = "sup-msg err";
    }
  }

  async function syncAdminAuthUI() {
    if (adminKey) return;
    try {
      const r = await apiFetch("/api/admin/status");
      if (r.ok && r.data && r.data.configured === false) {
        if (adminBootstrapBox) adminBootstrapBox.style.display = "block";
        if (adminAuthBox) adminAuthBox.style.display = "none";
        return;
      }
    } catch (_) {}
    if (adminBootstrapBox) adminBootstrapBox.style.display = "none";
    if (adminAuthBox) adminAuthBox.style.display = "flex";
  }

  if (adminToggle) {
    adminToggle.addEventListener("click", () => {
      const open = adminPanel.style.display === "block";
      adminPanel.style.display = open ? "none" : "block";
      if (!open) {
        if (adminKey) loadAdminTickets();
        else syncAdminAuthUI();
      }
    });
  }

  if (adminBootBtn) {
    adminBootBtn.addEventListener("click", async () => {
      const p1 = (adminBootPass ? adminBootPass.value : "").trim();
      const p2 = (adminBootConfirm ? adminBootConfirm.value : "").trim();
      if (p1.length < 6) {
        adminMsg.textContent = "Пароль автора должен содержать минимум 6 символов.";
        adminMsg.className = "sup-msg err";
        return;
      }
      if (p1 !== p2) {
        adminMsg.textContent = "Пароли не совпадают.";
        adminMsg.className = "sup-msg err";
        return;
      }
      adminMsg.textContent = "Сохранение пароля автора в Cloudflare...";
      adminMsg.className = "sup-msg";
      const r = await apiFetch("/api/admin/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_password: p1 }),
      });
      if (r.ok) {
        adminKey = p1;
        sessionStorage.setItem(SS_ADMIN_KEY, adminKey);
        if (adminBootPass) adminBootPass.value = "";
        if (adminBootConfirm) adminBootConfirm.value = "";
        if (adminBootstrapBox) adminBootstrapBox.style.display = "none";
        adminMsg.textContent = "✅ Пароль автора создан! Добро пожаловать в панель владельца.";
        adminMsg.className = "sup-msg ok";
        loadAdminTickets();
      } else {
        adminMsg.textContent = r.data.message || "Не удалось задать пароль.";
        adminMsg.className = "sup-msg err";
        if (r.status === 409) syncAdminAuthUI();
      }
    });
  }

  if (adminLoginBtn) {
    adminLoginBtn.addEventListener("click", async () => {
      const key = adminKeyInput.value.trim();
      if (!key) return;
      adminMsg.textContent = "Проверка пароля автора...";
      adminMsg.className = "sup-msg";
      const r = await apiFetch("/api/admin/login", {
        method: "POST",
        headers: { Authorization: "Admin " + key },
      });
      if (r.ok) {
        adminKey = key;
        sessionStorage.setItem(SS_ADMIN_KEY, adminKey);
        adminKeyInput.value = "";
        loadAdminTickets();
      } else {
        adminMsg.textContent = r.data.message || "Неверный пароль автора.";
        adminMsg.className = "sup-msg err";
      }
    });
  }

  if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener("click", () => {
      adminKey = "";
      sessionStorage.removeItem(SS_ADMIN_KEY);
      adminWorkBox.style.display = "none";
      adminList.innerHTML = "";
      syncAdminAuthUI();
    });
  }

  if (recBtn) {
    recBtn.addEventListener("click", async () => {
      recMsg.textContent = "Сброс пароля...";
      recMsg.className = "sup-msg";
      const r = await apiFetch("/api/admin/recover-account", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Admin " + adminKey },
        body: JSON.stringify({
          username: recUser.value.trim(),
          id: recId.value.trim(),
          new_password: recPass.value.trim(),
        }),
      });
      if (r.ok) {
        recMsg.textContent = `✅ Пароль для ${r.data.username} (ID ${r.data.id}) обновлён! Сообщите новый пароль в тикете.`;
        recMsg.className = "sup-msg ok";
      } else {
        recMsg.textContent = r.data.message || "Ошибка восстановления.";
        recMsg.className = "sup-msg err";
      }
    });
  }

  loadPublicTickets();
})();

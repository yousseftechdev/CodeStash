const STORAGE_KEY = "codestash-snippets";
const THEME_KEY = "codestash-theme";

let snippets = [];
let editingId = null;
let selectedPaletteIndex = -1;

const search = document.getElementById("search");
const languageFilter = document.getElementById("languageFilter");
const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");
const deleteAllBtn = document.getElementById("deleteAllBtn");
const snippetList = document.getElementById("snippetList");
const readerModal = document.getElementById("readerModal");
const readerTitle = document.getElementById("readerTitle");
const readerCode = document.getElementById("readerCode");
const closeReaderBtn = document.getElementById("closeReaderBtn");
const commandPalette = document.getElementById("commandPalette");
const paletteSearch = document.getElementById("paletteSearch");
const paletteResults = document.getElementById("paletteResults");
const snippetTitle = document.getElementById("snippetTitle");
const snippetLanguage = document.getElementById("snippetLanguage");
const snippetCode = document.getElementById("snippetCode");
const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");
const hljsTheme = document.getElementById("hljsTheme");
const HLJS_THEMES = {
    light: "css/summerfruit-light.css",
    dark: "css/a11y-dark.css"
};

function uid() {
    return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    hljsTheme.href = HLJS_THEMES[theme];
    themeToggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    localStorage.setItem(THEME_KEY, theme);
}

function loadSnippets() {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null) {
        snippets = [
            {
                id: uid(),
                title: "JavaScript debounce",
                language: "javascript",
                code: `function debounce(fn, delay = 300) {
let timer;
return(...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
    };
}`,
                createdAt: new Date().toISOString(),
                pinned: false
            }
        ];
        saveSnippets();
        return;
    }

    try {
        snippets = JSON.parse(raw)
    }
    catch {
        snippets = [];
    }
}

function saveSnippets() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
}

function getFilteredSnippets() {
    const q = search.value.trim().toLowerCase();
    const selectedLanguage = languageFilter.value;

    return snippets.filter((snippet) => {
        const matchesSearch = !q || snippet.title.toLowerCase().includes(q) || (snippet.language && snippet.language.toLowerCase().includes(q)) || snippet.code.toLowerCase().includes(q);
        const matchesLanguage = !selectedLanguage || snippet.language === selectedLanguage;
        return matchesSearch && matchesLanguage;
    }).sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return String(b.createdAt).localeCompare(String(a.createdAt));
    });
}

function togglePin(id) {
    snippets = snippets.map(s => s.id === id ? { ...s, pinned: !s.pinned } : s);
    saveSnippets();
    renderAll();
}
function duplicateSnippet(snippet) {
    const copy = {
        ...snippet,
        id: uid(),
        title: `${snippet.title} (Copy)`,
        createdAt: new Date().toISOString(),
        pinned: false
    }

    snippets.unshift(copy);
    saveSnippets();
    renderAll();
}

function renderLanguageFilter() {
    const current = languageFilter.value;
    const languages = [...new Set(snippets.map((s) => s.language).filter(Boolean))].sort();

    languageFilter.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All languages";
    languageFilter.appendChild(allOption);

    languages.forEach((language) => {
        const option = document.createElement("option");
        option.value = language;
        option.textContent = language;
        if (language === current) option.selected = true;
        languageFilter.appendChild(option);
    });
}

function renderSnippets() {
    snippetList.innerHTML = "";

    const filtered = getFilteredSnippets();

    if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = "No snippets found.";
        snippetList.appendChild(empty);
        return;
    }

    filtered.forEach((snippet) => {

        const card = document.createElement("div");
        card.className = "card";
        card.addEventListener("click", () => openReaderModal(snippet));

        if (snippet.pinned) {
            card.classList.add("is-pinned")
        }

        const top = document.createElement("div");
        top.className = "snippet-top";

        const title = document.createElement("h3");
        title.className = "snippet-title";
        title.textContent = snippet.title;

        if (snippet.pinned) {
            const pinBadge = document.createElement("span");
            pinBadge.className = "pin-badge";
            pinBadge.textContent = "📌";
            top.appendChild(pinBadge);
        }

        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = snippet.language || "text";

        top.appendChild(title);
        top.appendChild(badge);

        const pre = document.createElement("pre");
        const code = document.createElement("code");
        code.textContent = snippet.code;
        code.addEventListener("click", (e) => {
            e.stopPropagation();
        });

        const rawLang = String(snippet.language || "").toLowerCase().trim();
        const langClass = rawLang.replace(/\s+/g, '-');
        if (langClass) {
            code.classList.add(`language-${langClass}`);
        }
        pre.appendChild(code);

        const actions = document.createElement("div");
        actions.className = "snippet-actions";
        actions.addEventListener("click", (e) => {
            e.stopPropagation();
        });

        const copyBtn = document.createElement("button");
        copyBtn.textContent = "Copy";
        copyBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(snippet.code);
                copyBtn.textContent = "Copied!";
                setTimeout(() => { copyBtn.textContent = "Copy"; }, 1000);
            }
            catch {
                alert("Could not copy code.");
            }
        });

        const shareBtn = document.createElement("button");
        shareBtn.textContent = "Share";
        shareBtn.addEventListener("click", async () => {
            const url = getShareableUrl(snippet);
            try {
                await navigator.clipboard.writeText(url);
                shareBtn.textContent = "Link Copied!";
                setTimeout(() => { shareBtn.textContent = "Share"; }, 1200);
            }
            catch {
                alert(`Couldn't write to clipboard, copy link manually:\n${url}`);
            }
        });

        const pinBtn = document.createElement("button");
        pinBtn.textContent = snippet.pinned ? "Unpin" : "Pin";
        pinBtn.addEventListener("click", () => togglePin(snippet.id));

        const duplicateBtn = document.createElement("button");
        duplicateBtn.textContent = "Duplicate";
        duplicateBtn.addEventListener("click", () => duplicateSnippet(snippet))

        const imgBtn = document.createElement("button");
        imgBtn.textContent = "Image";
        imgBtn.addEventListener("click", () => exportSnippetAsImage(snippet));

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => startEdit(snippet));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "danger";
        deleteBtn.addEventListener("click", () => {
            if (!confirm(`Delete "${snippet.title}"?`)) return;

            snippets = snippets.filter((s) => s.id !== snippet.id);

            if (editingId === snippet.id) {
                resetForm();
            }

            saveSnippets();
            renderAll();
        });

        actions.appendChild(pinBtn);
        actions.appendChild(duplicateBtn);
        actions.appendChild(copyBtn);
        actions.appendChild(imgBtn);
        actions.appendChild(shareBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(top);
        card.appendChild(pre);
        card.appendChild(actions);

        snippetList.appendChild(card);

        hljs.highlightAll();
    });
}

function renderAll() {
    renderLanguageFilter();
    renderSnippets();
}

function resetForm() {
    editingId = null;
    snippetTitle.value = "";
    snippetLanguage.value = "";
    snippetCode.value = "";
    formTitle.textContent = "Add Snippet";
    saveBtn.textContent = "Save snippet";
    cancelEditBtn.hidden = true;
}

function startEdit(snippet) {
    editingId = snippet.id;
    snippetTitle.value = snippet.title;
    snippetLanguage.value = snippet.language;
    snippetCode.value = snippet.code;
    formTitle.textContent = "Edit Snippet";
    saveBtn.textContent = "Update snippet";
    cancelEditBtn.hidden = false;
    snippetTitle.focus();
}

function checkUrlShare() {
    const params = new URLSearchParams(window.location.search);
    const encodedData = params.get("share");
    if (!encodedData) return;

    try {
        const raw = decodeURIComponent(atob(encodedData));
        const data = JSON.parse(raw);

        if (data && data.title && data.code) {
            const importConfirmed = confirm(`Recieved shared snippet: "${data.title}" (${data.language || 'text'}).\n\nDo you want to save it to stash?`);

            if (importConfirmed) {
                snippets.unshift({
                    id: uid(),
                    title: String(data.title),
                    language: String(data.language || "").toLowerCase(),
                    code: String(data.code),
                    createdAt: new Date().toISOString(),
                    pinned: false
                });
                saveSnippets();
                renderAll();
            }
        }
    }
    catch (e) {
        alert(`Invalid share link.\nError: ${e}`);
    }
    finally {
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

function getShareableUrl(snippet) {
    const payload = btoa(encodeURIComponent(JSON.stringify({
        title: snippet.title,
        language: snippet.language,
        code: snippet.code
    })));
    return `${window.location.origin}${window.location.pathname}?share=${payload}`;
}

async function exportSnippetAsImage(snippet) {
    const container = document.createElement("div");
    container.id = "export-canvas-container";
    
    container.style.position = "absolute";
    container.style.left = "-9999px";
    container.style.top = "-9999px";

    const safeCode = snippet.code.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    container.innerHTML = `
        <div class="export-card-wrapper">
            <div class="export-card-window">
                <div class="export-card-header">
                    <div class="mac-dots">
                        <span class="dot-red"></span>
                        <span class="dot-yellow"></span>
                        <span class="dot-green"></span>
                    </div>
                    <br>
                    <div class="export-card-title">${snippet.title || "Untitled"}</div>
                    <br>
                    <span class="badge">Language: ${snippet.language || "text"}</span>
                </div>
                <br>
                <div class="export-card-body">
                    <pre><code class="language-${snippet.language || "text"}">${safeCode}</code></pre>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(container);
    hljs.highlightAll();

    try {
        const exportElement = container.querySelector(".export-card-wrapper");

        if (!exportElement) {
            throw new Error("Export wrapper element could not be found.");
        }

        const canvas = await html2canvas(exportElement, {
            scale: 2,
            useCORS: true,
            backgroundColor: null
        });

        const link = document.createElement("a");
        const safeTitle = (snippet.title || "snippet").toLowerCase().replace(/[^a-z0-9]/g, "-");
        link.download = `${safeTitle}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
    } 
    catch (err) {
        alert("Failed to generate image.");
        console.error(err);
    } 
    finally {
        document.body.removeChild(container);
    }
}

function openReaderModal(snippet) {
    readerTitle.textContent = `${snippet.title} (${snippet.language || 'text'})`;
    readerCode.textContent = snippet.code;
    readerCode.className = `language-${snippet.language || 'text'}`;
    readerCode.removeAttribute("data-highlighted");
    readerModal.hidden = false;
    hljs.highlightAll();
}

function toggleCommandPalette() {
    const isHidden = commandPalette.hidden;
    commandPalette.hidden = !isHidden;
    if (!commandPalette.hidden) {
        paletteSearch.value = "";
        selectedPaletteIndex = -1;
        renderPaletteSearchResults("");
        paletteSearch.focus();
    }
}

function updatePaletteSelection() {
    const items = paletteResults.querySelectorAll("li");
    items.forEach((item, index) => {
        if (index === selectedPaletteIndex) {
            item.classList.add("active");
            item.scrollIntoView({ block: "nearest" }); // Ensure item is in view
        }
        else {
            item.classList.remove("active");
        }
    });
}

function renderPaletteSearchResults(query) {
    paletteResults.innerHTML = "";
    const q = query.toLowerCase().trim();

    const commands = [
        { label: "Create New Snippit", action: () => { snippetTitle.focus(); } },
        { label: "Toggle Theme", action: () => { themeToggle.click(); } },
        { label: "Delete All Snippets", action: () => { deleteAllBtn.click(); } },
        { label: "Import Snippets", action: () => { importFile.click(); } },
        { label: "Export Snippets", action: () => { exportBtn.click(); } }
    ];

    commands.filter(c => c.label.toLowerCase().includes(q)).forEach(c => {
        const li = document.createElement("li");
        li.innerHTML = `<span>${c.label}</span> <span class="shortcut-hint">Action</span>`;
        li.addEventListener("click", () => {
            c.action();
            commandPalette.hidden = true;
        });
        paletteResults.appendChild(li);
    });

    snippets.filter(s => s.title.toLowerCase().includes(q)).slice(0, 5).forEach(s => {
        const li = document.createElement("li");
        li.innerHTML = `<span>${s.title}</span> <span class="shortcut-hint">Snippet (${s.language || 'text'})</span>`;
        li.addEventListener("click", () => {
            openReaderModal(s);
            commandPalette.hidden = true;
        });
        paletteResults.appendChild(li);
    });

    selectedPaletteIndex = paletteResults.children.length > 0 ? 0 : -1;
    updatePaletteSelection();
}

saveBtn.addEventListener("click", () => {
    const title = snippetTitle.value.trim();
    const language = snippetLanguage.value.trim().toLowerCase();
    const code = snippetCode.value;

    if (!title || !code) {
        alert("Please add at least a title and code.");
        return;
    }

    if (editingId) {
        snippets = snippets.map((snippet) => {
            if (snippet.id !== editingId) return snippet;

            return {
                ...snippet,
                title,
                language,
                code,
                updatedAt: new Date().toISOString(),
                pinned: false
            };
        });
    }
    else {
        snippets.unshift({
            id: uid(),
            title,
            language,
            code,
            createdAt: new Date().toISOString(),
            pinned: false
        });
    }

    saveSnippets();
    resetForm();
    renderAll();
});

cancelEditBtn.addEventListener("click", resetForm);

search.addEventListener("input", renderSnippets);
languageFilter.addEventListener("change", renderSnippets);

themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;
    applyTheme(current === "dark" ? "light" : "dark");
});

exportBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(snippets, null, 2)], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "codestash.json";
    a.click();
    URL.revokeObjectURL(url);
});

importBtn.addEventListener("click", () => {
    importFile.click();
});

importFile.addEventListener("change", async () => {
    const file = importFile.files[0];
    if (!file) return;

    try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (!Array.isArray(data)) {
            throw new Error("JSON must be an array of snippets");
        }

        const imported = data.map((item) => ({
            id: item.id || uid(),
            title: String(item.title || "Untitled"),
            language: String(item.language || "").toLowerCase(),
            code: String(item.code || ""),
            createdAt: item.createdAt || new Date().toISOString(),
            pinned: false
        }));

        const replaceExisting = confirm("Click ok to replace existing snippets\nClick cancel to merge.");

        if (replaceExisting) {
            snippets = imported;
        }
        else {
            const existingIds = new Set(snippets.map((s) => s.id));

            imported.forEach((item) => {
                if (existingIds.has(item.id)) {
                    item.id = uid();
                }
                snippets.push(item);
            });
        }

        saveSnippets();
        resetForm();
        renderAll();
    }
    catch (err) {
        alert(`Import failed: ${err.message}`);
    }

    importFile.value = "";
});

deleteAllBtn.addEventListener("click", () => {
    if (snippets.length === 0) {
        alert("There are no snippets to delete.");
        return;
    }

    const confirmed = confirm("Are you sure you want to delete all snippets?\nThis action cannot be undone.");
    if (!confirmed) return;

    snippets = [];
    resetForm();

    saveSnippets();
    renderAll();
});

closeReaderBtn.addEventListener("click", () => {
    readerModal.hidden = true;
});

snippetCode.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
        e.preventDefault();
        snippetCode.setRangeText("    ", snippetCode.selectionStart, snippetCode.selectionEnd, "end");
    }
});

paletteSearch.addEventListener("input", (e) => renderPaletteSearchResults(e.target.value));

paletteSearch.addEventListener("keydown", (e) => {
    const items = paletteResults.querySelectorAll("li");
    if (!items || !items.length) return;

    if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedPaletteIndex = (selectedPaletteIndex + 1) % items.length;
        updatePaletteSelection();
    }

    else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedPaletteIndex = (selectedPaletteIndex - 1 + items.length) % items.length;
        updatePaletteSelection();
    }

    else if (e.key === "Enter") {
        e.preventDefault();
        if (selectedPaletteIndex >= 0 && items[selectedPaletteIndex]) {
            items[selectedPaletteIndex].click();
        }
    }
});

document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveBtn.click();
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleCommandPalette();
    }

    if (e.key === "Escape") {
        e.preventDefault();
        commandPalette.hidden = true;
        readerModal.hidden = true;
        if (editingId) resetForm();
    }
});

[commandPalette, readerModal].forEach(modal => {
    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.hidden = true;
    });
});

const savedTheme = localStorage.getItem(THEME_KEY) || "light";
applyTheme(savedTheme);

loadSnippets();
checkUrlShare();
resetForm();
renderAll();
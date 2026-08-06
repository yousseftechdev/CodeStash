const STORAGE_KEY = "codestash-snippets";
const THEME_KEY = "codestash-theme";

let snippets = [];
let editingId = null;

const search = document.getElementById("search");
const languageFilter = document.getElementById("languageFilter");
const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");
const snippitList = document.getElementById("snippetList");

const snippetTitle = document.getElementById("snippetTitle");
const snippetLanguage = document.getElementById("snippetLnaguage");
const snippetCode = document.getElementById("snippetCode");
const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");

const hljsTheme = document.getElementById("hljsTheme");

const HLJS_THEMES = {
    light: "../css/summerfruit-light.css",
    dark: "../css/a11y-dark.css"
};
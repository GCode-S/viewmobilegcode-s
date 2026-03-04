const vscode = acquireVsCodeApi();
const DEFAULT_URL = "http://localhost:3000";
const DEFAULT_URL_STORAGE_KEY = "mobilePreview.defaultUrl";

function getUrlInput() {
  return document.getElementById("urlInput");
}

function getPreviewFrame() {
  return document.getElementById("preview");
}

function normalizeUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) {
    return DEFAULT_URL;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `http://${trimmed}`;
}

function getDefaultUrl() {
  const saved = localStorage.getItem(DEFAULT_URL_STORAGE_KEY);
  return normalizeUrl(saved ?? DEFAULT_URL);
}

function setDefaultUrl(url) {
  localStorage.setItem(DEFAULT_URL_STORAGE_KEY, url);
}

function loadUrl() {
  const input = getUrlInput();
  const iframe = getPreviewFrame();
  const url = normalizeUrl(input.value);
  input.value = url;
  iframe.src = url;
  setDefaultUrl(url);
}

function openDeviceBrowser() {
  const input = getUrlInput();
  const url = normalizeUrl(input.value);
  input.value = url;
  vscode.postMessage({
    type: "openDeviceBrowser",
    url,
  });
}

let scale = 1;

const phone = document.getElementById("phone");
const toolbar = document.getElementById("toolbar");
const toggleToolbarButton = document.getElementById("toggleToolbarButton");
const homeIndicator = document.getElementById("homeIndicator");
const statusTime = document.getElementById("statusTime");
const batteryPercent = document.getElementById("batteryPercent");
const batteryLevel = document.getElementById("batteryLevel");

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function applyTransform() {
  phone.style.transform = `scale(${scale})`;
}

function resetView() {
  scale = 1;
  applyTransform();
}

function pulseHomeIndicator() {
  homeIndicator.classList.add("active");
  setTimeout(() => {
    homeIndicator.classList.remove("active");
  }, 120);
}

function toggleToolbar() {
  toolbar.classList.toggle("hidden");
  toggleToolbarButton.textContent = toolbar.classList.contains("hidden")
    ? ">"
    : "<";
}

function updateClock() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  statusTime.textContent = formatter.format(now);
}

function renderBattery(level) {
  const pct = Math.round(level * 100);
  // batteryPercent.textContent = `${pct}%`;
  batteryLevel.style.width = `calc((100% - 3px) * ${pct / 100})`;
}

async function initBattery() {
  if (typeof navigator.getBattery !== "function") {
    renderBattery(1);
    return;
  }

  try {
    const battery = await navigator.getBattery();
    const sync = () => renderBattery(battery.level);
    sync();
    battery.addEventListener("levelchange", sync);
  } catch {
    renderBattery(1);
  }
}
phone.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    const delta = -event.deltaY * 0.0015;
    scale = clamp(scale + delta, 0.7, 1.8);
    applyTransform();
  },
  { passive: false },
);

phone.addEventListener("dblclick", () => {
  pulseHomeIndicator();
  resetView();
});

homeIndicator.addEventListener("click", () => {
  pulseHomeIndicator();
  resetView();
});

getUrlInput().addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    loadUrl();
  }
});

const startupUrl = getDefaultUrl();
getUrlInput().value = startupUrl;
getPreviewFrame().src = startupUrl;

updateClock();
setInterval(updateClock, 15000);
initBattery();

applyTransform();

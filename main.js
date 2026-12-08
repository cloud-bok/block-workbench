var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => WorkbenchPlugin
});
module.exports = __toCommonJS(main_exports);

// src/WorkbenchPlugin.ts
var import_obsidian20 = require("obsidian");

// src/views/WorkbenchView.ts
var import_obsidian16 = require("obsidian");

// src/renderers/WorkbenchRenderer.ts
var import_obsidian15 = require("obsidian");

// src/models/noteRef.ts
var DEFAULT_DATE_FORMAT = "YYYY-MM-DD";
var DEFAULT_TIME_FORMAT = "HH:mm";
var NOTE_PERIOD_FORMATS = [
  { id: "year", format: "YYYY" },
  { id: "month", format: "YYYY-MM" },
  { id: "week", format: "GGGG-[W]WW" },
  { id: "day", format: "YYYY-MM-DD ddd" }
];
var DEFAULT_NOTE_TEMPLATE_FOLDER = "5-Journals/{{date:YYYY}}";
var DATE_TOKEN_RE = /\{\{\s*(date|time)\s*(?::([^{}]*))?\}\}/g;
var DATE_TOKEN_TEST_RE = /\{\{\s*(?:date|time)\s*(?::[^{}]*)?\}\}/;
function stripWikiLinkWrapper(raw) {
  let value = typeof raw === "string" ? raw.trim() : "";
  if (value.startsWith("![[") && value.endsWith("]]"))
    value = value.slice(3, -2);
  else if (value.startsWith("[[") && value.endsWith("]]"))
    value = value.slice(2, -2);
  const pipeIdx = value.indexOf("|");
  if (pipeIdx !== -1)
    value = value.substring(0, pipeIdx);
  return value.trim();
}
function splitNoteRef(ref) {
  const value = stripWikiLinkWrapper(ref);
  const hashIdx = value.indexOf("#");
  if (hashIdx === -1)
    return { path: value, heading: "" };
  return {
    path: value.substring(0, hashIdx).trim(),
    heading: value.substring(hashIdx + 1).trim()
  };
}
function rewriteNoteRefPath(ref, oldPath, newPath) {
  if (!oldPath)
    return null;
  const { path, heading } = splitNoteRef(ref);
  const normalized = path.startsWith("/") ? path.substring(1) : path;
  if (!normalized || normalized !== oldPath)
    return null;
  return heading ? `${newPath}#${heading}` : newPath;
}
function hasDateTokens(ref) {
  return DATE_TOKEN_TEST_RE.test(ref || "");
}
function applyDateTokens(template, format) {
  if (!template)
    return "";
  const expanded = template.replace(DATE_TOKEN_RE, (whole, kind, fmt) => {
    const pattern = (fmt != null ? fmt : "").trim() || (kind === "time" ? DEFAULT_TIME_FORMAT : DEFAULT_DATE_FORMAT);
    let value = "";
    try {
      value = (format(pattern) || "").trim();
    } catch (e) {
      return whole;
    }
    return value;
  });
  return expanded.replace(/\/{2,}/g, "/").replace(/^\.\//, "");
}
function resolveNoteRef(ref, format) {
  const { path, heading } = splitNoteRef(ref);
  return {
    path: applyDateTokens(path, format),
    heading,
    dynamic: hasDateTokens(path)
  };
}
function buildNoteTemplatePath(period, folder = DEFAULT_NOTE_TEMPLATE_FOLDER) {
  var _a;
  const preset = (_a = NOTE_PERIOD_FORMATS.find((item) => item.id === period)) != null ? _a : NOTE_PERIOD_FORMATS[3];
  const dir = (folder || "").replace(/\/+$/, "");
  const file = `{{date:${preset.format}}}.md`;
  return dir ? `${dir}/${file}` : file;
}
function withNotePath(ref, path) {
  const { heading } = splitNoteRef(ref);
  const next = path.trim();
  if (!next)
    return heading ? `#${heading}` : "";
  return heading ? `${next}#${heading}` : next;
}

// src/models/types.ts
var BLOCK_TYPES = ["note", "url", "cascade", "action", "component"];
var LEGACY_URL_TYPE = "url";
function migrateLegacyBlockType(type) {
  return type === LEGACY_URL_TYPE ? "note" : type;
}
function sourceOfRef(ref) {
  const raw = stripWikiLinkWrapper(ref);
  if (!raw)
    return "fixed";
  if (/^https?:\/\//i.test(raw))
    return "url";
  const { path } = splitNoteRef(raw);
  return hasDateTokens(path) ? "dynamic" : "fixed";
}
function noteSourceOf(block) {
  var _a, _b;
  const url = typeof block.url === "string" ? block.url.trim() : "";
  if (block.type === LEGACY_URL_TYPE || url)
    return "url";
  return sourceOfRef((_b = (_a = block.notes) == null ? void 0 : _a[0]) != null ? _b : "");
}
function normalizeBlockType(value) {
  const v = typeof value === "string" ? value.trim().toLowerCase() : "";
  return BLOCK_TYPES.includes(v) ? v : "note";
}
var BLOCK_HEADER_DECORS = ["none", "dot", "underline", "icon"];
function normalizeBlockHeaderDecor(value) {
  const v = typeof value === "string" ? value.trim().toLowerCase() : "";
  return BLOCK_HEADER_DECORS.includes(v) ? v : "dot";
}
function normalizeBlockHeaderIcon(value) {
  return typeof value === "string" ? value.trim() : "";
}

// src/models/actionBlockConfig.ts
var ACTION_RUN_KINDS = ["link", "command"];
var MAX_ACTIONS_PER_BLOCK = 48;
var MAX_LABEL = 60;
var MAX_ICON = 2e3;
var MAX_TARGET = 2e3;
var MAX_EXTRA_BYTES = 4e3;
var ID_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;
var COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
var KNOWN_ACTION_KEYS = /* @__PURE__ */ new Set([
  "id",
  "kind",
  "label",
  "icon",
  "run",
  "target",
  "folder",
  "iconBg",
  "iconColor",
  "extra"
]);
function isActionRunKind(value) {
  return typeof value === "string" && ACTION_RUN_KINDS.includes(value);
}
function clampText(value, max) {
  if (typeof value !== "string")
    return "";
  return value.trim().slice(0, max);
}
function isIconImageRef(icon) {
  const value = (icon || "").trim();
  if (!value)
    return false;
  if (/^(https?:|data:|app:|file:)/i.test(value))
    return true;
  if (/\.(png|jpe?g|gif|webp|svg|avif|ico|bmp)$/i.test(value))
    return true;
  return /^\[\[[^\]]+\]\]$/.test(value);
}
function newActionId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}
function createDefaultAction(folder = "") {
  return {
    id: newActionId(),
    kind: "action",
    label: "",
    icon: "",
    run: "link",
    target: "",
    folder,
    iconBg: "",
    iconColor: "",
    extra: {}
  };
}
function createDefaultFolder() {
  return {
    id: newActionId(),
    kind: "folder",
    label: "",
    icon: "folder",
    run: "link",
    target: "",
    folder: "",
    iconBg: "",
    iconColor: "",
    extra: {}
  };
}
function collectExtra(obj) {
  const extra = {};
  const take = (key, value) => {
    var _a;
    if (value === void 0 || KNOWN_ACTION_KEYS.has(key))
      return;
    let json = "";
    try {
      json = (_a = JSON.stringify(value)) != null ? _a : "";
    } catch (e) {
      return;
    }
    if (json.length > MAX_EXTRA_BYTES)
      return;
    extra[key] = value;
  };
  for (const [key, value] of Object.entries(obj))
    take(key, value);
  const nested = obj.extra;
  if (nested && typeof nested === "object" && !Array.isArray(nested)) {
    for (const [key, value] of Object.entries(nested))
      take(key, value);
  }
  return extra;
}
function normalizeActionConfig(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    return null;
  const obj = raw;
  const kind = obj.kind === "folder" ? "folder" : "action";
  const id = typeof obj.id === "string" && ID_PATTERN.test(obj.id) ? obj.id : newActionId();
  return {
    id,
    kind,
    label: clampText(obj.label, MAX_LABEL),
    icon: clampText(obj.icon, MAX_ICON) || (kind === "folder" ? "folder" : ""),
    run: isActionRunKind(obj.run) ? obj.run : "link",
    target: clampText(obj.target, MAX_TARGET),
    folder: kind === "folder" ? "" : clampText(obj.folder, 32),
    iconBg: typeof obj.iconBg === "string" && COLOR_PATTERN.test(obj.iconBg.trim()) ? obj.iconBg.trim() : "",
    // 与 iconBg 同一套校验：写歪的颜色不落模型，也不要静默写回文件
    iconColor: typeof obj.iconColor === "string" && COLOR_PATTERN.test(obj.iconColor.trim()) ? obj.iconColor.trim() : "",
    extra: collectExtra(obj)
  };
}
function normalizeActionList(raw) {
  if (!Array.isArray(raw))
    return [];
  const seenIds = /* @__PURE__ */ new Set();
  const items = [];
  for (const entry of raw) {
    const normalized = normalizeActionConfig(entry);
    if (!normalized)
      continue;
    if (seenIds.has(normalized.id))
      normalized.id = newActionId();
    seenIds.add(normalized.id);
    items.push(normalized);
  }
  const folderIds = new Set(items.filter((item) => item.kind === "folder").map((item) => item.id));
  for (const item of items) {
    if (item.kind === "folder" || !item.folder)
      continue;
    if (!folderIds.has(item.folder))
      item.folder = "";
  }
  const ordered = [];
  const emitted = /* @__PURE__ */ new Set();
  for (const item of items) {
    if (item.kind === "folder") {
      if (emitted.has(item.id))
        continue;
      emitted.add(item.id);
      ordered.push(item);
      for (const child of items) {
        if (child.kind === "folder" || child.folder !== item.id)
          continue;
        emitted.add(child.id);
        ordered.push(child);
      }
    } else if (!item.folder && !emitted.has(item.id)) {
      emitted.add(item.id);
      ordered.push(item);
    }
  }
  for (const item of items)
    if (!emitted.has(item.id))
      ordered.push(item);
  return ordered;
}
function cloneActionConfig(action) {
  return {
    id: action.id,
    kind: action.kind,
    label: action.label,
    icon: action.icon,
    run: action.run,
    target: action.target,
    folder: action.folder,
    iconBg: action.iconBg,
    iconColor: action.iconColor,
    extra: { ...action.extra }
  };
}
function actionToJSON(action) {
  const out = { id: action.id };
  if (action.kind === "folder")
    out.kind = "folder";
  out.label = action.label;
  if (action.icon)
    out.icon = action.icon;
  if (action.iconBg)
    out.iconBg = action.iconBg;
  if (action.iconColor)
    out.iconColor = action.iconColor;
  if (action.kind !== "folder") {
    out.run = action.run;
    if (action.target)
      out.target = action.target;
    if (action.folder)
      out.folder = action.folder;
  }
  for (const [key, value] of Object.entries(action.extra)) {
    if (key in out)
      continue;
    out[key] = value;
  }
  return out;
}
function inferActionLinkKind(target) {
  const value = (target || "").trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(value))
    return "url";
  return "note";
}
function fileUrlToPath(target) {
  if (!/^file:/i.test(target))
    return null;
  let value = target.slice("file:".length).split(/[?#]/)[0];
  value = value.replace(/^\/\/[^/]*/, "");
  if (/^\/[A-Za-z]:[\\/]/.test(value))
    value = value.slice(1);
  try {
    value = decodeURIComponent(value);
  } catch (e) {
  }
  return value || null;
}

// src/models/componentBlockConfig.ts
var COMPONENT_EXT = ".js";
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function normalizeVaultPath(raw) {
  const segments = raw.replace(/\\/g, "/").split("/");
  const out = [];
  for (const segment of segments) {
    if (!segment || segment === ".")
      continue;
    if (segment === "..")
      return "";
    out.push(segment);
  }
  return out.join("/");
}
function normalizeComponentPath(raw) {
  if (typeof raw !== "string")
    return "";
  let value = raw.trim();
  if (!value)
    return "";
  if (value.startsWith("[[") && value.endsWith("]]")) {
    value = value.slice(2, -2);
  }
  const pipeIdx = value.indexOf("|");
  if (pipeIdx !== -1)
    value = value.slice(0, pipeIdx);
  value = value.trim();
  if (value.length >= 2 && (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1).trim();
  }
  if (value.includes("://"))
    return "";
  if (/^data:/i.test(value))
    return "";
  if (value.includes("`"))
    return "";
  value = normalizeVaultPath(value);
  if (!value)
    return "";
  return value;
}
function resolveComponentPath(raw, folder) {
  const path = normalizeComponentPath(raw);
  if (!path)
    return "";
  const dir = normalizeComponentPath(folder);
  if (!dir)
    return path;
  if (path.includes("/"))
    return path;
  const name = path.toLowerCase().endsWith(COMPONENT_EXT) ? path : `${path}${COMPONENT_EXT}`;
  return `${dir.replace(/\/+$/, "")}/${name}`;
}
function cloneValue(value) {
  if (Array.isArray(value))
    return value.map(cloneValue);
  if (isPlainObject(value)) {
    const out = {};
    for (const key of Object.keys(value))
      out[key] = cloneValue(value[key]);
    return out;
  }
  return value;
}
function normalizeCompConfig(v) {
  if (!isPlainObject(v))
    return null;
  const keys = Object.keys(v);
  if (keys.length === 0)
    return null;
  const out = {};
  for (const key of keys)
    out[key] = cloneValue(v[key]);
  return out;
}

// src/models/Block.ts
var DEFAULT_CASCADE_NAV_WIDTH = 120;
var DEFAULT_BLOCK_PAD = 12;
var Block = class {
  constructor(data) {
    var _a;
    this.id = (data == null ? void 0 : data.id) || crypto.randomUUID();
    this.title = (data == null ? void 0 : data.title) || "";
    this.type = normalizeBlockType(data == null ? void 0 : data.type);
    this.subtype = (data == null ? void 0 : data.subtype) || null;
    this.position = (data == null ? void 0 : data.position) ? { row: data.position.row, col: data.position.col } : { row: 0, col: 0 };
    this.size = (data == null ? void 0 : data.size) ? { cols: data.size.cols, rows: data.size.rows } : { cols: 6, rows: 4 };
    this.notes = (data == null ? void 0 : data.notes) ? [...data.notes] : [];
    this.url = (data == null ? void 0 : data.url) || "";
    this.orphaned = (data == null ? void 0 : data.orphaned) || false;
    this.createdAt = (data == null ? void 0 : data.createdAt) || Date.now();
    this.zIndex = (data == null ? void 0 : data.zIndex) || 1;
    this.cascadeNotes = (data == null ? void 0 : data.cascadeNotes) ? data.cascadeNotes.map((c) => ({ ...c })) : [];
    this.activeCascadeIndex = (_a = data == null ? void 0 : data.activeCascadeIndex) != null ? _a : 0;
    this.cascadeNavWidth = typeof (data == null ? void 0 : data.cascadeNavWidth) === "number" && Number.isFinite(data.cascadeNavWidth) && data.cascadeNavWidth > 0 ? Math.round(data.cascadeNavWidth) : null;
    this.blockPadding = typeof (data == null ? void 0 : data.blockPadding) === "number" && Number.isFinite(data.blockPadding) && data.blockPadding >= 0 && data.blockPadding <= 48 ? Math.round(data.blockPadding) : null;
    this.showTitle = (data == null ? void 0 : data.showTitle) || false;
    this.showBackground = (data == null ? void 0 : data.showBackground) !== false;
    this.headerDecor = normalizeBlockHeaderDecor(data == null ? void 0 : data.headerDecor);
    this.headerIcon = normalizeBlockHeaderIcon(data == null ? void 0 : data.headerIcon);
    this.displayName = (data == null ? void 0 : data.displayName) || "";
    this.actions = Array.isArray(data == null ? void 0 : data.actions) ? data.actions.map(cloneActionConfig) : [];
    this.compPath = normalizeComponentPath(data == null ? void 0 : data.compPath);
    this.compConfig = normalizeCompConfig(data == null ? void 0 : data.compConfig);
  }
  clone() {
    return new Block({ ...this });
  }
  toJSON() {
    return {
      ...this,
      position: { ...this.position },
      size: { ...this.size },
      notes: [...this.notes],
      cascadeNotes: this.cascadeNotes.map((c) => ({ ...c })),
      actions: this.actions.map(cloneActionConfig),
      compPath: this.compPath,
      // normalize 返回深拷贝：toJSON 的结果与模型不共享嵌套对象
      compConfig: normalizeCompConfig(this.compConfig)
    };
  }
  static fromJSON(json) {
    return new Block(json);
  }
};

// src/services/BlockManager.ts
var import_obsidian4 = require("obsidian");

// src/i18n.ts
function pickLang(language) {
  return language || "zh";
}
var navI18n = {
  zh: {
    rename: "\u91CD\u547D\u540D",
    hide: "\u9690\u85CF",
    show: "\u663E\u793A",
    delete: "\u5220\u9664",
    hiddenPages: "\u5DF2\u9690\u85CF\u7684\u5BFC\u822A:",
    editMode: "\u7F16\u8F91\u6A21\u5F0F",
    viewMode: "\u67E5\u770B\u6A21\u5F0F",
    showHidden: "\u663E\u793A\u9690\u85CF\u5BFC\u822A",
    addPage: "\u6DFB\u52A0\u9875\u9762",
    noBlocks: "\u6B64\u9875\u9762\u6CA1\u6709\u5361\u7247\uFF0C\u53CC\u51FB\u7A7A\u767D\u5904\u6DFB\u52A0\u5361\u7247",
    noPages: "\u6CA1\u6709\u9875\u9762\u53EF\u7528",
    undo: "\u64A4\u9500",
    redo: "\u91CD\u505A",
    renamePage: "\u91CD\u547D\u540D\u9875\u9762",
    addPageTitle: "\u6DFB\u52A0\u9875\u9762",
    name: "\u540D\u79F0",
    namePlaceholder: "\u8F93\u5165\u9875\u9762\u540D\u79F0...",
    cancel: "\u53D6\u6D88",
    confirm: "\u786E\u8BA4",
    openAsMarkdown: "\u4EE5 Markdown \u6253\u5F00",
    workbenchSettings: "Workbench \u8BBE\u7F6E",
    appearance: "\u5916\u89C2\u8BBE\u7F6E",
    settings: "\u8BBE\u7F6E",
    buttonSettings: "\u6309\u94AE\u8BBE\u7F6E",
    folderSettings: "\u6587\u4EF6\u5939\u8BBE\u7F6E",
    more: "\u66F4\u591A",
    lock: "\u9501\u5B9A",
    hiddenNav: "\u5DF2\u9690\u85CF\u5BFC\u822A",
    pluginSettings: "\u63D2\u4EF6\u8BBE\u7F6E",
    themeSaveFailed: "\u5916\u89C2\u6CA1\u6709\u5199\u8FDB\u6587\u4EF6",
    themeSaveReverted: "\u5916\u89C2\u521A\u4FDD\u5B58\u5C31\u88AB\u5916\u90E8\u4FEE\u6539\u8986\u76D6\u4E86\uFF0C\u5DF2\u56DE\u9000\u5230\u6587\u4EF6\u91CC\u7684\u8BBE\u7F6E",
    navSettings: "\u5BFC\u822A\u8BBE\u7F6E",
    navSettingsDesc: "\u80CC\u666F\u3001\u6EDA\u52A8\u4E0E\u884C\u9AD8\u53EA\u4F5C\u7528\u4E8E\u5F53\u524D\u9875\u7B7E\uFF1B\u6240\u5C5E\u6587\u4EF6\u628A\u6574\u9875\u642C\u5230\u522B\u7684\u770B\u677F\u3002",
    belongsToFile: "\u6240\u5C5E\u6587\u4EF6",
    belongsToFileDesc: "\u9009\u62E9\u522B\u7684 workbench \u6587\u4EF6\u540E\uFF0C\u786E\u8BA4\u65F6\u628A\u8FD9\u4E00\u9875\u8FDE\u540C\u5168\u90E8\u5361\u7247\u642C\u8FC7\u53BB\u3002",
    belongsToFileSinglePage: "\u5F53\u524D\u6587\u4EF6\u53EA\u5269\u8FD9\u4E00\u9875\uFF0C\u4E0D\u80FD\u79FB\u51FA\u3002",
    disableScroll: "\u7981\u6B62\u6EDA\u52A8",
    disableScrollDesc: "\u5173\u95ED\u540E\u9875\u9762\u53EF\u7EB5\u5411\u6EDA\u52A8\uFF0C\u6BCF\u4E2A\u6805\u683C\u884C\u9AD8\u5EA6\u56FA\u5B9A",
    rowHeight: "\u884C\u9AD8",
    rowHeightDesc: "\u4EC5\u5173\u95ED\u300C\u7981\u6B62\u6EDA\u52A8\u300D\u65F6\u751F\u6548\uFF0840\u2013400 px\uFF09",
    rowHeightUnit: "px",
    background: "\u80CC\u666F",
    backgroundPlaceholder: "https://\u2026 \u6216 Attachments/bg.jpg",
    backgroundBrowse: "\u4ECE vault \u9009\u62E9",
    backgroundClear: "\u6E05\u9664\u80CC\u666F",
    backgroundPickTitle: "\u9009\u62E9\u56FE\u7247\u6216\u89C6\u9891",
    backgroundSearch: "\u641C\u7D22\u56FE\u7247\u6216\u89C6\u9891\u2026",
    backgroundNoMedia: "vault \u91CC\u6CA1\u6709\u53EF\u7528\u7684\u56FE\u7247\u6216\u89C6\u9891"
  },
  en: {
    rename: "Rename",
    hide: "Hide",
    show: "Show",
    delete: "Delete",
    hiddenPages: "Hidden pages:",
    editMode: "Edit Mode",
    viewMode: "View Mode",
    showHidden: "Show Hidden Pages",
    addPage: "Add page",
    noBlocks: "No blocks on this page. Double-click empty area to add a block.",
    noPages: "No pages available",
    undo: "Undo",
    redo: "Redo",
    renamePage: "Rename Page",
    addPageTitle: "Add Page",
    name: "Name",
    namePlaceholder: "Enter page name...",
    cancel: "Cancel",
    confirm: "Confirm",
    openAsMarkdown: "Open as Markdown",
    workbenchSettings: "Workbench Settings",
    appearance: "Appearance settings",
    settings: "Settings",
    buttonSettings: "Button settings",
    folderSettings: "Folder settings",
    more: "More",
    lock: "Lock",
    hiddenNav: "Hidden nav",
    pluginSettings: "Plugin settings",
    themeSaveFailed: "Appearance was not written to the file",
    themeSaveReverted: "Appearance was overwritten right after saving; reverted to the file value",
    navSettings: "Nav settings",
    navSettingsDesc: "Background, scrolling and row height apply to this tab only; File moves the whole page to another workbench.",
    belongsToFile: "File",
    belongsToFileDesc: "Pick another workbench file to move this page and all its cards there on confirm.",
    belongsToFileSinglePage: "This is the only page in the file and cannot be moved out.",
    disableScroll: "Disable scrolling",
    disableScrollDesc: "When off, the page scrolls vertically and every grid row has a fixed height",
    rowHeight: "Row height",
    rowHeightDesc: "Used only when scrolling is enabled (40\u2013400 px)",
    rowHeightUnit: "px",
    background: "Background",
    backgroundPlaceholder: "https://\u2026 or Attachments/bg.jpg",
    backgroundBrowse: "Pick from vault",
    backgroundClear: "Clear background",
    backgroundPickTitle: "Pick an image or video",
    backgroundSearch: "Search images and videos\u2026",
    backgroundNoMedia: "No images or videos in the vault"
  }
};
var blockI18n = {
  zh: {
    type: "\u5361\u7247\u7C7B\u578B",
    note: "\u72EC\u7ACB\u5361",
    url: "\u5916\u90E8\u94FE\u63A5",
    cascade: "\u7EC4\u5408\u5361",
    action: "\u5FEB\u6377\u64CD\u4F5C",
    component: "\u7EC4\u4EF6",
    // 组件卡（type: component）：引用的 js 文件与它带来的风险提示
    componentFile: "\u7EC4\u4EF6\u6587\u4EF6",
    componentReload: "\u91CD\u8F7D",
    componentPermission: "\u8BE5\u4EE3\u7801\u62E5\u6709\u4E0E\u672C\u63D2\u4EF6\u76F8\u540C\u7684\u6743\u9650\uFF0C\u80FD\u8BFB\u5199\u6574\u4E2A vault\u3002",
    componentMissing: "\u627E\u4E0D\u5230\u7EC4\u4EF6\u6587\u4EF6",
    belongsTo: "\u6240\u5C5E\u5BFC\u822A",
    belongsToFile: "\u6240\u5C5E\u6587\u4EF6",
    loadingPages: "\u52A0\u8F7D\u4E2D\u2026",
    noPagesInFile: "\u6CA1\u6709\u9875\u9762",
    notePath: "\u6587\u4EF6\u8DEF\u5F84",
    notePathPlaceholder: "\u8F93\u5165\u8DEF\u5F84\u6216\u6587\u4EF6\u540D\uFF0C\u53EF\u8865\u5168\uFF1B#\u6807\u9898 \u53EA\u663E\u793A\u8BE5\u7AE0\u8282",
    selectNote: "\u9009\u62E9\u6587\u4EF6",
    noteSection: "\u7AE0\u8282",
    sectionAll: "\u5168\u6587",
    sectionPickNote: "\u5148\u9009\u62E9\u6587\u4EF6",
    noteSource: "\u6765\u6E90",
    noteSourceFixed: "\u56FA\u5B9A\u6587\u4EF6",
    noteSourceDynamic: "\u52A8\u6001\u6587\u4EF6",
    // note 卡的第三种来源：`url:` 非空 = 外部链接（iframe 渲染，忽略 notes）
    noteSourceUrl: "\u5916\u90E8\u94FE\u63A5",
    noteUrlLabel: "\u94FE\u63A5\u5730\u5740",
    noteUrlPlaceholder: "https://example.com",
    notePeriod: "\u65E5\u671F\u9884\u8BBE",
    notePeriodYear: "\u5E74",
    notePeriodMonth: "\u6708",
    notePeriodWeek: "\u5468",
    notePeriodDay: "\u65E5",
    noteResolved: "\u4ECA\u5929\u89E3\u6790\u4E3A",
    noteResolvedMissing: "\u4ECA\u5929\u8FD8\u6CA1\u6709\u8FD9\u4E2A\u6587\u4EF6",
    noteTemplateHint: "\u8DEF\u5F84\u53EF\u7528 {{date:\u683C\u5F0F}} \u53D8\u91CF\uFF0C\u4F8B\u5982 5-Journals/{{date:YYYY}}/{{date:YYYY-MM-DD ddd}}.md",
    urlLabel: "URL",
    urlPlaceholder: "https://example.com",
    delete: "\u5220\u9664\u5361\u7247",
    cascadeLabelPlaceholder: "\u663E\u793A\u540D\u79F0\uFF08\u7559\u7A7A\u5219\u53D6\u6587\u4EF6\u540D\uFF09",
    cascadeNavWidth: "\u5DE6\u4FA7\u5BFC\u822A\u5BBD\u5EA6",
    cascadeNavWidthDesc: "\u4EC5\u5F71\u54CD\u7EA7\u8054\u5361\u7247\u5DE6\u4FA7\u5BFC\u822A\u5BBD\u5EA6\uFF0C\u7559\u7A7A\u4F7F\u7528\u9ED8\u8BA4\u503C\uFF08px\uFF09",
    blockPadding: "\u5185\u8DDD",
    blockPaddingDesc: "\u5361\u7247\u5185\u90E8\u7559\u767D\uFF0C\u7559\u7A7A\u4F7F\u7528\u9ED8\u8BA4 12\uFF08px\uFF09",
    addNote: "\u6DFB\u52A0\u5361",
    dragToReorder: "\u62D6\u62FD\u6392\u5E8F",
    copy: "\u590D\u5236",
    blockSettings: "\u5361\u7247\u8BBE\u7F6E",
    openSourceNote: "\u6253\u5F00\u6E90\u7B14\u8BB0",
    groupBasic: "\u57FA\u7840",
    groupContent: "\u5185\u5BB9",
    groupStyle: "\u6837\u5F0F",
    showTitle: "\u5361\u7247\u6807\u9898",
    showBackground: "\u5361\u7247\u80CC\u666F",
    showBackgroundDesc: "\u5173\u95ED\u540E\u8FD9\u5F20\u5361\u4E0D\u518D\u7ED8\u5236\u5E95\u8272\uFF0C\u8FB9\u6846\u4E0E\u6807\u9898\u680F\u4FDD\u6301\u4E0D\u53D8",
    blockHeaderDecor: "\u6807\u9898\u88C5\u9970",
    blockHeaderDecorDesc: "\u53EA\u4F5C\u7528\u4E8E\u8FD9\u5F20\u5361\uFF1B\u5706\u70B9/\u4E0B\u5212\u7EBF\u7528\u5F3A\u8C03\u8272\uFF0C\u56FE\u6807\u9700\u8981\u9009\u4E00\u4E2A\u56FE\u6807",
    headerDecorNone: "\u65E0",
    headerDecorDot: "\u5706\u70B9",
    headerDecorUnderline: "\u4E0B\u5212\u7EBF",
    headerDecorIcon: "\u56FE\u6807",
    blockHeaderIcon: "\u56FE\u6807",
    chooseIcon: "\u9009\u62E9\u56FE\u6807",
    clearIcon: "\u6E05\u9664\u56FE\u6807",
    blockName: "\u5361\u7247\u540D\u79F0",
    blockNamePlaceholder: "\u8F93\u5165\u5361\u7247\u540D\u79F0...",
    deleteConfirm: "\u5220\u9664\u8FD9\u5F20\u5361\u7247\uFF1F",
    save: "\u4FDD\u5B58",
    cancel: "\u53D6\u6D88"
  },
  en: {
    type: "Block Type",
    note: "Standalone",
    url: "External URL",
    cascade: "Composite",
    action: "Quick Actions",
    component: "Component",
    componentFile: "Component file",
    componentReload: "Reload",
    componentPermission: "This code runs with the plugin's privileges and can read and write the whole vault.",
    componentMissing: "Component file not found",
    belongsTo: "Page",
    belongsToFile: "File",
    loadingPages: "Loading\u2026",
    noPagesInFile: "No pages",
    notePath: "File path",
    notePathPlaceholder: "Type a path or file name; add #Heading to show one section",
    selectNote: "Select File",
    noteSection: "Section",
    sectionAll: "Whole note",
    sectionPickNote: "Pick a file first",
    noteSource: "Source",
    noteSourceFixed: "Fixed file",
    noteSourceDynamic: "Dynamic file",
    noteSourceUrl: "External link",
    noteUrlLabel: "URL",
    noteUrlPlaceholder: "https://example.com",
    notePeriod: "Date preset",
    notePeriodYear: "Year",
    notePeriodMonth: "Month",
    notePeriodWeek: "Week",
    notePeriodDay: "Day",
    noteResolved: "Resolves to today",
    noteResolvedMissing: "Not created yet today",
    noteTemplateHint: "The path may use {{date:FORMAT}} tokens, e.g. 5-Journals/{{date:YYYY}}/{{date:YYYY-MM-DD ddd}}.md",
    urlLabel: "URL",
    urlPlaceholder: "https://example.com",
    delete: "Delete Block",
    cascadeLabelPlaceholder: "Display name (empty = filename)",
    cascadeNavWidth: "Left nav width",
    cascadeNavWidthDesc: "Only affects the cascade block left navigation width; empty uses the default (px)",
    blockPadding: "Block padding",
    blockPaddingDesc: "Inner padding of this block; empty uses the default 12 (px)",
    addNote: "Add card",
    dragToReorder: "Drag to reorder",
    copy: "Copy",
    blockSettings: "Block Settings",
    openSourceNote: "Open source note",
    groupBasic: "Basic",
    groupContent: "Content",
    groupStyle: "Style",
    showTitle: "Block title",
    showBackground: "Block background",
    showBackgroundDesc: "When off, this block draws no background; border and header stay unchanged",
    blockHeaderDecor: "Header decoration",
    blockHeaderDecorDesc: "Applies to this block only; dot/underline use the accent color, icon needs an icon id",
    headerDecorNone: "None",
    headerDecorDot: "Dot",
    headerDecorUnderline: "Underline",
    headerDecorIcon: "Icon",
    blockHeaderIcon: "Icon",
    chooseIcon: "Choose icon",
    clearIcon: "Clear icon",
    blockName: "Block name",
    blockNamePlaceholder: "Enter block name...",
    deleteConfirm: "Delete this block?",
    save: "Save",
    cancel: "Cancel"
  }
};
var settingsI18n = {
  zh: {
    title: "Workbench \u8BBE\u7F6E",
    nav: "\u5BFC\u822A",
    navPos: "\u5BFC\u822A\u680F\u4F4D\u7F6E",
    navPosDesc: "\u9009\u62E9\u5BFC\u822A\u680F\u7684\u4F4D\u7F6E",
    top: "\u9876\u90E8",
    left: "\u5DE6\u4FA7",
    right: "\u53F3\u4FA7",
    bottom: "\u5E95\u90E8",
    snapGrid: "\u5438\u9644\u6805\u683C",
    snapGridDesc: "\u8C03\u6574\u5361\u7247\u5927\u5C0F\u65F6\u81EA\u52A8\u5BF9\u9F50\u5230\u6805\u683C",
    rememberPage: "\u8BB0\u4F4F\u6700\u8FD1\u6253\u5F00\u7684\u5BFC\u822A",
    rememberPageDesc: "\u5173\u6389\u540E\u4E0D\u518D\u66F4\u65B0\uFF1B\u6587\u4EF6\u91CC\u5DF2\u6709\u7684\u6CE8\u91CA\u4F1A\u4FDD\u7559",
    theme: "\u4E3B\u9898",
    themeTitle: "Workbench \u4E3B\u9898",
    themeDesc: "\u9009\u62E9 Workbench \u89C6\u56FE\u7684\u4E3B\u9898",
    follow: "\u8DDF\u968F Obsidian",
    dark: "\u6DF1\u8272",
    light: "\u6D45\u8272",
    advanced: "\u9AD8\u7EA7",
    maxUndo: "\u6700\u5927\u64A4\u9500\u6B65\u6570",
    maxUndoDesc: "\u6574\u4E2A\u770B\u677F\u6587\u4EF6\u4FDD\u7559\u7684\u64A4\u9500\u6B65\u6570",
    styleAdd: "\u65B0\u589E",
    styleEdit: "\u7F16\u8F91",
    styleLabel: "\u5916\u89C2\u65B9\u6848",
    styleLabelDesc: "\u672A\u6307\u5B9A\u5916\u89C2\u7684 workbench \u4F7F\u7528\u6B64\u9ED8\u8BA4\u6837\u5F0F",
    styleSaveTo: "\u4FDD\u5B58\u6837\u5F0F\u5230",
    styleNameTitle: "\u6837\u5F0F\u540D\u79F0",
    styleUpdatedNotice: "\u5DF2\u66F4\u65B0\u6837\u5F0F\u300C{name}\u300D",
    styleMoveUp: "\u4E0A\u79FB",
    styleMoveDown: "\u4E0B\u79FB",
    styleDelete: "\u5220\u9664",
    styleDeleteConfirm: "\u5220\u9664\u8BE5\u6837\u5F0F\uFF1F",
    styleDefaultLabel: "\u9ED8\u8BA4\u6837\u5F0F",
    styleCustomLabel: "\u5DF2\u81EA\u5B9A\u4E49",
    densityDense: "\u7D27\u51D1",
    densityCozy: "\u6807\u51C6",
    densityComfortable: "\u5BBD\u677E",
    themeModalTitle: "Workbench \u5916\u89C2\u8BBE\u7F6E",
    tabGlobal: "\u5168\u5C40",
    tabNav: "\u5BFC\u822A",
    tabCard: "\u5361\u7247",
    tabFonts: "\u6587\u5B57",
    libraryModalTitle: "\u7F16\u8F91\u6837\u5F0F",
    themeReset: "\u91CD\u7F6E",
    themeSaved: "\u5916\u89C2\u5DF2\u4FDD\u5B58",
    themeGroupColor: "\u989C\u8272",
    themeGroupShape: "\u5F62\u72B6\u4E0E\u95F4\u8DDD",
    themeGroupFx: "\u7EB9\u7406\u4E0E\u5149\u6548",
    axisAccent: "\u5F3A\u8C03\u8272",
    axisAccentFollow: "\u8DDF\u968F Obsidian",
    axisAccentCustom: "\u81EA\u5B9A\u4E49\u989C\u8272",
    axisAccentInvalid: "\u8BF7\u8F93\u5165 #rgb \u6216 #rrggbb",
    axisSurfaceBg: "\u9875\u9762\u80CC\u666F\u8272",
    axisSurfaceBgDesc: "\u9875\u9762\u4E0E\u5361\u7247\u80CC\u540E\u7684\u5E95\u8272\uFF1B\u91CD\u7F6E\u540E\u4E3A #000000",
    axisNavBg: "\u5BFC\u822A\u680F\u80CC\u666F\u8272",
    axisNavBgDesc: "\u9875\u7B7E\u5BFC\u822A\u6761\u7684\u5E95\u8272\u3002\u7559\u7A7A = \u9875\u7B7E\u5757\u6837\u5F0F\u7528\u5361\u7247\u5E95\u8272\uFF0C\u4E0B\u5212\u7EBF\u6837\u5F0F\u7528\u900F\u660E\uFF08\u4E0E\u9875\u9762\u540C\u8272\uFF09",
    axisNavFill: "\u5BFC\u822A\u680F\u80CC\u666F\u4E0D\u900F\u660E\u5EA6",
    axisNavFillDesc: "\u53EA\u8BA9\u5BFC\u822A\u6761\u5E95\u8272\u53D8\u900F\u660E\uFF0C\u9875\u7B7E\u6587\u5B57\u4E0E\u56FE\u6807\u4FDD\u6301\u4E0D\u900F\u660E\u3002\u9875\u9762\u6709\u7EB9\u7406\u6216\u80CC\u666F\u56FE\u65F6\u624D\u770B\u5F97\u51FA\u6548\u679C",
    axisNavBlur: "\u5BFC\u822A\u680F\u80CC\u666F\u6A21\u7CCA",
    axisNavBlurDesc: "\u5BFC\u822A\u6761\u80CC\u540E\u7684\u5185\u5BB9\u505A\u78E8\u7802\uFF080 = \u5173\u95ED\uFF09\u3002\u9700\u8981\u5BFC\u822A\u5E95\u8272\u4E0D\u900F\u660E\u5EA6\u4F4E\u4E8E 100%\uFF0C\u4E14\u80CC\u540E\u6709\u7EB9\u7406\u3001\u80CC\u666F\u56FE\u6216\u5361\u7247\u624D\u770B\u5F97\u51FA\u6548\u679C",
    axisNavTexture: "\u5BFC\u822A\u680F\u80CC\u666F\u7EB9\u7406",
    axisNavText: "\u5BFC\u822A\u9879\u6587\u5B57\u8272",
    axisNavTextDesc: "\u9875\u7B7E\u6587\u5B57\u4E0E\u56FE\u6807\u7684\u989C\u8272\u3002\u7559\u7A7A = \u8DDF\u968F\uFF1A\u5E38\u6001\u6B21\u8981\u6587\u5B57\u8272\u3001\u9009\u4E2D\u6B63\u6587\u8272\uFF1B\u8BBE\u4E86\u4E4B\u540E\u5E38\u6001\u662F\u8BE5\u8272\u7684 72%\uFF0C\u9009\u4E2D\u662F\u5168\u503C",
    axisPanelBg: "\u5361\u7247\u80CC\u666F\u8272",
    axisPanelBgDesc: "\u5361\u7247\u4E3B\u4F53\u5E95\u8272\u3002\u7559\u7A7A = \u4F7F\u7528\u6837\u5F0F\u81EA\u5E26\u5E95\u8272\u3002\u914D\u5408\u5361\u7247\u4E0D\u900F\u660E\u5EA6\u4E0E\u5361\u7247\u6A21\u7CCA\u53EF\u505A\u78E8\u7802\u9762\u677F",
    axisPanelAltBg: "\u6807\u9898\u680F\u80CC\u666F\u8272",
    axisPanelAltBgDesc: "\u5361\u7247\u6807\u9898\u680F\u4E0E\u6B21\u7EA7\u9762\uFF08\u83DC\u5355\u3001\u9875\u7B7E\uFF09\u7684\u5E95\u8272\u3002\u7559\u7A7A = \u4F7F\u7528\u6837\u5F0F\u81EA\u5E26\u5E95\u8272",
    axisBorderColor: "\u8FB9\u6846\u989C\u8272",
    axisBorderColorDesc: "\u5361\u7247\u8FB9\u6846\u4E0E\u5206\u9694\u7EBF\u7684\u989C\u8272\u3002\u7559\u7A7A = \u8DDF\u968F\u5168\u5C40\u5F3A\u8C03\u8272",
    borderFollowAccent: "\u8DDF\u968F\u5F3A\u8C03\u8272",
    axisText: "\u5361\u7247\u6B63\u6587\u8272",
    axisTextDesc: "\u5361\u7247\u91CC\u6E32\u67D3\u51FA\u6765\u7684\u6B63\u6587\u989C\u8272\u3002\u7559\u7A7A = \u8DDF\u968F Obsidian \u4E3B\u9898",
    axisTextMuted: "\u6B21\u8981\u6587\u5B57\u8272",
    axisTextMutedDesc: "\u5143\u4FE1\u606F\u3001\u5360\u4F4D\u3001\u9762\u5305\u5C51\u7B49\u5F31\u5316\u6587\u5B57\u3002\u7559\u7A7A = \u8DDF\u968F Obsidian \u4E3B\u9898",
    axisGlow: "\u52A8\u6548\u989C\u8272",
    axisGlowDesc: "\u5361\u7247\u5916\u89C2\u52A8\u6548\u4F7F\u7528\u7684\u989C\u8272\uFF1B\u7559\u7A7A = \u8DDF\u968F\u5168\u5C40\u5F3A\u8C03\u8272",
    axisCardMotion: "\u60AC\u6D6E\u52A8\u6548",
    glowMotionOff: "\u65E0",
    glowMotionFlow: "\u73AF\u7ED5\u6D41\u5149",
    glowMotionBreathe: "\u547C\u5438\u5149\u6655",
    glowMotionAurora: "\u6781\u5149\u6E10\u53D8",
    glowMotionSheen: "\u659C\u5411\u626B\u5149",
    glowMotionScan: "\u626B\u63CF\u7EBF",
    glowMotionSpotlight: "\u5149\u6807\u805A\u5149",
    axisBorderFill: "\u8FB9\u6846\u4E0D\u900F\u660E\u5EA6",
    axisTexture: "\u9875\u9762\u7EB9\u7406",
    axisTextureNone: "\u65E0",
    axisTextureDots: "\u70B9\u9635",
    axisTextureGrid: "\u6218\u672F\u7F51\u683C",
    axisPageOverlayFill: "\u9875\u9762\u80CC\u666F\u4E0D\u900F\u660E\u5EA6",
    axisCardTexture: "\u5361\u7247\u80CC\u666F\u7EB9\u7406",
    cardTextureNone: "\u65E0",
    cardTextureGrid: "\u6218\u672F\u7F51\u683C",
    cardTextureDiagonal: "\u659C\u5411\u523B\u7EBF",
    cardTextureNoise: "\u7EC6\u9897\u7C92",
    cardTextureMap: "\u5730\u56FE\u5750\u6807",
    axisFrame: "\u5916\u6846\u6837\u5F0F",
    axisFrameMotion: "\u5916\u6846\u52A8\u6548",
    frameStyleNone: "\u65E0",
    frameStyleHud: "\u523B\u5EA6\u5916\u6846",
    frameStyleStatic: "\u9759\u6001\u523B\u5EA6",
    frameMotionTelemetry: "\u9065\u6D4B\u626B\u63CF",
    frameMotionBreathe: "\u547C\u5438\u5149\u6846",
    frameMotionDataflow: "\u6570\u636E\u6D41",
    frameMotionScan: "\u8FB9\u754C\u626B\u63CF",
    axisDecor: "\u5361\u7247\u56DB\u89D2",
    axisDecorCut: "\u6218\u672F\u5207\u89D2",
    axisTitleScale: "\u6807\u9898\u5B57\u53F7",
    axisTitleWeight: "\u6807\u9898\u5B57\u91CD",
    axisLabelTracking: "\u6807\u7B7E\u5B57\u8DDD",
    axisUppercaseLabels: "\u82F1\u6587\u6807\u7B7E\u5927\u5199",
    titleWeightRegular: "\u5E38\u89C4",
    titleWeightMedium: "\u4E2D\u7B49",
    titleWeightSemibold: "\u534A\u7C97",
    titleWeightBold: "\u7C97\u4F53",
    titleWeightHeavy: "\u7279\u7C97",
    typeGroupTitle: "\u6807\u9898\u4E0E\u6807\u7B7E",
    typeGroupFonts: "\u5B57\u4F53",
    cardGroupOverall: "\u6574\u4F53",
    cardGroupMaterial: "\u5361\u7247\u80CC\u666F",
    cardGroupShape: "\u8FB9\u6846",
    cardGroupMotion: "\u5361\u7247\u52A8\u6548",
    cardGroupTitle: "\u5361\u7247\u6807\u9898\u680F",
    cardGroupText: "\u5361\u7247\u6587\u5B57",
    cardGroupBorder: "\u5361\u7247\u8FB9\u6846",
    globalGroupOverall: "\u6574\u4F53",
    globalGroupStyle: "\u4E3B\u89C6\u89C9",
    globalGroupFrame: "\u5916\u6846",
    globalGroupCanvas: "\u80CC\u666F",
    globalGroupOverlay: "\u80CC\u666F\u906E\u7F69",
    globalGroupLayout: "\u5E03\u5C40",
    cardGroupScroll: "\u6EDA\u52A8\u6761",
    axisPagePad: "\u9875\u9762\u5185\u8FB9\u8DDD",
    axisScrollbarThumbFill: "\u6ED1\u5757\u4E0D\u900F\u660E\u5EA6",
    axisDecorNone: "\u65E0",
    axisDecorHud: "\u6298\u89D2\u62EC\u53F7",
    axisNavStyle: "\u5BFC\u822A\u9879\u6837\u5F0F",
    axisNavBrand: "Logo\u6587\u5B57",
    axisNavMeta: "\u72B6\u6001\u6587\u5B57",
    axisNavHeight: "\u5BFC\u822A\u680F\u9AD8\u5EA6",
    navGroupContent: "\u54C1\u724C\u4FE1\u606F",
    navGroupBar: "\u5BFC\u822A\u680F",
    navGroupItems: "\u5BFC\u822A\u9879",
    navGroupAppearance: "\u5BFC\u822A\u5916\u89C2",
    navGroupLayout: "\u5BFC\u822A\u5E03\u5C40",
    navStyleTabs: "\u9875\u7B7E\u5757",
    axisNavAlign: "\u5BFC\u822A\u9879\u4F4D\u7F6E",
    navAlignLeft: "\u5C45\u5DE6",
    navAlignCenter: "\u5C45\u4E2D",
    navAlignRight: "\u5C45\u53F3",
    navStyleUnderline: "\u5E95\u90E8\u4E0B\u5212\u7EBF",
    navTextureNone: "\u65E0\u7EB9\u7406\uFF08\u7EAF\u51C0\uFF09",
    navTextureFog: "\u96FE\u9762\u67D4\u5149",
    navTextureBrushed: "\u62C9\u4E1D\u91D1\u5C5E",
    navTextureCarbon: "\u78B3\u7EA4\u7EF4",
    navTextureTopo: "\u7B49\u9AD8\u7EBF",
    navTextureDots: "\u5FAE\u70B9\u9635",
    axisBlockTitleFill: "\u6807\u9898\u680F\u80CC\u666F\u4E0D\u900F\u660E\u5EA6",
    axisBlockTitleFillDesc: "\u53EA\u8BA9\u5361\u7247\u6807\u9898\u680F\u5E95\u8272\u53D8\u900F\u660E\uFF0C\u6807\u9898\u6587\u5B57\u4E0E\u6309\u94AE\u4FDD\u6301\u4E0D\u900F\u660E",
    axisBlockTitleTexture: "\u6807\u9898\u680F\u80CC\u666F\u7EB9\u7406",
    axisNodeLabelOn: "NODE \u7F16\u53F7",
    axisNodeLabelOnDesc: "\u5728\u5361\u7247\u6807\u9898\u680F\u53F3\u4FA7\u663E\u793A\u6309\u9875\u9762\u5185\u5361\u7247\u987A\u5E8F\u751F\u6210\u7684 NODE \u7F16\u53F7",
    axisNodeLabelOpacity: "NODE \u7F16\u53F7\u4E0D\u900F\u660E\u5EA6",
    axisBlockFill: "\u5361\u7247\u80CC\u666F\u4E0D\u900F\u660E\u5EA6",
    axisBlockFillDesc: "\u53EA\u8BA9\u5361\u7247\u5E95\u8272\u53D8\u900F\u660E\uFF0C\u6587\u5B57\u4E0E\u5185\u5BB9\u4FDD\u6301\u4E0D\u900F\u660E\uFF1B\u9002\u5408\u914D\u9875\u9762\u80CC\u666F\u56FE",
    axisBlockBlur: "\u5361\u7247\u80CC\u666F\u6A21\u7CCA",
    axisBlockBlurDesc: "\u5361\u7247\u80CC\u540E\u7684\u80CC\u666F\u505A\u78E8\u7802\uFF080 = \u5173\u95ED\uFF09\u3002\u9700\u8981\u5361\u7247/\u6807\u9898\u680F\u4E0D\u900F\u660E\u5EA6\u4F4E\u4E8E 100%\uFF0C\u4E14\u9875\u9762\u8BBE\u4E86\u80CC\u666F\u56FE\u6216\u89C6\u9891\u624D\u770B\u5F97\u51FA\u6548\u679C",
    axisScrollbarThumb: "\u6ED1\u5757\u8272",
    axisScrollbarThumbDesc: "\u5361\u7247\u5185\u6240\u6709\u6EDA\u52A8\u5BB9\u5668\u5171\u7528\uFF08\u542B\u7EC4\u4EF6\u5361\u91CC\u7684\u6EDA\u52A8\u533A\uFF09\u3002\u7559\u7A7A\u8DDF\u968F\u5F3A\u8C03\u8272\uFF1Biframe \u5361\u5185\u90E8\u7684\u6EDA\u52A8\u6761\u4E0D\u53D7\u5F71\u54CD",
    axisScrollbarWidth: "\u6ED1\u5757\u5BBD\u5EA6",
    axisScrollbarTrack: "\u6EDA\u52A8\u6761\u80CC\u666F\u8272",
    axisScrollbarTrackDesc: "\u7559\u7A7A\u8DDF\u968F Obsidian\uFF1B\u80CC\u666F\u4E0D\u900F\u660E\u5EA6\u4E3A 0% \u65F6\u53EA\u663E\u793A\u6ED1\u5757",
    axisScrollbarTrackFill: "\u6EDA\u52A8\u6761\u80CC\u666F\u4E0D\u900F\u660E\u5EA6",
    axisScrollbarShape: "\u6ED1\u5757\u5F62\u72B6",
    scrollbarShapeFollow: "\u8DDF\u968F\u6837\u5F0F\u7247\u6BB5",
    scrollbarShapeRound: "\u5706\u89D2",
    scrollbarShapeSquare: "\u76F4\u89D2",
    axisColorFollow: "\u8DDF\u968F Obsidian\uFF08\u6E05\u9664\u672C\u9879\uFF09",
    axisColorFollowAccent: "\u8DDF\u968F\u5F3A\u8C03\u8272\uFF08\u6E05\u9664\u672C\u9879\uFF09",
    axisColorClear: "\u6E05\u9664\u672C\u9879",
    axisColorResetBlack: "\u91CD\u7F6E\u4E3A #000000",
    axisRadius: "\u5361\u7247\u5706\u89D2",
    axisRadiusCutDisabled: "\u6218\u672F\u5207\u89D2\u4F1A\u5F3A\u5236\u76F4\u89D2\uFF1B\u5207\u56DE\u5176\u4ED6\u56DB\u89D2\u6837\u5F0F\u540E\u53EF\u8C03\u6574\u5706\u89D2",
    axisBorder: "\u8FB9\u6846\u5BBD\u5EA6",
    axisDensity: "\u5361\u7247\u95F4\u8DDD",
    headerIconLabel: "\u56FE\u6807",
    headerIconPlaceholder: "lucide-rocket",
    headerIconSearchPlaceholder: "\u641C\u7D22\u56FE\u6807...",
    headerIconTooMany: "\u7ED3\u679C\u8FC7\u591A\uFF0C\u8BF7\u7EC6\u5316\u5173\u952E\u5B57",
    headerIconEmpty: "\u8F93\u5165\u5173\u952E\u5B57\u641C\u7D22\u56FE\u6807",
    headerIconDefaultHint: "\u5E38\u7528\u56FE\u6807\uFF1B\u8F93\u5165\u540D\u79F0\uFF08\u652F\u6301\u4E2D\u6587\uFF0C\u5982\u300C\u65E5\u5386\u300D\uFF09\u8FC7\u6EE4\u5168\u90E8\u56FE\u6807",
    headerIconMatchCount: "\u5339\u914D {n} \u4E2A\u56FE\u6807",
    headerIconNoMatch: "\u6CA1\u6709\u5339\u914D\u7684\u56FE\u6807",
    fontGroup: "\u5B57\u4F53",
    fontUi: "\u754C\u9762\u5B57\u4F53",
    fontUiDesc: "\u5BFC\u822A\u9875\u7B7E\u3001\u5361\u7247\u6807\u9898\u3001\u83DC\u5355\u7B49\u754C\u9762\u6587\u5B57\u3002",
    fontBody: "\u6B63\u6587\u5B57\u4F53",
    fontBodyDesc: "\u5361\u7247\u91CC\u7684\u7B14\u8BB0\u6B63\u6587\u3002",
    fontPreviewSample: "Workbench 1234 \u4E2D\u6587\u793A\u4F8B",
    fontFollowObsidian: "\u8DDF\u968F Obsidian\uFF08\u6E05\u7A7A\uFF09",
    fontFollowObsidianValue: "\u8DDF\u968F Obsidian",
    fontChoose: "\u9009\u62E9\u5B57\u4F53",
    fontQuickInterface: "\u754C\u9762",
    fontQuickText: "\u6B63\u6587",
    fontQuickMono: "\u7B49\u5BBD",
    fontPickerTitleUi: "\u754C\u9762\u5B57\u4F53",
    fontPickerTitleBody: "\u6B63\u6587\u5B57\u4F53",
    fontPickerDesc: "\u5217\u8868\u4E2D\u7B2C\u4E00\u79CD\u5B57\u4F53\u5C06\u88AB\u5E94\u7528\u3002\u82E5\u8BE5\u5B57\u4F53\u4E0D\u5B58\u5728\u4E8E\u5F53\u524D\u8BBE\u5907\u4E0A\uFF0C\u5219\u987A\u5EF6\u81F3\u5B58\u5728\u4E8E\u5F53\u524D\u8BBE\u5907\u4E0A\u7684\u5B57\u4F53\u3002",
    fontPickerSearchPlaceholder: "\u8BF7\u8F93\u5165\u5B57\u4F53\u540D\u79F0\u2026",
    fontPickerSelectedTitle: "\u5DF2\u9009\u5B57\u4F53",
    fontPickerEmptySelected: "\u5F53\u524D\u672A\u6307\u5B9A\u81EA\u5B9A\u4E49\u5B57\u4F53\u3002\u8BF7\u5728\u4E0B\u65B9\u6DFB\u52A0\u4E00\u4E2A\u3002",
    fontPickerNoMatch: "\u6CA1\u6709\u5339\u914D\u7684\u5B57\u4F53",
    fontPickerNotInstalled: "\u5F53\u524D\u8BBE\u5907\u4E0A\u672A\u5B89\u88C5",
    fontPickerManualInvalid: "\u65E0\u6CD5\u8BC6\u522B\u7684\u5B57\u4F53\u540D\u79F0",
    fontPickerManualHint: "\u6309\u56DE\u8F66\u6DFB\u52A0\u300C{name}\u300D",
    fontPickerBuiltinFallback: "\u65E0\u6CD5\u8BFB\u53D6\u7CFB\u7EDF\u5B57\u4F53\u5217\u8868\uFF0C\u6B63\u5728\u4F7F\u7528\u5185\u7F6E\u5E38\u7528\u5B57\u4F53\u5217\u8868\u3002",
    fontPickerMoreResults: "\u8FD8\u6709 {count} \u4E2A\u5B57\u4F53\uFF0C\u8F93\u5165\u4EE5\u7F29\u5C0F\u8303\u56F4",
    fontPickerLoading: "\u6B63\u5728\u8BFB\u53D6\u5B57\u4F53\u5217\u8868\u2026",
    fontPickerFull: "\u5B57\u4F53\u6808\u5DF2\u8FBE\u4E0A\u9650\uFF08\u6700\u591A 8 \u9879 / 200 \u5B57\u7B26\uFF09",
    fontPickerReset: "\u8DDF\u968F Obsidian",
    fontPickerBack: "\u8FD4\u56DE",
    fontPickerRemove: "\u79FB\u9664",
    fontPickerDrag: "\u62D6\u52A8\u6392\u5E8F",
    fontPickerVarInterface: "\u8DDF\u968F Obsidian \u7684\u754C\u9762\u5B57\u4F53",
    fontPickerVarText: "\u8DDF\u968F Obsidian \u7684\u6B63\u6587",
    fontPickerVarMono: "\u8DDF\u968F Obsidian \u7684\u7B49\u5BBD\u5B57\u4F53",
    surfaceObsidian: "\u8DDF\u968F Obsidian",
    surfaceCarbon: "\u78B3\u9ED1",
    surfaceSlate: "\u77F3\u677F",
    surfaceNord: "Nord",
    surfaceDracula: "Dracula",
    surfaceTokyo: "Tokyo Night",
    surfaceCatppuccin: "Catppuccin Mocha",
    surfaceGruvbox: "Gruvbox Dark",
    surfaceOnedark: "One Dark",
    radiusNone: "\u65E0",
    radiusXs: "\u5FAE\u5706",
    radiusSm: "\u5C0F",
    radiusMd: "\u4E2D",
    radiusLg: "\u5927",
    borderNone: "\u65E0",
    borderThin: "\u7EC6",
    borderMedium: "\u4E2D",
    borderStrong: "\u5F3A",
    styleName: "\u6837\u5F0F\u540D\u79F0",
    styleNamePlaceholder: "\u8F93\u5165\u6837\u5F0F\u540D\u79F0...",
    styleNameRequired: "\u8BF7\u8F93\u5165\u6837\u5F0F\u540D\u79F0",
    save: "\u4FDD\u5B58",
    cancel: "\u53D6\u6D88"
  },
  en: {
    title: "Workbench Settings",
    nav: "Navigation",
    navPos: "Navigation Position",
    navPosDesc: "Where to show the navigation bar",
    top: "Top",
    left: "Left",
    right: "Right",
    bottom: "Bottom",
    snapGrid: "Snap to Grid",
    snapGridDesc: "Automatically align blocks to grid when resizing",
    rememberPage: "Remember the last opened page",
    rememberPageDesc: "When off, nothing is updated; an existing comment is kept",
    theme: "Theme",
    themeTitle: "Workbench Theme",
    themeDesc: "Choose the theme for Workbench view",
    follow: "Follow Obsidian",
    dark: "Dark",
    light: "Light",
    advanced: "Advanced",
    maxUndo: "Max Undo Steps",
    maxUndoDesc: "Number of undo steps to keep per workbench file",
    styleAdd: "Add",
    styleEdit: "Edit",
    styleLabel: "Appearance preset",
    styleLabelDesc: "Workbenches without their own appearance use this default style",
    styleSaveTo: "Save to style",
    styleNameTitle: "Style name",
    styleUpdatedNotice: "Updated style \u201C{name}\u201D",
    styleMoveUp: "Move up",
    styleMoveDown: "Move down",
    styleDelete: "Delete",
    styleDeleteConfirm: "Delete this style?",
    styleDefaultLabel: "Default style",
    styleCustomLabel: "Customized",
    densityDense: "Dense",
    densityCozy: "Cozy",
    densityComfortable: "Comfortable",
    themeModalTitle: "Workbench Appearance Settings",
    tabGlobal: "Global",
    tabNav: "Navigation",
    tabCard: "Cards",
    tabFonts: "Text",
    libraryModalTitle: "Edit Style",
    themeReset: "Reset",
    themeSaved: "Appearance saved",
    themeGroupColor: "Color",
    themeGroupShape: "Shape & spacing",
    themeGroupFx: "Texture & light",
    axisAccent: "Accent",
    axisAccentFollow: "Follow Obsidian",
    axisAccentCustom: "Custom color",
    axisAccentInvalid: "Enter #rgb or #rrggbb",
    axisSurfaceBg: "Page background",
    axisSurfaceBgDesc: "Color behind the page and blocks; resetting gives #000000",
    axisNavBg: "Navigation bar background color",
    axisNavBgDesc: "Background of the tab bar. Empty: tab pills use the block color, underline style stays transparent (same as the page).",
    axisNavFill: "Navigation bar background opacity",
    axisNavFillDesc: "Fades only the tab bar background; tab labels and icons stay opaque. Visible mainly over a textured page or background image.",
    axisNavBlur: "Navigation bar background blur",
    axisNavBlurDesc: "Frosts what is behind the tab bar (0 = off). Needs background opacity below 100% and something behind it: texture, a background image or blocks.",
    axisNavTexture: "Navigation bar background texture",
    axisNavText: "Navigation item text color",
    axisNavTextDesc: "Tab labels and icons. Empty follows the theme (muted when idle, normal when active); when set, idle uses 72% of it and active the full color.",
    axisPanelBg: "Block background",
    axisPanelBgDesc: "Main block color. Empty uses the preset color. Pair it with block opacity and blur for a frosted panel.",
    axisPanelAltBg: "Title bar background",
    axisPanelAltBgDesc: "Header bar and secondary surfaces (menus, tabs). Empty uses the preset color.",
    axisBorderColor: "Border color",
    axisBorderColorDesc: "Borders and dividers. Empty follows the global accent color.",
    borderFollowAccent: "Follow accent",
    axisText: "Block text color",
    axisTextDesc: "Body text rendered inside blocks. Empty follows the Obsidian theme.",
    axisTextMuted: "Muted text color",
    axisTextMutedDesc: "Metadata, placeholders and breadcrumbs. Empty follows the Obsidian theme.",
    axisGlow: "Effect color",
    axisGlowDesc: "Color used by the card appearance effect. Empty follows the accent color.",
    axisCardMotion: "Hover effect",
    glowMotionOff: "None",
    glowMotionFlow: "Orbit flow",
    glowMotionBreathe: "Breathing glow",
    glowMotionAurora: "Aurora",
    glowMotionSheen: "Sheen sweep",
    glowMotionScan: "Scan line",
    glowMotionSpotlight: "Cursor spotlight",
    axisBorderFill: "Border opacity",
    axisTexture: "Page texture",
    axisTextureNone: "None",
    axisTextureDots: "Dot grid",
    axisTextureGrid: "Tactical grid",
    axisPageOverlayFill: "Page background opacity",
    axisCardTexture: "Block background texture",
    cardTextureNone: "None",
    cardTextureGrid: "Tactical grid",
    cardTextureDiagonal: "Diagonal cuts",
    cardTextureNoise: "Fine grain",
    cardTextureMap: "Map coordinates",
    axisFrame: "Frame style",
    axisFrameMotion: "Frame motion",
    frameStyleNone: "None",
    frameStyleHud: "Ticked frame",
    frameStyleStatic: "Static ticks",
    frameMotionTelemetry: "Telemetry sweep",
    frameMotionBreathe: "Breathing frame",
    frameMotionDataflow: "Data flow",
    frameMotionScan: "Edge scan",
    axisDecor: "Block corners",
    axisDecorCut: "Tactical cut",
    axisTitleScale: "Title scale",
    axisTitleWeight: "Title weight",
    axisLabelTracking: "Label tracking",
    axisUppercaseLabels: "Uppercase labels",
    titleWeightRegular: "Regular",
    titleWeightMedium: "Medium",
    titleWeightSemibold: "Semibold",
    titleWeightBold: "Bold",
    titleWeightHeavy: "Heavy",
    typeGroupTitle: "Titles & labels",
    typeGroupFonts: "Fonts",
    cardGroupOverall: "Overall",
    cardGroupMaterial: "Block background",
    cardGroupShape: "Border",
    cardGroupMotion: "Block motion",
    cardGroupTitle: "Card title bar",
    cardGroupText: "Card text",
    cardGroupBorder: "Card border",
    globalGroupOverall: "Overall",
    globalGroupStyle: "Visual identity",
    globalGroupFrame: "Frame",
    globalGroupCanvas: "Background",
    globalGroupOverlay: "Background mask",
    globalGroupLayout: "Layout",
    cardGroupScroll: "Scrollbar",
    axisPagePad: "Page padding",
    axisScrollbarThumbFill: "Thumb opacity",
    axisDecorNone: "None",
    axisDecorHud: "Corner brackets",
    axisNavStyle: "Navigation item style",
    axisNavBrand: "Logo text",
    axisNavMeta: "Status text",
    axisNavHeight: "Navigation bar height",
    navGroupContent: "Branding",
    navGroupBar: "Navigation bar",
    navGroupItems: "Navigation items",
    navGroupAppearance: "Navigation appearance",
    navGroupLayout: "Navigation layout",
    navStyleTabs: "Tab pills",
    axisNavAlign: "Navigation item position",
    navAlignLeft: "Left",
    navAlignCenter: "Center",
    navAlignRight: "Right",
    navStyleUnderline: "Underline",
    navTextureNone: "None (clean)",
    navTextureFog: "Soft fog",
    navTextureBrushed: "Brushed metal",
    navTextureCarbon: "Carbon fiber",
    navTextureTopo: "Topographic",
    navTextureDots: "Micro dots",
    axisBlockTitleFill: "Title bar background opacity",
    axisBlockTitleFillDesc: "Fades only the block title bar background; the title text and buttons stay opaque.",
    axisBlockTitleTexture: "Title bar background texture",
    axisNodeLabelOn: "NODE label",
    axisNodeLabelOnDesc: "Shows a per-page card sequence number on the right side of the title bar.",
    axisNodeLabelOpacity: "NODE label opacity",
    axisBlockFill: "Block background opacity",
    axisBlockFillDesc: "Fades only the block background; text and content stay opaque. Useful over page backgrounds.",
    axisBlockBlur: "Block background blur",
    axisBlockBlurDesc: "Frosts the background behind blocks (0 = off). Needs block/title opacity below 100% and a page background image or video to show.",
    axisScrollbarThumb: "Thumb color",
    axisScrollbarThumbDesc: "Shared by every scroll container inside blocks (component scroll areas included). Empty follows the accent color; scrollbars inside iframe cards are unaffected.",
    axisScrollbarWidth: "Thumb width",
    axisScrollbarTrack: "Scrollbar background",
    axisScrollbarTrackDesc: "Empty follows Obsidian; at 0% background opacity only the thumb is visible.",
    axisScrollbarTrackFill: "Scrollbar background opacity",
    axisScrollbarShape: "Thumb shape",
    scrollbarShapeFollow: "Follow CSS snippet",
    scrollbarShapeRound: "Rounded",
    scrollbarShapeSquare: "Square",
    axisColorFollow: "Follow Obsidian (clear)",
    axisColorFollowAccent: "Follow the accent (clear)",
    axisColorClear: "Clear this value",
    axisColorResetBlack: "Reset to #000000",
    axisRadius: "Block corner radius",
    axisRadiusCutDisabled: "The tactical cut forces square corners; choose another corner style to edit the radius.",
    axisBorder: "Border width",
    axisDensity: "Block gap",
    headerIconLabel: "Icon",
    headerIconPlaceholder: "lucide-rocket",
    headerIconSearchPlaceholder: "Search icons...",
    headerIconTooMany: "Too many results \u2014 refine your search",
    headerIconEmpty: "Type to search icons",
    headerIconDefaultHint: 'Common icons; type a name (Chinese works, e.g. "calendar") to filter all icons',
    headerIconMatchCount: "{n} matching icons",
    headerIconNoMatch: "No matching icons",
    fontGroup: "Fonts",
    fontUi: "Interface font",
    fontUiDesc: "Nav tabs, block titles, menus and other chrome.",
    fontBody: "Body font",
    fontBodyDesc: "Markdown content inside blocks.",
    fontPreviewSample: "Workbench 1234 Sample \u4E2D\u6587",
    fontFollowObsidian: "Follow Obsidian (clear)",
    fontFollowObsidianValue: "Follow Obsidian",
    fontChoose: "Choose font",
    fontQuickInterface: "UI",
    fontQuickText: "Text",
    fontQuickMono: "Mono",
    fontPickerTitleUi: "Interface font",
    fontPickerTitleBody: "Body font",
    fontPickerDesc: "The first font in the list is used. If it is not available on this device, the next one that is will be used instead.",
    fontPickerSearchPlaceholder: "Type a font name\u2026",
    fontPickerSelectedTitle: "Selected fonts",
    fontPickerEmptySelected: "No custom font is set. Add one below.",
    fontPickerNoMatch: "No matching fonts",
    fontPickerNotInstalled: "Not available on this device",
    fontPickerManualInvalid: "Not a usable font name",
    fontPickerManualHint: "Press Enter to add \u201C{name}\u201D",
    fontPickerBuiltinFallback: "Could not read the system font list; using the built-in list.",
    fontPickerMoreResults: "{count} more fonts \u2014 type to narrow the list",
    fontPickerLoading: "Loading fonts\u2026",
    fontPickerFull: "The font stack is full (at most 8 entries / 200 characters)",
    fontPickerReset: "Follow Obsidian",
    fontPickerBack: "Back",
    fontPickerRemove: "Remove",
    fontPickerDrag: "Drag to reorder",
    fontPickerVarInterface: "Follow Obsidian\u2019s interface font",
    fontPickerVarText: "Follow Obsidian\u2019s text font",
    fontPickerVarMono: "Follow Obsidian\u2019s monospace font",
    surfaceObsidian: "Follow Obsidian",
    surfaceCarbon: "Carbon",
    surfaceSlate: "Slate",
    surfaceNord: "Nord",
    surfaceDracula: "Dracula",
    surfaceTokyo: "Tokyo Night",
    surfaceCatppuccin: "Catppuccin Mocha",
    surfaceGruvbox: "Gruvbox Dark",
    surfaceOnedark: "One Dark",
    radiusNone: "None",
    radiusXs: "Slight",
    radiusSm: "Small",
    radiusMd: "Medium",
    radiusLg: "Large",
    borderNone: "None",
    borderThin: "Thin",
    borderMedium: "Medium",
    borderStrong: "Strong",
    styleName: "Style name",
    styleNamePlaceholder: "Enter style name...",
    styleNameRequired: "Please enter a style name",
    save: "Save",
    cancel: "Cancel"
  }
};
function lookup(dict, lang, key) {
  var _a, _b, _c;
  return (_c = (_b = (_a = dict[lang]) == null ? void 0 : _a[key]) != null ? _b : dict.en[key]) != null ? _c : key;
}
var actionI18n = {
  zh: {
    buttons: "\u6309\u94AE",
    addButton: "+ \u65B0\u5EFA\u6309\u94AE",
    addFolder: "\u65B0\u5EFA\u6587\u4EF6\u5939",
    emptyButton: "\u6CA1\u6709\u6309\u94AE\uFF0C\u53CC\u51FB\u5361\u7247\u540E\u6DFB\u52A0",
    untitledFolder: "\u672A\u547D\u540D\u6587\u4EF6\u5939",
    folderName: "\u6587\u4EF6\u5939\u540D\u79F0",
    folderNamePlaceholder: "\u5206\u7EC4\u540D\uFF0C\u663E\u793A\u5728\u5BAB\u683C\u4E0A\u65B9",
    copySuffix: "\u526F\u672C",
    copy: "\u590D\u5236",
    settings: "\u8BBE\u7F6E",
    buttonSettings: "\u6309\u94AE\u8BBE\u7F6E",
    folderSettings: "\u6587\u4EF6\u5939\u8BBE\u7F6E",
    unnamed: "\u672A\u547D\u540D\u6309\u94AE",
    label: "\u6309\u94AE\u6807\u9898",
    labelPlaceholder: "\u663E\u793A\u5728\u6309\u94AE\u4E0A\u7684\u6807\u9898",
    icon: "\u56FE\u6807",
    iconPlaceholder: "\u56FE\u6807\u540D\u6216\u56FE\u7247 URL\uFF08https://\u2026 / vault \u8DEF\u5F84\uFF09",
    iconColor: "\u56FE\u6807\u989C\u8272",
    iconColorClear: "\u6E05\u9664\u56FE\u6807\u989C\u8272\uFF08\u8DDF\u968F\u4E3B\u9898\uFF09",
    iconBg: "\u56FE\u6807\u5E95\u8272",
    iconBgClear: "\u6E05\u9664\u5E95\u8272\uFF08\u8DDF\u968F\u4E3B\u9898\uFF09",
    run: "\u6309\u94AE\u7C7B\u578B",
    run_link: "\u6253\u5F00\u94FE\u63A5",
    run_command: "\u6267\u884C\u547D\u4EE4",
    target: "\u76EE\u6807\u5BF9\u8C61",
    targetLink: "URL \u6216\u7B14\u8BB0\u8DEF\u5F84",
    targetLinkPick: "\u9009\u62E9\u7B14\u8BB0",
    targetCommand: "\u547D\u4EE4 ID",
    targetCommandPick: "\u9009\u62E9\u547D\u4EE4",
    pickFile: "\u9009\u62E9\u6587\u4EF6",
    deleteButton: "\u5220\u9664\u6309\u94AE",
    errAction: "\u6309\u94AE\u6267\u884C\u5931\u8D25",
    errNoTarget: "\u8FD9\u4E2A\u6309\u94AE\u8FD8\u6CA1\u6709\u8BBE\u7F6E\u76EE\u6807",
    errNoteNotFound: "\u672A\u627E\u5230\u7B14\u8BB0\uFF1A{target}",
    errCommandNotFound: "\u672A\u627E\u5230\u547D\u4EE4\uFF1A{id}",
    errOpenFailed: "\u65E0\u6CD5\u6253\u5F00\uFF1A{path}\uFF08{detail}\uFF09"
  },
  en: {
    buttons: "Buttons",
    addButton: "+ New choice",
    addFolder: "New folder",
    emptyButton: "No buttons. Double-click the block to add one.",
    untitledFolder: "Untitled folder",
    folderName: "Folder name",
    folderNamePlaceholder: "Shown above the group",
    copySuffix: "copy",
    copy: "Copy",
    settings: "Settings",
    buttonSettings: "Button settings",
    folderSettings: "Folder settings",
    unnamed: "Untitled button",
    label: "Button title",
    labelPlaceholder: "Text on the button",
    icon: "Icon",
    iconPlaceholder: "Icon name or image URL (https://\u2026 / vault path)",
    iconColor: "Icon color",
    iconColorClear: "Clear icon color (use theme)",
    iconBg: "Icon background",
    iconBgClear: "Clear background (use theme)",
    run: "Button type",
    run_link: "Open a link",
    run_command: "Run a command",
    target: "Target",
    targetLink: "URL or note path",
    targetLinkPick: "Pick a note",
    targetCommand: "Command ID",
    targetCommandPick: "Pick a command",
    pickFile: "Pick a file",
    deleteButton: "Delete button",
    errAction: "The button failed",
    errNoTarget: "This button has no target",
    errNoteNotFound: "Note not found: {target}",
    errCommandNotFound: "Command not found: {id}",
    errOpenFailed: "Could not open: {path} ({detail})"
  }
};

// src/services/ActionRunner.ts
var import_obsidian = require("obsidian");
function electronShell() {
  var _a;
  const windowRequire = window.require;
  const load = (id) => {
    if (typeof windowRequire === "function") {
      try {
        return windowRequire(id);
      } catch (e) {
      }
    }
    return require(id);
  };
  try {
    const shell = (_a = load("electron")) == null ? void 0 : _a.shell;
    if (shell && typeof shell.openPath === "function") {
      return shell;
    }
  } catch (e) {
  }
  return null;
}
var ActionRunner = class {
  constructor(app, sourcePath, lang) {
    this.app = app;
    this.sourcePath = sourcePath;
    this.lang = lang;
  }
  t(key, vars) {
    let text = lookup(actionI18n, this.lang, key);
    for (const [name, value] of Object.entries(vars != null ? vars : {})) {
      text = text.split(`{${name}}`).join(value);
    }
    return text;
  }
  async run(action) {
    try {
      if (action.run === "command") {
        this.runCommand(action);
        return;
      }
      await this.openLink(action);
    } catch (err) {
      new import_obsidian.Notice(err instanceof Error ? err.message : this.t("errAction"));
    }
  }
  runCommand(action) {
    var _a, _b;
    const id = action.target.trim();
    if (!id)
      throw new Error(this.t("errNoTarget"));
    const ok = (_b = (_a = this.app.commands) == null ? void 0 : _a.executeCommandById) == null ? void 0 : _b.call(_a, id);
    if (!ok)
      throw new Error(this.t("errCommandNotFound", { id }));
  }
  async openLink(action) {
    const target = action.target.trim();
    if (!target)
      throw new Error(this.t("errNoTarget"));
    if (inferActionLinkKind(target) === "url") {
      const localPath = fileUrlToPath(target);
      if (localPath && await this.openLocalFile(localPath))
        return;
      window.open(target, "_blank");
      return;
    }
    const file = this.app.metadataCache.getFirstLinkpathDest(
      target.split("#")[0].trim(),
      this.sourcePath
    );
    if (!file)
      throw new Error(this.t("errNoteNotFound", { target }));
    await this.app.workspace.openLinkText(target, this.sourcePath, true);
  }
  /** 系统默认程序打开本地文件；返回 false = 本机拿不到 electron，交回调用方兜底。 */
  async openLocalFile(path) {
    const shell = electronShell();
    if (!shell)
      return false;
    const error = await shell.openPath(path);
    if (error)
      throw new Error(this.t("errOpenFailed", { path, detail: error }));
    return true;
  }
};

// src/services/actionIcon.ts
var import_obsidian2 = require("obsidian");
function applyActionIcon(el, app, icon, color) {
  el.empty();
  el.style.removeProperty("color");
  const value = (icon || "").trim();
  if (isIconImageRef(value)) {
    const wiki = /^\[\[([^\]]+)\]\]$/.exec(value);
    let src = wiki ? wiki[1].trim() : value;
    if (!/^(https?:|data:|app:|file:)/i.test(src)) {
      if (src.startsWith("/"))
        src = src.substring(1);
      src = app.vault.adapter.getResourcePath(src);
    }
    const img = el.createEl("img");
    img.alt = "";
    img.draggable = false;
    img.src = src;
    return;
  }
  (0, import_obsidian2.setIcon)(el, value || "circle-dot");
  if (color)
    el.style.color = color;
}

// src/services/ComponentHost.ts
var import_obsidian3 = require("obsidian");
var obsidianNamespace = __toESM(require("obsidian"));
var NATIVE_VIEW_EXTS = /* @__PURE__ */ new Set([
  "md",
  "markdown",
  "base",
  "canvas",
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "svg",
  "bmp",
  "avif",
  "ico",
  "mp3",
  "wav",
  "ogg",
  "m4a",
  "flac",
  "mp4",
  "webm",
  "ogv",
  "mov",
  "m4v"
]);
function obsidianModule() {
  try {
    return require("obsidian");
  } catch (e) {
    return obsidianNamespace;
  }
}
function nodeRequire(id) {
  const windowRequire = window.require;
  if (typeof windowRequire === "function")
    return windowRequire(id);
  return require(id);
}
var approvedComponents = /* @__PURE__ */ new Map();
function previewLines(text) {
  const lines = text.split(/\r?\n/).slice(0, 10).map((line) => line.length > 300 ? line.slice(0, 300) + "\u2026" : line);
  return lines.join("\n");
}
function contentSignature(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) + hash + text.charCodeAt(i) | 0;
  }
  return `${(hash >>> 0).toString(36)}-${text.length}`;
}
var ComponentRunConfirmModal = class extends import_obsidian3.Modal {
  constructor(app, opts) {
    super(app);
    this.opts = opts;
    this.settled = false;
  }
  onOpen() {
    const zh = this.opts.lang === "zh";
    this.titleEl.setText(zh ? "\u8FD0\u884C\u8FD9\u4E2A\u7EC4\u4EF6\uFF1F" : "Run this component?");
    const intro = this.contentEl.createDiv({ cls: "workbench-component-confirm-intro" });
    intro.setText(zh ? "\u7EC4\u4EF6\u662F vault \u91CC\u7684\u811A\u672C\uFF0C\u4F1A\u5728\u63D2\u4EF6\u91CC\u6267\u884C\uFF0C\u62E5\u6709\u4E0E\u672C\u63D2\u4EF6\u76F8\u540C\u7684\u6743\u9650\u3002\u53EA\u8FD0\u884C\u4F60\u4FE1\u4EFB\u7684\u6587\u4EF6\u3002" : "A component is a script in your vault that runs inside the plugin with the same privileges. Only run files you trust.");
    const pathEl = this.contentEl.createDiv({ cls: "workbench-component-confirm-path" });
    pathEl.setText(this.opts.filePath);
    const pre = this.contentEl.createEl("pre", { cls: "workbench-component-confirm-code" });
    pre.setText(this.opts.preview || (zh ? "\uFF08\u7A7A\u6587\u4EF6\uFF09" : "(empty file)"));
    const actions = this.contentEl.createDiv({ cls: "workbench-component-confirm-actions" });
    const allow = actions.createEl("button", { cls: "mod-cta", text: zh ? "\u5141\u8BB8" : "Allow" });
    allow.addEventListener("click", () => this.finish(true));
    const cancel = actions.createEl("button", { text: zh ? "\u53D6\u6D88" : "Cancel" });
    cancel.addEventListener("click", () => this.finish(false));
  }
  onClose() {
    this.contentEl.empty();
    if (!this.settled) {
      this.settled = true;
      this.opts.decide(false);
    }
  }
  finish(allowed) {
    if (this.settled)
      return;
    this.settled = true;
    this.opts.decide(allowed);
    this.close();
  }
};
var ComponentHost = class {
  constructor(app, plugin, callbacks) {
    this.app = app;
    this.plugin = plugin;
    this.callbacks = callbacks;
    /** path → 编译结果；文本变了才重编译（外部改文件后 refresh 就能生效）。 */
    this.compiled = /* @__PURE__ */ new Map();
    this.mounts = /* @__PURE__ */ new Map();
    /** 进行中的确认（路径 + 签名 → 共用的决定） */
    this.pendingConfirms = /* @__PURE__ */ new Map();
    /** 本会话里明确拒绝过的「路径 + 签名」：不再逐卡追问，点「重新授权」或重载插件可重来 */
    this.deniedSignatures = /* @__PURE__ */ new Set();
    /** 落盘授权表类型不合法只提示一次（每次 mount 都 warn 会刷满控制台）。 */
    this.warnedInvalidApprovals = false;
  }
  get lang() {
    var _a;
    return ((_a = this.plugin.settings) == null ? void 0 : _a.language) === "en" ? "en" : "zh";
  }
  /**
   * 把 `filePath` 指向的组件挂到 `el` 上。
   * @param isLive 渲染令牌检查：false 表示这张卡已经被重建/销毁，本流程必须立刻停手。
   */
  async mount(blockId, filePath, el, isLive) {
    this.unmount(blockId);
    const record = {
      blockId,
      filePath,
      cleanups: [],
      unmountHooks: [],
      resizeCallbacks: [],
      styleEls: [],
      observer: null,
      lastWidth: -1,
      lastHeight: -1,
      unmounted: false
    };
    const live = () => !record.unmounted && isLive();
    if (!live())
      return;
    this.mounts.set(blockId, record);
    let source;
    try {
      source = await this.readSource(filePath);
    } catch (e) {
      source = { ok: false, reason: "unreadable", detail: this.describeError(e) };
    }
    if (!live())
      return;
    if (!source.ok) {
      this.renderReadFailure(el, filePath, source);
      return;
    }
    const text = source.text;
    let fn;
    try {
      fn = this.compile(filePath, text);
    } catch (err) {
      if (!live())
        return;
      this.renderError(el, filePath, err, this.lang === "zh" ? "\u7EC4\u4EF6\u4E0D\u80FD\u5305\u542B import / export\uFF0C\u8BF7\u5148\u6253\u5305\u6210\u5355\u6587\u4EF6\u811A\u672C" : "Components cannot use import / export; bundle into a single script first");
      return;
    }
    if (!live())
      return;
    const confirmKey = `${filePath}::${contentSignature(text)}`;
    if (this.deniedSignatures.has(confirmKey)) {
      this.renderDenied(blockId, filePath, el, isLive, confirmKey);
      return;
    }
    if (this.needsConfirmation(filePath, text)) {
      this.renderMessage(el, this.lang === "zh" ? "\u7B49\u5F85\u786E\u8BA4\u8FD0\u884C\u2026" : "Waiting for permission\u2026");
      const allowed = await this.confirmOnce(filePath, text, confirmKey);
      if (!live())
        return;
      if (!allowed) {
        this.deniedSignatures.add(confirmKey);
        this.renderDenied(blockId, filePath, el, isLive, confirmKey);
        return;
      }
    }
    if (!live())
      return;
    el.empty();
    const config = this.readConfig(blockId);
    const ctx = this.createContext(record, el, config);
    if (!live())
      return;
    try {
      const result = await fn.call(void 0, ctx);
      if (!live())
        return;
      if (typeof result === "function") {
        record.unmountHooks.push(result);
      }
    } catch (err) {
      if (!live())
        return;
      this.renderError(el, filePath, err);
    }
  }
  /**
   * 拆掉一张卡的组件实例：cleanup 倒序执行 → 返回值里的卸载钩子 → 断开
   * ResizeObserver → 移除注入的 <style>。单个钩子抛错不影响其余，重复调用安全。
   */
  unmount(blockId) {
    var _a;
    const record = this.mounts.get(blockId);
    if (!record)
      return;
    this.mounts.delete(blockId);
    record.unmounted = true;
    for (let i = record.cleanups.length - 1; i >= 0; i--) {
      try {
        record.cleanups[i]();
      } catch (e) {
        console.error("[Workbench] component cleanup failed:", e);
      }
    }
    record.cleanups.length = 0;
    for (let i = record.unmountHooks.length - 1; i >= 0; i--) {
      try {
        const result = record.unmountHooks[i]();
        if (result && typeof result.then === "function") {
          void result.catch((e) => {
            console.error("[Workbench] component unmount hook rejected:", e);
          });
        }
      } catch (e) {
        console.error("[Workbench] component unmount hook failed:", e);
      }
    }
    record.unmountHooks.length = 0;
    try {
      (_a = record.observer) == null ? void 0 : _a.disconnect();
    } catch (e) {
      console.error("[Workbench] component ResizeObserver disconnect failed:", e);
    }
    record.observer = null;
    record.resizeCallbacks.length = 0;
    for (const styleEl of record.styleEls) {
      try {
        styleEl.remove();
      } catch (e) {
      }
    }
    record.styleEls.length = 0;
  }
  unmountAll() {
    for (const blockId of [...this.mounts.keys()]) {
      this.unmount(blockId);
    }
  }
  readConfig(blockId) {
    try {
      const config = this.callbacks.getConfig(blockId);
      return config && typeof config === "object" ? config : {};
    } catch (e) {
      console.error("[Workbench] component getConfig failed:", e);
      return {};
    }
  }
  /**
   * 读组件源码：先按路径直接读适配器（.js 不必在 vault 索引里），
   * 失败再看是真没有这个文件，还是文件在但读不了；都不是才回退 TFile + vault.read。
   */
  async readSource(filePath) {
    const adapter = this.app.vault.adapter;
    try {
      return { ok: true, text: await adapter.read(filePath) };
    } catch (adapterError) {
      let exists = false;
      try {
        exists = await adapter.exists(filePath);
      } catch (e) {
        exists = false;
      }
      if (exists) {
        return { ok: false, reason: "unreadable", detail: this.describeError(adapterError) };
      }
    }
    const file = this.app.vault.getAbstractFileByPath(filePath);
    if (file instanceof import_obsidian3.TFile) {
      try {
        return { ok: true, text: await this.app.vault.read(file) };
      } catch (readError) {
        return { ok: false, reason: "unreadable", detail: this.describeError(readError) };
      }
    }
    return { ok: false, reason: "missing" };
  }
  /**
   * 编译成 async 函数。正常路径用真正的 AsyncFunction 构造器，body 里可以直接
   * `await` / `return`；构建目标被降级成普通函数时退回字符串包一层 async 函数
   * （语法仍由引擎解析），两条路都只接受单文件脚本。
   */
  compile(filePath, text) {
    const cached = this.compiled.get(filePath);
    if (cached && cached.text === text)
      return cached.fn;
    const AsyncFunctionCtor = Object.getPrototypeOf(async function() {
    }).constructor;
    let fn;
    if (AsyncFunctionCtor !== Function) {
      fn = new AsyncFunctionCtor("wbc", '"use strict";\n' + text);
    } else {
      const factory = new Function(
        '"use strict";\nreturn (async function (wbc) {\n' + text + "\n});"
      );
      fn = factory();
    }
    this.compiled.set(filePath, { text, fn });
    return fn;
  }
  /**
   * 落盘的授权表（`settings.approvedComponents`）：必须是「纯对象 + 字符串值」。
   * 用户手改成数组 / 字符串时当作「没有任何授权」——但**不覆盖原值**：
   * 以前这里直接 `= {}` 会把旧授权静默清零，而数组上的属性写入会被 JSON 丢掉。
   * 返回 null = 原值形状不合法；调用方据此走「未授权 → 弹窗」。
   */
  readApprovalStore() {
    const raw = this.plugin.settings.approvedComponents;
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      if (raw !== void 0 && raw !== null && !this.warnedInvalidApprovals) {
        this.warnedInvalidApprovals = true;
        console.warn("[Workbench] settings.approvedComponents \u4E0D\u662F\u300C\u8DEF\u5F84 \u2192 \u7B7E\u540D\u300D\u5BF9\u8C61\uFF0C\u5DF2\u6309\u672A\u6388\u6743\u5904\u7406\uFF08\u539F\u503C\u4FDD\u6301\u4E0D\u52A8\uFF09");
      }
      return null;
    }
    return raw;
  }
  /** 某个组件路径落盘的授权签名（形状不合法 / 值不是字符串 → null）。 */
  readApprovedSignature(filePath) {
    const store = this.readApprovalStore();
    if (!store)
      return null;
    const value = store[filePath];
    return typeof value === "string" ? value : null;
  }
  needsConfirmation(filePath, text) {
    if (this.plugin.settings.componentsConfirmRun === false)
      return false;
    const signature = contentSignature(text);
    if (approvedComponents.get(filePath) === signature)
      return false;
    const approved = this.readApprovedSignature(filePath);
    return !approved || approved !== signature;
  }
  /**
   * 记下这次授权：会话级 + 落盘（按内容签名），插件重载后不再重复弹窗。
   * 只改自己这一条，其它路径的授权原样保留。
   */
  rememberApproval(filePath, text) {
    approvedComponents.set(filePath, contentSignature(text));
    const store = this.readApprovalStore();
    if (!store) {
      return;
    }
    store[filePath] = contentSignature(text);
    void this.plugin.saveSettings().catch(() => void 0);
  }
  /**
   * 同一路径 + 同一签名的确认只弹一次：同帧挂载的多张卡共用同一个对话与决定。
   * 允许后立刻记授权（其余等待者随后各自 mount 时已不需要再问）。
   */
  confirmOnce(filePath, text, key) {
    const pending = this.pendingConfirms.get(key);
    if (pending)
      return pending.promise;
    const promise = this.confirmRun(filePath, text).then((allowed) => {
      if (allowed)
        this.rememberApproval(filePath, text);
      return allowed;
    }).finally(() => {
      this.pendingConfirms.delete(key);
    });
    this.pendingConfirms.set(key, { promise });
    return promise;
  }
  confirmRun(filePath, text) {
    return new Promise((resolve) => {
      new ComponentRunConfirmModal(this.app, {
        filePath,
        preview: previewLines(text),
        lang: this.lang,
        decide: resolve
      }).open();
    });
  }
  createContext(record, el, config) {
    const blockId = record.blockId;
    const lang = this.lang;
    return {
      el,
      // 组件拿到的两个容器是同一个节点：卡片内容区就是它的舞台
      container: el,
      blockId,
      lang,
      app: this.app,
      vault: this.app.vault,
      obsidian: obsidianModule(),
      moment: import_obsidian3.moment,
      require: (id) => nodeRequire(id),
      filePath: record.filePath,
      config,
      saveConfig: (patch) => {
        if (record.unmounted)
          return;
        if (!patch || typeof patch !== "object")
          return;
        try {
          this.callbacks.saveConfig(blockId, patch);
        } catch (e) {
          console.error("[Workbench] component saveConfig failed:", e);
        }
      },
      getState: () => this.callbacks.getState(blockId),
      setState: (value) => {
        if (record.unmounted)
          return;
        this.callbacks.setState(blockId, value);
      },
      onCleanup: (fn) => {
        if (record.unmounted || typeof fn !== "function")
          return;
        record.cleanups.push(fn);
      },
      onResize: (fn) => {
        if (typeof fn !== "function")
          return;
        this.registerResize(record, el, fn);
      },
      addStyle: (css) => {
        if (record.unmounted || typeof css !== "string" || !css.trim())
          return;
        const styleEl = el.createEl("style");
        styleEl.textContent = css;
        record.styleEls.push(styleEl);
      },
      notice: (msg) => {
        try {
          new import_obsidian3.Notice(String(msg));
        } catch (e) {
          console.error("[Workbench] component notice failed:", e);
        }
      },
      openFile: (path, newLeaf) => {
        if (record.unmounted)
          return;
        this.openFile(path, newLeaf !== false);
      },
      refresh: () => {
        if (record.unmounted)
          return;
        try {
          this.callbacks.refresh(blockId);
        } catch (e) {
          console.error("[Workbench] component refresh failed:", e);
        }
      }
    };
  }
  /** 每个挂载一个 ResizeObserver；尺寸没变就不重复通知（首次 observe 会触发一次）。 */
  registerResize(record, el, fn) {
    if (record.unmounted)
      return;
    record.resizeCallbacks.push(fn);
    if (record.observer)
      return;
    record.observer = new ResizeObserver((entries) => {
      if (record.unmounted)
        return;
      const entry = entries[entries.length - 1];
      if (!entry)
        return;
      const width = Math.round(entry.contentRect.width);
      const height = Math.round(entry.contentRect.height);
      if (width === record.lastWidth && height === record.lastHeight)
        return;
      record.lastWidth = width;
      record.lastHeight = height;
      for (const cb of [...record.resizeCallbacks]) {
        try {
          cb({ width, height });
        } catch (e) {
          console.error("[Workbench] component onResize handler failed:", e);
        }
      }
    });
    record.observer.observe(el);
  }
  /** 组件里的 `wbc.openFile`：视图类型交给 Obsidian；未知扩展名（.js）交系统默认程序。 */
  openFile(rawPath, newLeaf) {
    void (async () => {
      const file = this.resolveFile(rawPath);
      if (!file) {
        new import_obsidian3.Notice(this.lang === "zh" ? `\u627E\u4E0D\u5230\u6587\u4EF6: ${rawPath}` : `File not found: ${rawPath}`);
        return;
      }
      const ext = (file.extension || "").toLowerCase();
      if (NATIVE_VIEW_EXTS.has(ext)) {
        try {
          const leaf = this.app.workspace.getLeaf(newLeaf ? "tab" : false);
          await leaf.openFile(file, { active: true });
          return;
        } catch (e) {
          console.error("[Workbench] component openFile failed:", e);
          return;
        }
      }
      const openWithDefaultApp = this.app.openWithDefaultApp;
      if (typeof openWithDefaultApp === "function") {
        try {
          await openWithDefaultApp.call(this.app, file.path);
          return;
        } catch (e) {
          console.error("[Workbench] openWithDefaultApp failed:", e);
        }
      }
      window.open(this.app.vault.adapter.getResourcePath(file.path));
    })();
  }
  resolveFile(rawPath) {
    if (typeof rawPath !== "string")
      return null;
    const clean = rawPath.trim().replace(/^\/+/, "");
    if (!clean)
      return null;
    const exact = this.app.vault.getAbstractFileByPath(clean);
    if (exact instanceof import_obsidian3.TFile)
      return exact;
    const dest = this.app.metadataCache.getFirstLinkpathDest(clean, "");
    return dest instanceof import_obsidian3.TFile ? dest : null;
  }
  /** 卡片级提示（找不到文件 / 等待确认）：与其它卡片的空状态同款。 */
  renderMessage(el, message) {
    el.empty();
    el.createDiv({ cls: "workbench-block-empty" }).setText(message);
  }
  /**
   * 读源码失败：文案按原因分开——「找不到」与「读不了」是两种修法。
   * 审批流程不在这里，读到文件才会进入确认。
   */
  renderReadFailure(el, filePath, failure) {
    if (failure.ok)
      return;
    const zh = this.lang === "zh";
    if (failure.reason === "missing") {
      this.renderMessage(el, `${zh ? "\u627E\u4E0D\u5230\u7EC4\u4EF6\u6587\u4EF6" : "Component file not found"}: ${filePath}`);
      return;
    }
    this.renderMessage(
      el,
      `${zh ? "\u7EC4\u4EF6\u6587\u4EF6\u8BFB\u53D6\u5931\u8D25" : "Failed to read component file"}: ${filePath} \u2014 ${failure.detail}`
    );
  }
  /** 用户拒绝运行：给一个「重新授权」按钮，点了重新走一遍确认（允许后重新挂载）。 */
  renderDenied(blockId, filePath, el, isLive, key) {
    el.empty();
    const zh = this.lang === "zh";
    const wrap = el.createDiv({ cls: "workbench-block-empty" });
    wrap.createDiv({ text: zh ? "\u5DF2\u62D2\u7EDD\u8FD0\u884C" : "Run denied" });
    const retry = wrap.createEl("button", { text: zh ? "\u91CD\u65B0\u6388\u6743" : "Allow again" });
    retry.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!isLive())
        return;
      if (key)
        this.deniedSignatures.delete(key);
      else {
        for (const entry of [...this.deniedSignatures]) {
          if (entry.startsWith(`${filePath}::`))
            this.deniedSignatures.delete(entry);
        }
      }
      void this.mount(blockId, filePath, el, isLive);
    });
  }
  /** 编译错误 / 运行时异常：路径 + Name: message + 堆栈前 6 行 + 打开文件。 */
  renderError(el, filePath, error, hint) {
    el.empty();
    const zh = this.lang === "zh";
    const box = el.createDiv({ cls: "workbench-component-error" });
    box.createDiv({ text: `${zh ? "\u8DEF\u5F84" : "Path"}: ${filePath}` });
    box.createDiv({ text: this.describeError(error) });
    if (hint)
      box.createDiv({ cls: "workbench-component-error-hint", text: hint });
    const stack = this.errorStack(error);
    if (stack) {
      box.createEl("pre", { text: stack });
    }
    const openBtn = box.createEl("button", { text: zh ? "\u6253\u5F00\u6587\u4EF6" : "Open file" });
    openBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.openFile(filePath, true);
    });
  }
  describeError(error) {
    if (error instanceof Error) {
      return `${error.name}: ${error.message}`;
    }
    if (typeof error === "string")
      return error;
    try {
      return String(error);
    } catch (e) {
      return "Unknown error";
    }
  }
  /** 堆栈前 6 行（去掉空行、截断超长行；AsyncFunction 的堆栈没有可用函数名，正文才是重点）。 */
  errorStack(error) {
    if (!(error instanceof Error) || !error.stack)
      return "";
    return error.stack.split("\n").map((line) => line.trim()).filter((line) => line.length > 0).slice(0, 6).map((line) => line.length > 300 ? line.slice(0, 300) + "\u2026" : line).join("\n");
  }
};

// src/services/BlockManager.ts
var EMBEDDABLE_EXTS = /* @__PURE__ */ new Set([
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "svg",
  "bmp",
  "avif",
  "ico",
  "mp3",
  "wav",
  "ogg",
  "m4a",
  "flac",
  "mp4",
  "webm",
  "ogv",
  "mov",
  "m4v"
]);
var NOTE_SOURCE_CACHE_LIMIT = 24;
var _BlockManager = class {
  constructor(app, configStore, plugin) {
    this.app = app;
    this.configStore = configStore;
    this.plugin = plugin;
    this.blockComponents = /* @__PURE__ */ new Map();
    this.cascadePanelComps = /* @__PURE__ */ new Map();
    this.cascadeResizeObservers = /* @__PURE__ */ new Map();
    this.urlIframes = /* @__PURE__ */ new Map();
    /**
     * 级联条目的外部链接面板：键 `${blockId}#${idx}`（条目下标）。
     * 与 urlIframes 同理——移动 iframe 不重新加载，切标签/重渲染不闪不重拉。
     */
    this.cascadeIframes = /* @__PURE__ */ new Map();
    /** R1: set by destroyAllRenderers(); late async work must not resurrect renderers. */
    this.destroyed = false;
    /** R3: per-block render token; a newer render (or destroy) invalidates older async continuations. */
    this.blockTokens = /* @__PURE__ */ new Map();
    /** R6/R7: base refresh state per rendered element and the element owned by each block. */
    this.baseRefreshStates = /* @__PURE__ */ new WeakMap();
    this.baseRefreshEls = /* @__PURE__ */ new Map();
    /**
     * 组件宿主的会话级状态袋（`wbc.getState` / `setState`）。故意放在 manager 上：
     * 重建一张卡片（refreshBlock）不会丢状态，换一份看板才重新开始。
     * 日历组件的浏览位置也存这里（组件用同一对 API），重挂（切页 / 布局保存）后能接着看。
     */
    this.componentStates = /* @__PURE__ */ new Map();
    /**
     * 笔记正文的渲染源缓存：键 `路径 \0 mtime \0 章节` → 已抽好章节的文本。
     * 设置弹窗 250ms 预览、切页重渲染都会反复读同一篇笔记：`cachedRead` 只省了磁盘 IO，
     * 章节提取仍是一次全量字符串扫描。mtime 进键 ⇒ 文件一改，键就不同，不会拿旧内容。
     */
    this.noteSourceCache = /* @__PURE__ */ new Map();
    /**
     * 由渲染层注入：组件的 `wbc.refresh()` 只重建这一张卡。
     * 用窄接口而不是直接持 WorkbenchRenderer，避免渲染层 ↔ 服务层的循环依赖。
     */
    this.renderer = null;
    /** 小写路径 → 真实路径的索引；大小写不敏感兜底用，避免每次解析都遍历全库。 */
    this.lowerPathIndex = null;
    this.lowerPathIndexAt = 0;
    this.componentHost = new ComponentHost(this.app, this.plugin, {
      // 组件的配置就是卡片上的 `comp-config`。返回新对象（组件改 ctx.config
      // 不会悄悄改到模型，要落盘只能走 saveConfig）。
      getConfig: (blockId) => this.readHostedConfig(blockId),
      // 只改活卡 + save：下一次 renderBlock 会从卡片重新解析，绝不整页重渲染
      saveConfig: (blockId, patch) => this.writeHostedConfig(blockId, patch),
      getState: (blockId) => this.componentStates.get(blockId),
      setState: (blockId, value) => {
        this.componentStates.set(blockId, value);
      },
      refresh: (blockId) => {
        var _a;
        return (_a = this.renderer) == null ? void 0 : _a.refreshBlock(blockId);
      }
    });
  }
  /**
   * 宿主 config 的来源：组件卡就是 `comp-config`（一个 JSON 对象）。
   * 键名由组件自己决定（例如日历组件的 `view` / `folders` / `timestampPattern`，
   * 见 components/calendar.js），插件不做任何解读。
   */
  readHostedConfig(blockId) {
    var _a;
    const block = this.findLiveBlock(blockId);
    if (!block)
      return {};
    if (block.type === "component") {
      return (_a = normalizeCompConfig(block.compConfig)) != null ? _a : {};
    }
    return {};
  }
  /**
   * `wbc.saveConfig` 的写回：组件卡沿用 `comp-config` 的合并规则。
   */
  writeHostedConfig(blockId, patch) {
    if (this.destroyed)
      return;
    const block = this.findLiveBlock(blockId);
    if (!block)
      return;
    if (block.type !== "component")
      return;
    const base = normalizeCompConfig(block.compConfig);
    const merged = { ...base != null ? base : {} };
    for (const key of Object.keys(patch)) {
      if (patch[key] === void 0)
        delete merged[key];
      else
        merged[key] = patch[key];
    }
    const next = normalizeCompConfig(merged);
    if (JSON.stringify(next) === JSON.stringify(base))
      return;
    block.compConfig = next;
    this.configStore.save();
  }
  /** 组件目录设置（默认 `workbench-components`）；空串按默认目录处理。 */
  get componentsFolder() {
    const folder = this.plugin.settings.componentsFolder;
    return (typeof folder === "string" ? folder.trim() : "") || "workbench-components";
  }
  get lang() {
    return pickLang(this.plugin.settings.language);
  }
  claimBlockToken(blockId) {
    var _a;
    const token = ((_a = this.blockTokens.get(blockId)) != null ? _a : 0) + 1;
    this.blockTokens.set(blockId, token);
    return token;
  }
  isRenderLive(blockId, token, blockEl) {
    if (this.destroyed)
      return false;
    if (this.blockTokens.get(blockId) !== token)
      return false;
    if (blockEl && !blockEl.isConnected)
      return false;
    return true;
  }
  /** 笔记正文缓存的键：路径 + mtime + 章节（空章节 = 整篇）。 */
  noteSourceCacheKey(file, heading) {
    var _a, _b;
    return `${file.path}\0${(_b = (_a = file.stat) == null ? void 0 : _a.mtime) != null ? _b : 0}\0${heading != null ? heading : ""}`;
  }
  /** 写入并把最旧的挤出去（Map 保持插入顺序，重新插入即刷新位置）。 */
  rememberNoteSource(key, text) {
    this.noteSourceCache.delete(key);
    this.noteSourceCache.set(key, text);
    while (this.noteSourceCache.size > NOTE_SOURCE_CACHE_LIMIT) {
      const oldest = this.noteSourceCache.keys().next().value;
      if (oldest === void 0)
        break;
      this.noteSourceCache.delete(oldest);
    }
  }
  /** 按 id 找当前模型里的活卡（外部 reload 会整份重建对象，不能缓存引用）。 */
  findLiveBlock(blockId) {
    for (const page of this.configStore.getAllPages().values()) {
      const block = page.getBlockById(blockId);
      if (block)
        return block;
    }
    return null;
  }
  /**
   * Base 表格视图的行渲染用 a6() 遍历所有祖先滚动容器，只渲染
   * "表格在 window 视口中的实际可见区域"内的行；且视图不监听
   * scroll/css-change——级联面板的内层滚动不会触发重算，视口外的
   * 表格永远空白。
   * 唯一外部触发途径：hK（QueryController）用 ResizeObserver 观察
   * .bases-view → onResize → updateVirtualDisplay。因此滚动时对
   * .bases-view 做 1px 高度微调强制触发；css-change 同时保留
   * （blocks/list 视图用）。
   * 注意：scroll 事件不冒泡，且滚动容器可能是 cascade-content 或
   * panel 之一——监听必须绑在共同祖先上并用捕获阶段拦截。
   *
   * R6 重设计：不再用 wall-clock suppression。每个元素一份状态，
   * 每次 mutation 前武装一个一次性 suppressCount（每个被改高的
   * view 最多产生一个 clamp scroll），超时兜底清零；被吞掉的
   * scroll 会补一次 trailing fire。rAF/timer 全部登记，destroy
   * 时统一取消；rAF 内先查 el.isConnected 再碰 DOM。
   */
  attachBaseRefreshHooks(el, blockId) {
    let state = this.baseRefreshStates.get(el);
    if (!state) {
      state = {
        raf: 0,
        restoreRaf: 0,
        timer: 0,
        safetyTimer: 0,
        trailingTimer: 0,
        suppressCount: 0,
        suppressedSinceMutation: 0,
        hops: 0,
        prevHeights: /* @__PURE__ */ new Map(),
        warmedUp: false,
        bound: false
      };
      this.baseRefreshStates.set(el, state);
    } else {
      this.resetBaseRefreshState(state);
    }
    if (blockId)
      this.baseRefreshEls.set(blockId, el);
    const s = state;
    if (!s.bound) {
      s.bound = true;
      el.dataset.baseRefreshBound = "true";
      el.addEventListener("scroll", () => this.onBaseRefreshScroll(el, s), { passive: true, capture: true });
    }
    if (!s.warmedUp) {
      if (s.timer)
        window.clearTimeout(s.timer);
      s.timer = window.setTimeout(() => {
        s.timer = 0;
        s.warmedUp = true;
        this.fireBaseRefresh(el, s, 0);
      }, 400);
    }
  }
  resetBaseRefreshState(state) {
    if (state.raf) {
      window.cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
    if (state.restoreRaf) {
      window.cancelAnimationFrame(state.restoreRaf);
      state.restoreRaf = 0;
    }
    if (state.timer) {
      window.clearTimeout(state.timer);
      state.timer = 0;
    }
    if (state.safetyTimer) {
      window.clearTimeout(state.safetyTimer);
      state.safetyTimer = 0;
    }
    if (state.trailingTimer) {
      window.clearTimeout(state.trailingTimer);
      state.trailingTimer = 0;
    }
    state.suppressCount = 0;
    state.suppressedSinceMutation = 0;
    state.warmedUp = false;
    this.restoreBaseHeights(state);
  }
  restoreBaseHeights(state) {
    for (const [view, height] of state.prevHeights) {
      if (view.isConnected)
        view.style.height = height;
    }
    state.prevHeights.clear();
  }
  cancelBaseRefreshForBlock(blockId) {
    const el = this.baseRefreshEls.get(blockId);
    this.baseRefreshEls.delete(blockId);
    if (!el)
      return;
    const state = this.baseRefreshStates.get(el);
    if (state)
      this.resetBaseRefreshState(state);
  }
  /**
   * N2: the single debounced trailing recovery for an element. Re-arming on every
   * swallowed event pushes the timer past the tail of the burst, so the recovery
   * reflects the final scroll position instead of firing mid-gesture.
   */
  armBaseRefreshTrailing(el, state) {
    if (state.trailingTimer)
      window.clearTimeout(state.trailingTimer);
    state.trailingTimer = window.setTimeout(() => {
      state.trailingTimer = 0;
      this.fireBaseRefresh(el, state, 1);
    }, 150);
  }
  onBaseRefreshScroll(el, state) {
    if (this.destroyed || !el.isConnected)
      return;
    if (state.suppressCount > 0 || state.restoreRaf !== 0) {
      if (state.suppressCount > 0)
        state.suppressCount--;
      state.suppressedSinceMutation++;
      if (state.hops < 1)
        this.armBaseRefreshTrailing(el, state);
      return;
    }
    this.fireBaseRefresh(el, state, 0);
  }
  fireBaseRefresh(el, state, hops) {
    if (this.destroyed)
      return;
    state.hops = hops;
    if (state.raf)
      window.cancelAnimationFrame(state.raf);
    state.raf = window.requestAnimationFrame(() => {
      state.raf = 0;
      if (this.destroyed || !el.isConnected)
        return;
      const views = Array.from(el.querySelectorAll(".bases-view"));
      if (views.length === 0)
        return;
      state.suppressCount += views.length;
      state.suppressedSinceMutation = 0;
      if (state.safetyTimer)
        window.clearTimeout(state.safetyTimer);
      state.safetyTimer = window.setTimeout(() => {
        state.safetyTimer = 0;
        state.suppressCount = 0;
        if (state.suppressedSinceMutation > 0 && state.hops < 1) {
          this.armBaseRefreshTrailing(el, state);
        }
      }, 1500);
      if (state.restoreRaf) {
        window.cancelAnimationFrame(state.restoreRaf);
        state.restoreRaf = 0;
      }
      this.restoreBaseHeights(state);
      for (const v of views) {
        state.prevHeights.set(v, v.style.height);
        v.style.height = v.offsetHeight + 1 + "px";
      }
      state.restoreRaf = window.requestAnimationFrame(() => {
        state.restoreRaf = 0;
        this.restoreBaseHeights(state);
      });
      this.app.workspace.trigger("css-change");
    });
  }
  escapeHtml(value) {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  async renderBlock(block, blockEl, editing = false) {
    if (this.destroyed || !blockEl.isConnected)
      return;
    const token = this.claimBlockToken(block.id);
    if (block.type === "url") {
      await this.renderUrlBlock(block, blockEl, token);
      return;
    }
    if (block.type === "cascade") {
      await this.renderCascadeBlock(block, blockEl, token);
      return;
    }
    if (block.type === "action") {
      this.renderActionBlock(block, blockEl, token, editing);
      return;
    }
    if (block.type === "component") {
      await this.renderComponentBlock(block, blockEl, token, editing);
      return;
    }
    if ((block.url || "").trim()) {
      await this.renderUrlBlock(block, blockEl, token);
      return;
    }
    await this.renderNoteBlock(block, blockEl, token);
  }
  setBlockComponent(blockId, comp) {
    const prev = this.blockComponents.get(blockId);
    if (prev && prev !== comp)
      prev.unload();
    this.blockComponents.set(blockId, comp);
  }
  setCascadePanelComps(blockId, comps) {
    const prev = this.cascadePanelComps.get(blockId);
    if (prev && prev !== comps) {
      for (const comp of prev)
        comp.unload();
    }
    this.cascadePanelComps.set(blockId, comps);
  }
  async renderUrlBlock(block, blockEl, token) {
    const contentEl = blockEl.querySelector(".workbench-block-content");
    if (!contentEl)
      return;
    if (!this.isRenderLive(block.id, token, blockEl))
      return;
    contentEl.empty();
    if (!block.url) {
      this.urlIframes.delete(block.id);
      contentEl.innerHTML = `<div class="workbench-block-empty">${this.lang === "zh" ? "\u672A\u914D\u7F6E URL" : "No URL configured"}</div>`;
      return;
    }
    const cached = this.urlIframes.get(block.id);
    if (cached && cached.url === block.url) {
      contentEl.appendChild(cached.el);
      return;
    }
    const iframe = contentEl.createEl("iframe");
    iframe.style.cssText = "width:100%;height:100%;border:none;border-radius:4px;";
    iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox");
    iframe.src = block.url;
    iframe.addEventListener("error", () => {
      iframe.remove();
      const escaped = this.escapeHtml(block.url);
      contentEl.innerHTML = `<div class="workbench-block-empty">${this.lang === "zh" ? "\u52A0\u8F7D\u5931\u8D25" : "Failed to load"}: <a href="${escaped}" target="_blank" rel="noopener noreferrer">${escaped}</a></div>`;
    });
    this.urlIframes.set(block.id, { el: iframe, url: block.url });
  }
  /**
   * 级联条目的外部链接面板：与 url 卡同一套 iframe 属性（sandbox / 全尺寸 / 失败提示）。
   * 缓存键 `${blockId}#${idx}`：URL 不变就复用同一个 iframe，切标签回来不重新加载。
   */
  renderCascadePanelUrl(panel, blockId, idx, url) {
    const key = `${blockId}#${idx}`;
    const cached = this.cascadeIframes.get(key);
    if (cached && cached.url === url) {
      panel.appendChild(cached.el);
      return;
    }
    const iframe = panel.createEl("iframe");
    iframe.style.cssText = "width:100%;height:100%;border:none;border-radius:4px;";
    iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox");
    iframe.src = url;
    iframe.addEventListener("error", () => {
      if (!panel.isConnected)
        return;
      iframe.remove();
      this.cascadeIframes.delete(key);
      const escaped = this.escapeHtml(url);
      panel.innerHTML = `<div class="workbench-block-empty">${this.lang === "zh" ? "\u52A0\u8F7D\u5931\u8D25" : "Failed to load"}: <a href="${escaped}" target="_blank" rel="noopener noreferrer">${escaped}</a></div>`;
    });
    this.cascadeIframes.set(key, { el: iframe, url });
  }
  /** 外部链接的短名：域名（去掉 `www.`），取不到就原样返回。 */
  urlDisplayName(url) {
    const raw = (url || "").trim();
    if (!raw)
      return "";
    try {
      const host = new URL(raw).hostname.replace(/^www\./i, "");
      return host || raw;
    } catch (e) {
      return raw;
    }
  }
  /** Drop cached iframes whose blocks no longer exist in the workbench. */
  pruneUrlIframes(keepIds) {
    for (const [blockId] of [...this.urlIframes]) {
      if (!keepIds.has(blockId))
        this.urlIframes.delete(blockId);
    }
  }
  destroyBlockRenderers(blockId) {
    var _a;
    this.claimBlockToken(blockId);
    this.cancelBaseRefreshForBlock(blockId);
    const comp = this.blockComponents.get(blockId);
    if (comp) {
      comp.unload();
      this.blockComponents.delete(blockId);
    }
    const panelComps = this.cascadePanelComps.get(blockId);
    if (panelComps) {
      for (const pc of panelComps)
        pc.unload();
      this.cascadePanelComps.delete(blockId);
    }
    for (const key of [...this.cascadeIframes.keys()]) {
      if (key.startsWith(`${blockId}#`))
        this.cascadeIframes.delete(key);
    }
    (_a = this.cascadeResizeObservers.get(blockId)) == null ? void 0 : _a.disconnect();
    this.cascadeResizeObservers.delete(blockId);
    this.componentHost.unmount(blockId);
  }
  destroyAllRenderers() {
    this.destroyed = true;
    this.componentHost.unmountAll();
    for (const el of this.baseRefreshEls.values()) {
      const state = this.baseRefreshStates.get(el);
      if (state)
        this.resetBaseRefreshState(state);
    }
    this.baseRefreshEls.clear();
    for (const comp of this.blockComponents.values()) {
      comp.unload();
    }
    this.blockComponents.clear();
    for (const comps of this.cascadePanelComps.values()) {
      for (const c of comps)
        c.unload();
    }
    this.cascadePanelComps.clear();
    for (const observer of this.cascadeResizeObservers.values()) {
      observer.disconnect();
    }
    this.cascadeResizeObservers.clear();
    this.urlIframes.clear();
    this.cascadeIframes.clear();
    this.blockTokens.clear();
  }
  findActivePreviewForFile(filePath) {
    var _a, _b, _c;
    const leaves = this.app.workspace.getLeavesOfType("markdown");
    for (const leaf of leaves) {
      const view = leaf.view;
      if (((_a = view.getMode) == null ? void 0 : _a.call(view)) === "preview" && ((_b = view.file) == null ? void 0 : _b.path) === filePath) {
        return (_c = view.previewMode) == null ? void 0 : _c.containerEl;
      }
    }
    return null;
  }
  clonePreviewContent(sourceEl, targetEl, sourcePath) {
    const contentEl = sourceEl.querySelector(".markdown-preview-view") || sourceEl;
    const clone = contentEl.cloneNode(true);
    clone.querySelectorAll("*").forEach((el) => {
      el.classList.remove("markdown-preview-view", "markdown-reading-view");
    });
    clone.querySelectorAll("[id]").forEach((el) => {
      el.id = `${el.id}-block-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    });
    clone.querySelectorAll("script").forEach((el) => el.remove());
    targetEl.empty();
    targetEl.appendChild(clone);
    this.attachInternalLinkHandlers(clone, sourcePath);
  }
  attachInternalLinkHandlers(container, sourcePath) {
    container.querySelectorAll('a.internal-link, a[href^="obsidian://"]').forEach((link) => {
      const anchor = link;
      if (anchor.dataset.workbenchLinkBound === "true")
        return;
      anchor.dataset.workbenchLinkBound = "true";
      anchor.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const target = anchor.getAttribute("data-href") || anchor.getAttribute("href") || "";
        if (target) {
          this.app.workspace.openLinkText(target, sourcePath);
        }
      });
    });
  }
  /**
   * 纯路径 → TFile 解析，顺序与设置弹窗（`resolveNoteFile`）保持一致：
   * 含 `/` 先精确命中（完整 vault 路径命中就是唯一正确答案）→ 链接式解析
   * （`getFirstLinkpathDest(ref, 看板路径)`：vault 根 / 相对当前文件 / 后缀匹配都算）
   * → 去掉首段目录兜底 → 只差大小写时也能命中。
   * 裸文件名沿用老顺序（链接式解析优先，再精确）：它本来就是 Obsidian 的链接语义。
   * 只做解析，不解析 `#heading`，也不构造卡片层面的返回值。
   * 公开给渲染层复用：卡片的「打开源笔记」按钮与卡片内容必须解析到同一个文件。
   */
  resolvePathToFile(rawPath) {
    let resolvedPath = rawPath;
    if (resolvedPath.startsWith("/"))
      resolvedPath = resolvedPath.substring(1);
    if (!resolvedPath)
      return null;
    const hasSlash = resolvedPath.includes("/");
    let file = null;
    if (hasSlash) {
      const exact = this.app.vault.getAbstractFileByPath(resolvedPath);
      if (exact instanceof import_obsidian4.TFile)
        file = exact;
    }
    if (!file) {
      file = this.app.metadataCache.getFirstLinkpathDest(resolvedPath, this.configStore.filePath);
    }
    if (!file && !hasSlash) {
      const exact = this.app.vault.getAbstractFileByPath(resolvedPath);
      if (exact instanceof import_obsidian4.TFile)
        file = exact;
    }
    if (!file) {
      const splitParts = resolvedPath.split("/");
      if (splitParts.length > 1) {
        const candidate = splitParts.slice(1).join("/");
        const fallback = this.app.vault.getAbstractFileByPath(candidate);
        if (fallback instanceof import_obsidian4.TFile)
          file = fallback;
      }
    }
    if (!file)
      file = this.resolvePathIgnoringCase(resolvedPath);
    return file;
  }
  lowerPathIndexMap() {
    const now = Date.now();
    if (this.lowerPathIndex && now - this.lowerPathIndexAt < _BlockManager.LOWER_INDEX_TTL_MS) {
      return this.lowerPathIndex;
    }
    const index = /* @__PURE__ */ new Map();
    for (const file of this.app.vault.getFiles()) {
      const key = file.path.toLowerCase();
      if (!index.has(key))
        index.set(key, file.path);
    }
    this.lowerPathIndex = index;
    this.lowerPathIndexAt = now;
    return index;
  }
  resolvePathIgnoringCase(path) {
    const wanted = path.toLowerCase();
    for (let attempt = 0; attempt < 2; attempt++) {
      const target = this.lowerPathIndexMap().get(wanted);
      if (!target)
        return null;
      const file = this.app.vault.getAbstractFileByPath(target);
      if (file instanceof import_obsidian4.TFile)
        return file;
      this.lowerPathIndex = null;
    }
    return null;
  }
  /**
   * `path.md#Heading` → { path, heading }；标题部分为空时视为无标题。
   * 动态文件（`{{date:FMT}}` / `{{time:FMT}}`）在这里按「当前日期」展开，
   * 因此所有调用方（笔记卡、级联条目、孤儿校验）都自动拿到今天的路径。
   */
  splitNoteRef(ref) {
    const { path, heading } = resolveNoteRef(ref, (fmt) => (0, import_obsidian4.moment)().format(fmt));
    return { path, heading: heading || void 0 };
  }
  resolveBlockFile(block) {
    if (!block.notes || block.notes.length === 0)
      return { file: null, rawPath: "", heading: void 0 };
    const { path: rawPath, heading } = this.splitNoteRef(block.notes[0]);
    if (!rawPath) {
      return { file: null, rawPath, heading };
    }
    return { file: this.resolvePathToFile(rawPath), rawPath, heading };
  }
  /**
   * 卡片当前引用的文件是否还能解析到。
   * 渲染层用它判断模型里的 orphaned 标记是否已经过期：标记只在删除时打一次、
   * 不落盘也不会自愈，不校验就会让一张卡永远停在「文件已删除或移动」的错误态。
   */
  blockReferencesResolve(block) {
    var _a, _b;
    if (block.type === "cascade") {
      return ((_a = block.cascadeNotes) != null ? _a : []).some((item) => {
        const ref = (typeof item.path === "string" ? item.path : "").trim();
        if (!ref)
          return false;
        if (sourceOfRef(ref) === "url")
          return true;
        const { path } = this.splitNoteRef(ref);
        return !!path && !!this.resolvePathToFile(path);
      });
    }
    if (block.type === "note") {
      if ((block.url || "").trim())
        return true;
      const { path } = this.splitNoteRef(((_b = block.notes) == null ? void 0 : _b[0]) || "");
      return !!path && !!this.resolvePathToFile(path);
    }
    return false;
  }
  async openInNewTab(filePath) {
    const file = this.app.vault.getAbstractFileByPath(filePath);
    if (!(file instanceof import_obsidian4.TFile))
      return;
    const leaf = this.app.workspace.getLeaf(true);
    await leaf.openFile(file, { active: true });
  }
  /** 文件扩展名（小写；无扩展名返回 ''）。 */
  fileExtension(file) {
    return (file.extension || "").toLowerCase();
  }
  isMarkdownFile(file) {
    const ext = this.fileExtension(file);
    return ext === "md" || ext === "markdown";
  }
  isHtmlFile(file) {
    const ext = this.fileExtension(file);
    return ext === "html" || ext === "htm";
  }
  /**
   * 「打开文件」的统一入口：Obsidian 有内建视图的（md / base / canvas / pdf / 图片 / 音视频）
   * 直接在新标签页打开，其余（html、未知扩展名）交给系统默认程序。
   * base 走 `openInNewTab` → `leaf.openFile()`，视图类型由 Obsidian 解析。
   */
  async openFileExternally(file) {
    const ext = this.fileExtension(file);
    if (this.isMarkdownFile(file) || ext === "base" || ext === "canvas" || EMBEDDABLE_EXTS.has(ext)) {
      await this.openInNewTab(file.path);
      return;
    }
    const openWithDefaultApp = this.app.openWithDefaultApp;
    if (typeof openWithDefaultApp === "function") {
      try {
        await openWithDefaultApp.call(this.app, file.path);
        return;
      } catch (e) {
        console.error(`[Workbench] openWithDefaultApp failed:`, e);
      }
    }
    window.open(this.app.vault.adapter.getResourcePath(file.path));
  }
  /** 没有内嵌渲染方式的文件：显示可点击的路径，点击用系统默认程序打开。 */
  renderUnsupportedFile(host, file) {
    host.empty();
    const holder = host.createDiv({ cls: "workbench-block-empty", attr: { style: "cursor:pointer;" } });
    holder.textContent = file.path;
    holder.addEventListener("click", (e) => {
      e.stopPropagation();
      this.openFileExternally(file);
    });
  }
  /**
   * HTML 卡片：用 iframe 载入 vault 内文件，页面自带样式与脚本不污染 Obsidian 界面。
   *
   * `allow-same-origin` 是刻意的：没有它，app:// 下的相对资源（同级 css/图片）与
   * localStorage 都会失效，页面基本不可用。代价是该页面与 Obsidian 同源，
   * 所以只适合渲染自己信任的 HTML 文件。
   */
  renderHtmlFile(host, file) {
    host.empty();
    const wrap = host.createDiv("workbench-file-iframe-wrap");
    const iframe = wrap.createEl("iframe", { cls: "workbench-file-iframe" });
    iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox");
    iframe.src = this.app.vault.adapter.getResourcePath(file.path);
    iframe.addEventListener("error", () => this.renderUnsupportedFile(host, file));
  }
  /**
   * mindnote 插件的实例（没装 / 版本老 ⇒ null）。
   *
   * `app.plugins` 是 Obsidian 的内部表（没有公开 API），社区插件的互相调用一律
   * 走这里；`getPlugin` 在部分版本里存在，两个都试一遍。
   */
  mindnotePlugin() {
    var _a, _b, _c;
    const plugins = this.app.plugins;
    const raw = (_c = (_a = plugins == null ? void 0 : plugins.getPlugin) == null ? void 0 : _a.call(plugins, "mindnote")) != null ? _c : (_b = plugins == null ? void 0 : plugins.plugins) == null ? void 0 : _b["mindnote"];
    if (!raw || typeof raw !== "object")
      return null;
    return raw;
  }
  /**
   * 同步探测：这个文件该不该交给 mindnote（不读盘，只看 frontmatter 缓存）。
   * 三态：
   *  · 'yes'   —— 插件自己确认是脑图；
   *  · 'maybe' —— 老版本 mindnote 没有探测函数，只能交给 `createEmbed` 判断（一次读盘）；
   *  · 'no'    —— 没装 / 明确不是脑图。
   * 'maybe' 的调用方必须容忍「白读一次」：此时**不能**先清空容器，否则非脑图会闪一帧空白。
   */
  tryMountMindNote(file) {
    const plugin = this.mindnotePlugin();
    if (!(plugin == null ? void 0 : plugin.createEmbed))
      return "no";
    if (typeof plugin.isMindNoteFile === "function") {
      try {
        return plugin.isMindNoteFile(file) === true ? "yes" : "no";
      } catch (e) {
        return "no";
      }
    }
    return "maybe";
  }
  /**
   * 真的挂上去。**确认拿到句柄之后才清空 `host`**：老版本 mindnote 会对非脑图返回 null，
   * 提前清空就会把上一次的内容白扔一次，切页时看得见空帧。
   *
   * 失活检查两次：调用前（连 empty 都不做）与 `await createEmbed` 之后
   * （句柄自己拆掉，绝不能挂进 `onComponent`——那张卡已经被重建/销毁了）。
   */
  async mountMindNote(host, file, opts, onComponent, liveness) {
    const plugin = this.mindnotePlugin();
    if (!(plugin == null ? void 0 : plugin.createEmbed))
      return null;
    const live = () => this.isRenderLive(liveness.blockId, liveness.token, liveness.blockEl);
    if (!live())
      return null;
    const wrap = document.createElement("div");
    if (opts.blockClass)
      wrap.className = opts.blockClass;
    if (!liveness.certain)
      wrap.style.display = "none";
    const innerEl = host.appendChild(wrap);
    const comp = new import_obsidian4.Component();
    comp.load();
    try {
      const handle = await plugin.createEmbed(innerEl, file);
      if (!handle) {
        comp.unload();
        wrap.remove();
        return null;
      }
      if (!live()) {
        comp.unload();
        try {
          handle.destroy();
        } catch (e) {
          console.error("[Workbench] mindnote embed destroy failed:", e);
        }
        wrap.remove();
        return null;
      }
      host.empty();
      wrap.style.removeProperty("display");
      host.appendChild(wrap);
      comp.register(() => handle.destroy());
      onComponent(comp);
      return handle;
    } catch (e) {
      console.error("[Workbench] mindnote embed failed:", e);
      comp.unload();
      wrap.remove();
      return null;
    }
  }
  /**
   * 把任意 vault 文件渲染进容器。分支即优先级：
   * html → iframe；base / canvas / 常见媒体 → `![[path]]` 原生嵌入；md → markdown 流程。
   * @param blockClass note 卡传 'workbench-note-block'（沿用既有高度规则）；级联面板传空，直接渲染进面板
   * @returns true = 已渲染；false = 该扩展名没有内嵌渲染方式，调用方显示可点击路径
   */
  async renderFileInto(host, file, heading, blockId, token, blockEl, onComponent, opts = {}) {
    if (this.isHtmlFile(file)) {
      this.renderHtmlFile(host, file);
      return true;
    }
    const ext = this.fileExtension(file);
    if (ext === "base" || ext === "canvas" || EMBEDDABLE_EXTS.has(ext)) {
      host.empty();
      const innerEl2 = opts.blockClass ? host.createDiv(opts.blockClass) : host;
      if (ext === "base" && opts.baseRefreshEl)
        this.attachBaseRefreshHooks(opts.baseRefreshEl, blockId);
      const comp2 = new import_obsidian4.Component();
      comp2.load();
      onComponent(comp2);
      try {
        await import_obsidian4.MarkdownRenderer.render(this.app, `![[${file.path}]]`, innerEl2, this.configStore.filePath, comp2);
      } catch (e) {
        console.error(`[Workbench] ${ext} embed failed:`, e);
        if (!this.isRenderLive(blockId, token, blockEl))
          return true;
        this.renderUnsupportedFile(host, file);
      }
      return true;
    }
    if (!this.isMarkdownFile(file))
      return false;
    const mindNote = this.tryMountMindNote(file);
    if (mindNote !== "no") {
      const handle = await this.mountMindNote(host, file, opts, onComponent, {
        blockId,
        token,
        blockEl,
        certain: mindNote === "yes"
      });
      if (handle)
        return true;
      if (!this.isRenderLive(blockId, token, blockEl))
        return true;
    }
    const previewEl = !heading ? this.findActivePreviewForFile(file.path) : null;
    if (previewEl) {
      if (!this.isRenderLive(blockId, token, blockEl))
        return true;
      this.clonePreviewContent(previewEl, host, file.path);
      return true;
    }
    host.empty();
    const innerEl = opts.blockClass ? host.createDiv(opts.blockClass) : host;
    const comp = new import_obsidian4.Component();
    comp.load();
    onComponent(comp);
    try {
      const cacheKey = this.noteSourceCacheKey(file, heading);
      let textToRender = this.noteSourceCache.get(cacheKey);
      if (textToRender === void 0) {
        const content = await this.app.vault.cachedRead(file);
        if (!this.isRenderLive(blockId, token, blockEl))
          return true;
        textToRender = content;
        if (heading) {
          const extracted = this.extractHeadingContent(content, heading, file);
          textToRender = extracted === null ? `<div class="workbench-block-empty">${this.lang === "zh" ? "\u672A\u627E\u5230\u6807\u9898" : "Heading not found"}: #${this.escapeHtml(heading)}</div>` : extracted;
        }
        if (this.noteSourceCacheKey(file, heading) === cacheKey) {
          this.rememberNoteSource(cacheKey, textToRender);
        }
      }
      if (!this.isRenderLive(blockId, token, blockEl))
        return true;
      try {
        await import_obsidian4.MarkdownRenderer.render(this.app, textToRender, innerEl, file.path, comp);
        if (!this.isRenderLive(blockId, token, blockEl))
          return true;
        this.attachInternalLinkHandlers(innerEl, file.path);
      } catch (e) {
        if (!this.isRenderLive(blockId, token, blockEl))
          return true;
        innerEl.innerHTML = this.escapeHtml(textToRender).replace(/\n/g, "<br>");
      }
    } catch (e) {
      innerEl.innerHTML = `<div class="workbench-block-orphaned">Error reading: ${this.escapeHtml(file.path)}</div>`;
    }
    return true;
  }
  /**
   * 快捷操作卡：应用启动器式的宫格（图标砖 + 下方文字），文件夹是宫格之间的分组标题。
   * 宽度决定列数（CSS auto-fill），不存列数参数；文件夹只做一层。
   */
  renderActionBlock(block, blockEl, token, editing) {
    var _a;
    const contentEl = blockEl.querySelector(".workbench-block-content");
    if (!contentEl)
      return;
    if (!this.isRenderLive(block.id, token, blockEl))
      return;
    contentEl.empty();
    const items = (_a = block.actions) != null ? _a : [];
    const buttons = items.filter((item) => item.kind !== "folder");
    if (buttons.length === 0) {
      if (editing) {
        contentEl.innerHTML = `<div class="workbench-block-empty">${lookup(actionI18n, this.lang, "emptyButton")}</div>`;
      }
      return;
    }
    const runner = new ActionRunner(this.app, this.configStore.filePath, this.lang);
    const root = contentEl.createDiv("workbench-launcher");
    const makeTile = (parent, entry) => {
      const tile = parent.createEl("button", { cls: "workbench-launcher-tile" });
      tile.type = "button";
      const iconEl = tile.createSpan({ cls: "workbench-launcher-icon" });
      applyActionIcon(iconEl, this.app, entry.icon, entry.iconColor);
      if (entry.iconBg) {
        iconEl.style.backgroundColor = entry.iconBg;
        iconEl.style.borderColor = "transparent";
      }
      tile.createSpan({
        cls: "workbench-launcher-label",
        text: entry.label || lookup(actionI18n, this.lang, "unnamed")
      });
      tile.addEventListener("mousedown", (e) => e.stopPropagation());
      tile.addEventListener("dblclick", (e) => e.stopPropagation());
      tile.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (tile.disabled)
          return;
        tile.disabled = true;
        void runner.run(entry).finally(() => {
          if (tile.isConnected)
            tile.disabled = false;
        });
      });
    };
    const topLevel = items.filter((item) => item.kind !== "folder" && !item.folder);
    if (topLevel.length > 0) {
      const grid = root.createDiv("workbench-launcher-grid");
      for (const entry of topLevel)
        makeTile(grid, entry);
    }
    for (const folder of items) {
      if (folder.kind !== "folder")
        continue;
      const children = items.filter((item) => item.kind !== "folder" && item.folder === folder.id);
      if (children.length === 0)
        continue;
      const section = root.createDiv("workbench-launcher-folder");
      const head = section.createDiv("workbench-launcher-folder-head");
      const folderIconEl = head.createSpan({ cls: "workbench-launcher-folder-icon" });
      applyActionIcon(folderIconEl, this.app, folder.icon, folder.iconColor);
      head.createSpan({
        cls: "workbench-launcher-folder-name",
        text: folder.label || lookup(actionI18n, this.lang, "untitledFolder")
      });
      const grid = section.createDiv("workbench-launcher-grid");
      for (const entry of children)
        makeTile(grid, entry);
    }
  }
  /**
   * `type: component` 卡：把 `compPath` 指向的 `.js` 交给 ComponentHost 执行。
   * 路径解析与设置弹窗、外观无关，只管「解析到文件 → 运行 → 卸载」。
   */
  async renderComponentBlock(block, blockEl, token, editing) {
    var _a;
    await this.renderHostedComponentBlock(
      block,
      blockEl,
      token,
      editing,
      resolveComponentPath((_a = block.compPath) != null ? _a : "", this.componentsFolder),
      this.lang === "zh" ? "\u672A\u914D\u7F6E\u7EC4\u4EF6\u6587\u4EF6" : "No component file configured"
    );
  }
  /**
   * 组件宿主卡的公共渲染链：解析路径 → ComponentHost.mount → 卸载交给宿主。
   * 读不到文件时的提示由 ComponentHost 统一显示。
   */
  async renderHostedComponentBlock(block, blockEl, token, editing, path, unconfiguredMessage) {
    const contentEl = blockEl.querySelector(".workbench-block-content");
    if (!contentEl)
      return;
    if (!this.isRenderLive(block.id, token, blockEl))
      return;
    this.componentHost.unmount(block.id);
    contentEl.empty();
    contentEl.addClass("workbench-component-block");
    if (!path) {
      contentEl.innerHTML = `<div class="workbench-block-empty">${unconfiguredMessage != null ? unconfiguredMessage : ""}</div>`;
      return;
    }
    if (editing)
      this.guardComponentEditing(contentEl);
    await this.componentHost.mount(
      block.id,
      path,
      contentEl,
      () => this.isRenderLive(block.id, token, blockEl)
    );
  }
  /**
   * 编辑模式隔离：组件是卡片内容，点它不能开始拖卡、也不能双击打开设置弹窗。
   * 监听器必须挂在 contentEl 的**冒泡阶段**——capture 阶段的 stopPropagation 会
   * 抢在组件自己的处理器之前把事件掐掉；挂在这里正好挡在 `.workbench-block` 上的
   * 拖拽 / 双击之前。contentEl 每次重建都会被 empty()，用 dataset 标记避免重复挂
   * （查看模式下留着也无害：只挡卡片级行为，组件内部处理器已经先跑完）。
   */
  guardComponentEditing(contentEl) {
    if (contentEl.dataset.wbComponentGuard === "true")
      return;
    contentEl.dataset.wbComponentGuard = "true";
    const swallow = (e) => e.stopPropagation();
    contentEl.addEventListener("mousedown", swallow);
    contentEl.addEventListener("click", swallow);
    contentEl.addEventListener("dblclick", swallow);
  }
  async renderNoteBlock(block, blockEl, token) {
    const contentEl = blockEl.querySelector(".workbench-block-content");
    if (!contentEl)
      return;
    const { file, heading, rawPath } = this.resolveBlockFile(block);
    if (!this.isRenderLive(block.id, token, blockEl))
      return;
    if (!file) {
      contentEl.empty();
      if (rawPath) {
        const holder = contentEl.createDiv("workbench-block-orphaned");
        holder.textContent = `${this.lang === "zh" ? "\u672A\u627E\u5230\u6587\u4EF6" : "File not found"}: ${rawPath}`;
      } else {
        contentEl.innerHTML = `<div class="workbench-block-empty">${this.lang === "zh" ? "\u672A\u7ED1\u5B9A\u6587\u4EF6" : "No file bound"}</div>`;
      }
      return;
    }
    const handled = await this.renderFileInto(
      contentEl,
      file,
      heading,
      block.id,
      token,
      blockEl,
      (comp) => this.setBlockComponent(block.id, comp),
      { blockClass: "workbench-note-block", baseRefreshEl: contentEl }
    );
    if (!handled) {
      if (!this.isRenderLive(block.id, token, blockEl))
        return;
      this.renderUnsupportedFile(contentEl, file);
    }
  }
  async renderCascadeBlock(block, blockEl, token) {
    var _a;
    const contentEl = blockEl.querySelector(".workbench-block-content");
    if (!contentEl)
      return;
    if (!this.isRenderLive(block.id, token, blockEl))
      return;
    contentEl.empty();
    if (!block.cascadeNotes || block.cascadeNotes.length === 0) {
      contentEl.innerHTML = `<div class="workbench-block-empty">${this.lang === "zh" ? "\u672A\u7ED1\u5B9A\u6587\u4EF6" : "No files bound"}</div>`;
      return;
    }
    const container = contentEl.createDiv("workbench-cascade");
    if (typeof block.cascadeNavWidth === "number" && block.cascadeNavWidth > 0) {
      container.style.setProperty("--cascade-nav-width", `${block.cascadeNavWidth}px`);
    }
    const navEl = container.createDiv("workbench-cascade-nav");
    const viewerEl = container.createDiv("workbench-cascade-content");
    let activeIdx = block.activeCascadeIndex;
    if (activeIdx < 0 || activeIdx >= block.cascadeNotes.length) {
      activeIdx = 0;
      block.activeCascadeIndex = 0;
    }
    const panelComps = [];
    const resolveCascadeFile = (idx) => {
      const item = block.cascadeNotes[idx];
      if (!item)
        return { file: null, heading: void 0, item: null };
      if (sourceOfRef(item.path) === "url")
        return { file: null, heading: void 0, item };
      const { path, heading } = this.splitNoteRef(item.path);
      if (!path)
        return { file: null, heading, item };
      return { file: this.resolvePathToFile(path), heading, item };
    };
    const showPanel = async (idx) => {
      if (!this.isRenderLive(block.id, token, blockEl))
        return;
      const item = block.cascadeNotes[idx];
      if (!item) {
        viewerEl.empty();
        for (const comp of panelComps)
          comp.unload();
        panelComps.length = 0;
        viewerEl.innerHTML = `<div class="workbench-block-orphaned">Note not found</div>`;
        return;
      }
      viewerEl.empty();
      for (const comp of panelComps)
        comp.unload();
      panelComps.length = 0;
      const panel = viewerEl.createDiv();
      if (sourceOfRef(item.path) === "url") {
        panel.style.cssText = "height:100%;overflow:hidden;";
        this.renderCascadePanelUrl(panel, block.id, idx, stripWikiLinkWrapper(item.path));
        return;
      }
      const itemRef = this.splitNoteRef(item.path);
      if (!itemRef.path) {
        panel.innerHTML = `<div class="workbench-block-empty">${this.lang === "zh" ? "\u672A\u914D\u7F6E" : "Not configured"}</div>`;
        return;
      }
      const isBase = itemRef.path.toLowerCase().endsWith(".base");
      const { file, heading } = resolveCascadeFile(idx);
      const isHtml = !!file && this.isHtmlFile(file);
      panel.style.cssText = isBase || isHtml ? "height:100%;overflow:hidden;" : "height:100%;overflow-y:auto;";
      if (isBase && !file) {
        const comp = new import_obsidian4.Component();
        comp.load();
        panelComps.push(comp);
        this.attachBaseRefreshHooks(contentEl, block.id);
        try {
          await import_obsidian4.MarkdownRenderer.render(this.app, `![[${itemRef.path}]]`, panel, this.configStore.filePath, comp);
        } catch (e) {
          if (!this.isRenderLive(block.id, token, blockEl))
            return;
          panel.empty();
          panel.innerHTML = `<div class="workbench-block-orphaned">Note not found: ${this.escapeHtml(item.path)}</div>`;
        }
        return;
      }
      if (!file) {
        panel.innerHTML = `<div class="workbench-block-orphaned">Note not found: ${this.escapeHtml(item.path)}</div>`;
        return;
      }
      const handled = await this.renderFileInto(
        panel,
        file,
        heading,
        block.id,
        token,
        blockEl,
        (comp) => panelComps.push(comp),
        { baseRefreshEl: contentEl }
      );
      if (!handled) {
        if (!this.isRenderLive(block.id, token, blockEl))
          return;
        panel.empty();
        this.renderUnsupportedFile(panel, file);
      }
    };
    const switchPanel = (idx) => {
      showPanel(idx);
    };
    const renderNav = () => {
      var _a2;
      const isNarrow = contentEl.clientWidth < 320;
      navEl.empty();
      navEl.className = isNarrow ? "workbench-cascade-nav workbench-cascade-nav-tabs" : "workbench-cascade-nav";
      if (isNarrow) {
        container.addClass("workbench-cascade-narrow");
      } else {
        container.removeClass("workbench-cascade-narrow");
      }
      for (let i = 0; i < block.cascadeNotes.length; i++) {
        const item = block.cascadeNotes[i];
        const configured = (item.label || "").trim();
        const ref = (typeof item.path === "string" ? item.path : "").trim();
        const source = sourceOfRef(ref);
        let displayName;
        if (configured) {
          displayName = configured;
        } else if (source === "url") {
          displayName = this.urlDisplayName(stripWikiLinkWrapper(ref));
        } else if (!ref) {
          displayName = this.lang === "zh" ? "\u672A\u914D\u7F6E" : "Not configured";
        } else {
          const { path: itemPath } = this.splitNoteRef(ref);
          displayName = ((_a2 = itemPath.split("/").pop()) == null ? void 0 : _a2.replace(/\.[^./]+$/i, "")) || ref;
        }
        const navItem = navEl.createDiv("workbench-cascade-nav-item");
        navItem.textContent = displayName;
        if (i === activeIdx)
          navItem.addClass("active");
        navItem.addEventListener("click", () => {
          if (i === activeIdx)
            return;
          activeIdx = i;
          block.activeCascadeIndex = i;
          this.configStore.recordLayoutChange();
          this.configStore.save();
          renderNav();
          switchPanel(i);
        });
      }
    };
    renderNav();
    this.setCascadePanelComps(block.id, panelComps);
    switchPanel(activeIdx);
    (_a = this.cascadeResizeObservers.get(block.id)) == null ? void 0 : _a.disconnect();
    const observer = new ResizeObserver(() => {
      if (!this.isRenderLive(block.id, token, blockEl))
        return;
      renderNav();
    });
    observer.observe(contentEl);
    this.cascadeResizeObservers.set(block.id, observer);
  }
  /**
   * 提取 `path.md#Heading` 的章节正文（不含标题行本身）。
   * 优先用 metadataCache 的 headings（带层级）：只在下一个 level <= L 的标题处截止，
   * 因此子标题内容会保留。缓存不可用时回退到按行扫描，匹配规则一致。
   * @returns 找不到标题返回 null；标题存在但正文为空返回 ''。
   */
  extractHeadingContent(content, heading, file) {
    var _a, _b, _c;
    const lines = content.split("\n");
    const wanted = heading.trim();
    const sectionAfter = (startLine, level, headings) => {
      let endLine = lines.length;
      for (const next of headings) {
        if (next.line > startLine && next.level <= level) {
          endLine = next.line;
          break;
        }
      }
      return lines.slice(startLine + 1, endLine).join("\n").trim();
    };
    const cached = (_a = this.app.metadataCache.getFileCache(file)) == null ? void 0 : _a.headings;
    const cachedHeadings = (cached != null ? cached : []).filter((h) => h.position.start.line >= 0 && h.position.start.line < lines.length).map((h) => ({ line: h.position.start.line, level: h.level, text: h.heading.trim() })).sort((a, b) => a.line - b.line);
    if (cachedHeadings.length > 0) {
      const found2 = (_b = cachedHeadings.find((h) => h.text === wanted)) != null ? _b : cachedHeadings.find((h) => h.text.toLowerCase() === wanted.toLowerCase());
      if (found2)
        return sectionAfter(found2.line, found2.level, cachedHeadings);
    }
    const headingLine = /^(#{1,6})\s+(.+)$/;
    const scan = (matches) => {
      for (let i = 0; i < lines.length; i++) {
        const m = headingLine.exec(lines[i]);
        if (m && matches(m[2].trim()))
          return { line: i, level: m[1].length };
      }
      return null;
    };
    const found = (_c = scan((text) => text === wanted)) != null ? _c : scan((text) => text.toLowerCase() === wanted.toLowerCase());
    if (!found)
      return null;
    const allHeadings = [];
    for (let i = 0; i < lines.length; i++) {
      const m = headingLine.exec(lines[i]);
      if (m)
        allHeadings.push({ line: i, level: m[1].length });
    }
    return sectionAfter(found.line, found.level, allHeadings);
  }
};
var BlockManager = _BlockManager;
/** 索引最长复用时间：期间新建/改名的文件可能还不在里面，过期后下一次兜底会重建。 */
BlockManager.LOWER_INDEX_TTL_MS = 3e4;

// src/modals/BlockSettingsModal.ts
var import_obsidian9 = require("obsidian");

// src/modals/FileSuggest.ts
var import_obsidian5 = require("obsidian");
var FileSuggest = class extends import_obsidian5.AbstractInputSuggest {
  constructor(app, inputEl, onPick) {
    super(app, inputEl);
    this.onPick = onPick;
    this.limit = 50;
  }
  getSuggestions(query) {
    const files = this.app.vault.getFiles();
    const q = query.trim().toLowerCase();
    if (!q)
      return files.slice(0, 50);
    const byName = [];
    const byPath = [];
    for (const file of files) {
      const name = file.basename.toLowerCase();
      const path = file.path.toLowerCase();
      if (name.includes(q))
        byName.push(file);
      else if (path.includes(q))
        byPath.push(file);
      if (byName.length >= 50)
        break;
    }
    return [...byName, ...byPath].slice(0, 50);
  }
  renderSuggestion(file, el) {
    el.setText(file.path);
  }
  selectSuggestion(file) {
    this.setValue(file.path);
    this.onPick(file);
    this.close();
  }
};

// src/modals/modalDrag.ts
var MODAL_MIN_VISIBLE = 48;
function enableModalDrag(modal) {
  var _a, _b;
  const titleEl = (_a = modal.titleEl) != null ? _a : modal.modalEl.querySelector(".modal-title");
  if (!titleEl)
    return () => void 0;
  const parent = titleEl.parentElement;
  const handle = parent && parent !== modal.modalEl && !parent.contains(modal.contentEl) ? parent : titleEl;
  const win = (_b = modal.modalEl.win) != null ? _b : window;
  let session = null;
  let offsetX = 0;
  let offsetY = 0;
  let applied = false;
  let detachSession = null;
  const applyOffset = () => {
    if (offsetX === 0 && offsetY === 0) {
      if (applied) {
        modal.modalEl.style.removeProperty("transform");
        applied = false;
      }
      return;
    }
    modal.modalEl.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    applied = true;
  };
  const clamp = (offset, naturalStart, size, viewport) => {
    const min = MODAL_MIN_VISIBLE - size - naturalStart;
    const max = viewport - MODAL_MIN_VISIBLE - naturalStart;
    return Math.min(max, Math.max(min, offset));
  };
  const endSession = (pointerId) => {
    if (!session)
      return;
    if (pointerId !== void 0 && pointerId !== session.pointerId)
      return;
    const { pointerId: active } = session;
    session = null;
    try {
      if (handle.hasPointerCapture(active))
        handle.releasePointerCapture(active);
    } catch (e) {
    }
    modal.modalEl.removeClass("is-dragging");
    detachSession == null ? void 0 : detachSession();
    detachSession = null;
  };
  const onPointerMove = (e) => {
    if (!session || e.pointerId !== session.pointerId)
      return;
    offsetX = clamp(session.baseX + (e.clientX - session.startX), session.naturalLeft, session.width, win.innerWidth);
    offsetY = clamp(session.baseY + (e.clientY - session.startY), session.naturalTop, session.height, win.innerHeight);
    applyOffset();
  };
  const onPointerUp = (e) => endSession(e.pointerId);
  const onPointerDown = (e) => {
    if (e.button !== 0 || session)
      return;
    const target = e.target;
    if (target == null ? void 0 : target.closest('button, a, input, select, textarea, [contenteditable="true"], .modal-header-button, .modal-close-button, .clickable-icon')) {
      return;
    }
    const rect = modal.modalEl.getBoundingClientRect();
    e.preventDefault();
    session = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseX: offsetX,
      baseY: offsetY,
      naturalLeft: rect.left - offsetX,
      naturalTop: rect.top - offsetY,
      width: rect.width,
      height: rect.height
    };
    try {
      handle.setPointerCapture(e.pointerId);
    } catch (e2) {
    }
    modal.modalEl.addClass("is-dragging");
    win.addEventListener("pointermove", onPointerMove);
    win.addEventListener("pointerup", onPointerUp);
    win.addEventListener("pointercancel", onPointerUp);
    detachSession = () => {
      win.removeEventListener("pointermove", onPointerMove);
      win.removeEventListener("pointerup", onPointerUp);
      win.removeEventListener("pointercancel", onPointerUp);
    };
  };
  const onLostCapture = () => endSession();
  handle.addEventListener("pointerdown", onPointerDown);
  handle.addEventListener("lostpointercapture", onLostCapture);
  return () => {
    handle.removeEventListener("pointerdown", onPointerDown);
    handle.removeEventListener("lostpointercapture", onLostCapture);
    endSession();
  };
}

// src/modals/ComponentFileSuggest.ts
var import_obsidian6 = require("obsidian");
var MAX_DEPTH = 6;
var MAX_ENTRIES = 2e3;
var SKIPPED_DIRS = /* @__PURE__ */ new Set([".obsidian", "node_modules"]);
function isComponentFile(path) {
  return /\.js$/i.test(path);
}
function baseName(path) {
  const idx = path.lastIndexOf("/");
  return idx >= 0 ? path.slice(idx + 1) : path;
}
function resolveComponentsFolder(app) {
  var _a, _b, _c;
  const registry = (_a = app.plugins) == null ? void 0 : _a.plugins;
  const folder = (_c = (_b = registry == null ? void 0 : registry["block-workbench"]) == null ? void 0 : _b.settings) == null ? void 0 : _c.componentsFolder;
  return typeof folder === "string" ? folder.trim() : "";
}
var ComponentFileSuggest = class extends import_obsidian6.AbstractInputSuggest {
  constructor(app, inputEl, onPick) {
    super(app, inputEl);
    /** 已预取到的候选（未预取完时为空数组）。 */
    this.entries = [];
    /** 预取是否已结束（成功或失败都算结束）。 */
    this.ready = false;
    this.onPick = onPick;
    this.limit = 50;
    void this.prefetch(resolveComponentsFolder(app));
  }
  /** 预取：先按组件目录递归列 `.js`，拿不到再退回整个 vault 的载入索引。 */
  async prefetch(folder) {
    const found = [];
    let listed = false;
    if (folder) {
      try {
        const exists = !!this.app.vault.getAbstractFileByPath(folder) || await this.app.vault.adapter.exists(folder).catch(() => false);
        if (exists) {
          await this.walk(folder, 0, found);
          listed = true;
        }
      } catch (e) {
      }
    }
    if (!listed) {
      for (const file of this.app.vault.getAllLoadedFiles()) {
        if (found.length >= MAX_ENTRIES)
          break;
        if (!(file instanceof import_obsidian6.TFile))
          continue;
        if (isComponentFile(file.path))
          found.push(file.path);
      }
    }
    this.entries = found;
    this.ready = true;
  }
  /** 深度优先列目录：先收本层文件，再进子目录（跳过隐藏目录与依赖目录）。 */
  async walk(dir, depth, out) {
    if (depth > MAX_DEPTH || out.length >= MAX_ENTRIES)
      return;
    const listing = await this.app.vault.adapter.list(dir);
    for (const file of listing.files) {
      if (out.length >= MAX_ENTRIES)
        return;
      if (isComponentFile(file))
        out.push(file);
    }
    for (const sub of listing.folders) {
      if (out.length >= MAX_ENTRIES)
        return;
      const name = baseName(sub);
      if (!name || name.startsWith(".") || SKIPPED_DIRS.has(name))
        continue;
      await this.walk(sub, depth + 1, out);
    }
  }
  getSuggestions(query) {
    if (!this.ready)
      return [];
    const q = query.trim().toLowerCase();
    if (!q)
      return this.entries.slice(0, 50);
    const byName = [];
    const byPath = [];
    for (const path of this.entries) {
      if (baseName(path).toLowerCase().includes(q))
        byName.push(path);
      else if (path.toLowerCase().includes(q))
        byPath.push(path);
    }
    return [...byName, ...byPath].slice(0, 50);
  }
  renderSuggestion(path, el) {
    el.setText(path);
  }
  selectSuggestion(path) {
    this.setValue(path);
    this.onPick(path);
    this.close();
  }
};

// src/modals/IconPickerModal.ts
var import_obsidian7 = require("obsidian");
var ICON_RESULT_CAP = 60;
var ICON_SEARCH_DEBOUNCE_MS = 150;
var ICON_ALIASES = {
  \u65E5\u5386: "calendar",
  \u65F6\u95F4: "clock",
  \u65F6\u949F: "clock",
  \u56FE\u8868: "chart",
  \u4EBA: "user",
  \u7528\u6237: "user",
  \u661F: "star",
  \u8BBE\u7F6E: "settings",
  \u9F7F\u8F6E: "settings",
  \u94B1: "dollar",
  \u4E66: "book",
  \u5BB6: "home",
  \u706B: "flame",
  \u95EA\u7535: "zap",
  \u5FC3: "heart",
  \u90AE\u4EF6: "mail",
  \u6587\u4EF6: "file",
  \u6587\u4EF6\u5939: "folder",
  \u9501: "lock",
  \u5730\u56FE: "map",
  \u76F8\u673A: "camera",
  \u64AD\u653E: "play",
  \u52A0\u53F7: "plus",
  \u7BAD\u5934: "arrow",
  \u6708\u4EAE: "moon",
  \u592A\u9633: "sun",
  \u4E91: "cloud",
  \u52FE: "check",
  \u5220\u9664: "trash",
  \u4E0B\u8F7D: "download",
  \u4E0A\u4F20: "upload",
  \u94FE\u63A5: "link",
  \u6807\u7B7E: "tag",
  \u706F\u6CE1: "lightbulb",
  \u94C3: "bell",
  \u641C\u7D22: "search",
  \u7F16\u8F91: "pencil",
  \u773C\u775B: "eye",
  \u6E05\u5355: "list",
  \u7F51\u683C: "grid"
};
var iconIdsCache = null;
function allIconIds() {
  if (!iconIdsCache)
    iconIdsCache = (0, import_obsidian7.getIconIds)();
  return iconIdsCache;
}
var iconIdSetCache = null;
function knownIconIds() {
  if (!iconIdSetCache)
    iconIdSetCache = new Set(allIconIds());
  return iconIdSetCache;
}
function normalizeIconToken(value) {
  return value.toLowerCase().replace(/^lucide-/, "").replace(/[\s_-]+/g, "");
}
function resolveIconId(name) {
  const target = normalizeIconToken(name);
  for (const id of allIconIds()) {
    if (normalizeIconToken(id) === target)
      return id;
  }
  return null;
}
var FALLBACK_ICON_NAMES = [
  "calendar",
  "clock",
  "chart",
  "user",
  "star",
  "settings",
  "dollar",
  "book",
  "home",
  "flame",
  "zap",
  "heart",
  "mail",
  "file",
  "folder",
  "lock",
  "map",
  "camera",
  "play",
  "plus",
  "arrow-right",
  "moon",
  "sun",
  "cloud",
  "check",
  "trash",
  "download",
  "upload",
  "link",
  "tag",
  "lightbulb",
  "bell",
  "search",
  "pencil",
  "eye",
  "list",
  "grid",
  "target",
  "archive",
  "inbox",
  "pin",
  "sparkles"
];
var defaultIconsCache = null;
function defaultIcons() {
  if (defaultIconsCache)
    return defaultIconsCache;
  const ids = /* @__PURE__ */ new Set();
  for (const name of FALLBACK_ICON_NAMES) {
    const id = resolveIconId(name);
    if (id)
      ids.add(id);
  }
  for (const id of allIconIds()) {
    if (ids.size >= 48)
      break;
    ids.add(id);
  }
  defaultIconsCache = [...ids];
  return defaultIconsCache;
}
function iconMatchTerms(query) {
  const raw = query.trim().toLowerCase();
  if (!raw)
    return [];
  const terms = /* @__PURE__ */ new Set();
  const own = normalizeIconToken(raw);
  if (own)
    terms.add(own);
  for (const [zh, en] of Object.entries(ICON_ALIASES)) {
    if (raw.includes(zh))
      terms.add(normalizeIconToken(en));
  }
  return [...terms];
}
var IconPickerModal = class extends import_obsidian7.Modal {
  constructor(app, lang, opts) {
    super(app);
    this.lang = pickLang(lang);
    this.opts = opts;
    this.setTitle(this.t("headerIconLabel"));
  }
  t(key) {
    return lookup(settingsI18n, this.lang, key);
  }
  onOpen() {
    const { contentEl } = this;
    const picker = contentEl.createDiv("workbench-theme-icon-picker");
    const search = picker.createEl("input", {
      cls: "workbench-theme-icon-search",
      placeholder: this.t("headerIconSearchPlaceholder")
    });
    const hint = picker.createDiv("workbench-theme-icon-hint");
    const grid = picker.createDiv("workbench-theme-icon-grid");
    const onPick = (id) => {
      this.opts.onChoose(id);
      this.close();
    };
    const paint = (ids, hintText) => {
      grid.empty();
      hint.textContent = hintText;
      for (const id of ids) {
        const item = grid.createDiv("workbench-theme-icon-item");
        if (id === this.opts.current)
          item.addClass("is-current");
        item.title = id;
        (0, import_obsidian7.setIcon)(item, id);
        item.addEventListener("click", () => onPick(id));
      }
    };
    const run = () => {
      const query = search.value.trim();
      if (!query) {
        paint(defaultIcons(), this.t("headerIconDefaultHint"));
        return;
      }
      const terms = iconMatchTerms(query);
      const prefixMatched = [];
      const containsMatched = [];
      let capped = false;
      for (const id of allIconIds()) {
        const token = normalizeIconToken(id);
        if (!terms.some((term) => token.includes(term)))
          continue;
        const isPrefix = terms.some((term) => token.startsWith(term));
        if (isPrefix) {
          if (prefixMatched.length >= ICON_RESULT_CAP) {
            capped = true;
            break;
          }
          prefixMatched.push(id);
        } else {
          containsMatched.push(id);
        }
      }
      const matched = [...prefixMatched];
      for (const id of containsMatched) {
        if (matched.length >= ICON_RESULT_CAP) {
          capped = true;
          break;
        }
        matched.push(id);
      }
      if (matched.length === 0) {
        paint([], this.t("headerIconNoMatch"));
        return;
      }
      paint(matched, capped ? this.t("headerIconTooMany") : this.t("headerIconMatchCount").replace("{n}", String(matched.length)));
    };
    let timer = null;
    search.addEventListener("input", () => {
      if (timer !== null)
        window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        run();
      }, ICON_SEARCH_DEBOUNCE_MS);
    });
    run();
    search.focus();
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/modals/CommandPickerModal.ts
var import_obsidian8 = require("obsidian");
var CommandPickerModal = class extends import_obsidian8.FuzzySuggestModal {
  constructor(app, lang, onChoose) {
    super(app);
    this.onChooseCb = onChoose;
    this.setPlaceholder(lang === "en" ? "Search commands..." : "\u641C\u7D22\u547D\u4EE4...");
  }
  getItems() {
    var _a, _b, _c;
    const commands = (_c = (_b = (_a = this.app.commands) == null ? void 0 : _a.listCommands) == null ? void 0 : _b.call(_a)) != null ? _c : [];
    return commands.sort((a, b) => a.name.localeCompare(b.name));
  }
  getItemText(command) {
    return command.name;
  }
  onChooseItem(command) {
    this.onChooseCb(command);
  }
};

// src/modals/BlockSettingsModal.ts
var HEADER_DECOR_OPTIONS = [
  { value: "none", labelKey: "headerDecorNone" },
  { value: "dot", labelKey: "headerDecorDot" },
  { value: "underline", labelKey: "headerDecorUnderline" },
  { value: "icon", labelKey: "headerDecorIcon" }
];
function createParamRow(parent, name, wide = false) {
  const setting = new import_obsidian9.Setting(parent).setName(name);
  setting.setClass("workbench-param-row");
  if (wide)
    setting.setClass("workbench-wide-setting");
  return setting;
}
var BLOCK_TYPE_SEGMENTS = ["note", "cascade", "action", "component"];
function resolveNoteFile(app, pathPart, sourcePath) {
  if (!pathPart)
    return null;
  const exact = app.vault.getAbstractFileByPath(pathPart);
  if (exact instanceof import_obsidian9.TFile)
    return exact;
  return app.metadataCache.getFirstLinkpathDest(pathPart, sourcePath);
}
function renderBlockTypeSetting(container, block, t2, onTypeChange) {
  const typeSetting = new import_obsidian9.Setting(container).setName(t2("type")).setClass("workbench-block-type-setting");
  const applyType = (nextType) => {
    if (block.type === nextType)
      return;
    block.type = nextType;
    if (nextType === "cascade" && block.cascadeNotes.length === 0) {
      block.cascadeNotes = [];
      block.activeCascadeIndex = 0;
    }
    if (nextType === "action" && block.actions.length === 0) {
      block.actions = [createDefaultAction()];
    }
    onTypeChange();
  };
  const typeLabels = BLOCK_TYPE_SEGMENTS.map((type) => t2(type));
  const needsContentWidth = typeLabels.some((label) => label.trim().length > 4);
  const segments = typeSetting.controlEl.createDiv({
    cls: `workbench-block-type-segments${needsContentWidth ? " is-label-fit" : ""}`
  });
  segments.setAttribute("role", "group");
  BLOCK_TYPE_SEGMENTS.forEach((type, index) => {
    const isActive = block.type === type;
    const btn = segments.createEl("button", {
      cls: `workbench-block-type-segment${isActive ? " is-active" : ""}`,
      text: typeLabels[index],
      attr: {
        type: "button",
        "aria-pressed": isActive ? "true" : "false"
      }
    });
    btn.addEventListener("click", () => applyType(type));
  });
}
function renderBlockContentSettings(container, app, block, configStore, lang, t2, options = {}) {
  const rebuild = () => {
    container.empty();
    renderBlockContentSettings(container, app, block, configStore, lang, t2, options);
  };
  if (block.type === "note") {
    const currentSource = noteSourceOf(block);
    const urlDraft = NOTE_SOURCE_DRAFT.get(block) === "url";
    const hasUrl = currentSource === "url" || urlDraft;
    const { path: rawPath, heading: currentHeading } = splitNoteRef(block.notes[0] || "");
    const isDynamic = !hasUrl && currentSource === "dynamic";
    const resolvedPath = rawPath ? applyDateTokens(rawPath, (fmt) => (0, import_obsidian9.moment)().format(fmt)) : "";
    const noteFile = hasUrl ? null : resolveNoteFile(app, resolvedPath, configStore.filePath);
    const sourceSetting = new import_obsidian9.Setting(container).setName(t2("noteSource"));
    const sourceSegments = sourceSetting.controlEl.createDiv("workbench-block-type-segments is-label-fit");
    sourceSegments.setAttribute("role", "group");
    const addSourceSegment = (label, active, onClick) => {
      const btn = sourceSegments.createEl("button", {
        cls: `workbench-block-type-segment${active ? " is-active" : ""}`,
        text: label,
        attr: { type: "button", "aria-pressed": active ? "true" : "false" }
      });
      btn.addEventListener("click", onClick);
    };
    const selectSource = (next) => {
      var _a;
      const active = hasUrl ? "url" : currentSource;
      if (next === active)
        return;
      if (next === "url") {
        NOTE_SOURCE_DRAFT.set(block, "url");
        block.notes = [];
      } else {
        NOTE_SOURCE_DRAFT.delete(block);
        block.url = "";
        const nextRef = withNotePath(
          block.notes[0] || "",
          next === "fixed" ? resolvedPath : buildNoteTemplatePath("day")
        );
        block.notes = nextRef ? [nextRef] : [];
      }
      (_a = options.onChange) == null ? void 0 : _a.call(options);
      rebuild();
    };
    addSourceSegment(t2("noteSourceFixed"), !hasUrl && currentSource === "fixed", () => selectSource("fixed"));
    addSourceSegment(t2("noteSourceDynamic"), !hasUrl && currentSource === "dynamic", () => selectSource("dynamic"));
    addSourceSegment(t2("noteSourceUrl"), hasUrl, () => selectSource("url"));
    if (hasUrl) {
      createParamRow(container, t2("noteUrlLabel"), true).addText((txt) => txt.setPlaceholder(t2("noteUrlPlaceholder")).setValue(block.url).onChange((value) => {
        var _a;
        block.url = value.trim();
        (_a = options.onChange) == null ? void 0 : _a.call(options);
      }));
      return;
    }
    if (isDynamic) {
      const periodSetting = new import_obsidian9.Setting(container).setName(t2("notePeriod"));
      const periodSegments = periodSetting.controlEl.createDiv("workbench-block-type-segments is-label-fit");
      periodSegments.setAttribute("role", "group");
      const periodLabels = {
        year: t2("notePeriodYear"),
        month: t2("notePeriodMonth"),
        week: t2("notePeriodWeek"),
        day: t2("notePeriodDay")
      };
      for (const preset of NOTE_PERIOD_FORMATS) {
        const presetPath = buildNoteTemplatePath(preset.id);
        const active = rawPath === presetPath;
        const btn = periodSegments.createEl("button", {
          cls: `workbench-block-type-segment${active ? " is-active" : ""}`,
          text: periodLabels[preset.id],
          attr: { type: "button", "aria-pressed": active ? "true" : "false" }
        });
        btn.addEventListener("click", () => {
          var _a;
          block.notes = [withNotePath(block.notes[0] || "", presetPath)];
          (_a = options.onChange) == null ? void 0 : _a.call(options);
          rebuild();
        });
      }
    }
    const pathSetting = new import_obsidian9.Setting(container).setName(t2("notePath")).setClass("workbench-wide-setting");
    if (isDynamic)
      pathSetting.setDesc(t2("noteTemplateHint"));
    pathSetting.addText((text) => {
      text.setPlaceholder(t2("notePathPlaceholder")).setValue(rawPath).onChange((value) => {
        var _a;
        const path = value.trim();
        block.notes = path ? [currentHeading ? `${path}#${currentHeading}` : path] : [];
        (_a = options.onChange) == null ? void 0 : _a.call(options);
      });
      if (!isDynamic) {
        new FileSuggest(app, text.inputEl, (file) => {
          var _a;
          block.notes = [file.path];
          (_a = options.onChange) == null ? void 0 : _a.call(options);
          rebuild();
        });
      }
      text.inputEl.addEventListener("blur", () => {
        const typed = splitNoteRef(block.notes[0] || "").path;
        if (typed !== rawPath)
          rebuild();
      });
    });
    if (isDynamic) {
      const preview = container.createDiv("workbench-note-template-preview");
      preview.createSpan({ text: `${t2("noteResolved")} \u2192 ${resolvedPath}` });
      if (!noteFile) {
        preview.createSpan({
          cls: "workbench-note-template-missing",
          text: ` \xB7 ${t2("noteResolvedMissing")}`
        });
      }
    }
    if (!rawPath) {
      new import_obsidian9.Setting(container).setName(t2("noteSection")).setDesc(t2("sectionPickNote")).addDropdown((dd) => dd.addOption("", t2("sectionAll")).setDisabled(true));
    } else if (noteFile && !/^(md|markdown)$/i.test(noteFile.extension || "")) {
    } else {
      const setHeading = (value) => {
        var _a;
        const heading = value.trim();
        const basePath = rawPath || (noteFile ? noteFile.path : "");
        if (!basePath)
          return;
        block.notes = [heading ? `${basePath}#${heading}` : basePath];
        (_a = options.onChange) == null ? void 0 : _a.call(options);
      };
      new import_obsidian9.Setting(container).setName(t2("noteSection")).addDropdown((dd) => {
        var _a, _b;
        dd.addOption("", t2("sectionAll"));
        const headings = noteFile ? (_b = (_a = app.metadataCache.getFileCache(noteFile)) == null ? void 0 : _a.headings) != null ? _b : [] : [];
        const listed = /* @__PURE__ */ new Set();
        for (const h of headings) {
          if (!h.heading || listed.has(h.heading))
            continue;
          listed.add(h.heading);
          dd.addOption(h.heading, "\u2003".repeat(Math.max(0, h.level - 1)) + h.heading);
        }
        if (currentHeading && !listed.has(currentHeading)) {
          dd.addOption(currentHeading, currentHeading);
        }
        dd.setValue(currentHeading);
        dd.onChange((value) => {
          setHeading(value);
          rebuild();
        });
      });
    }
  }
  if (block.type === "component") {
    const fileSetting = createParamRow(container, t2("componentFile"), true);
    const missingEl = container.createDiv("setting-item-description");
    missingEl.style.color = "var(--text-error)";
    missingEl.hide();
    let reloadBtn = null;
    const syncReload = () => {
      var _a;
      reloadBtn == null ? void 0 : reloadBtn.setDisabled(!((_a = block.compPath) != null ? _a : "").trim());
    };
    let checkToken = 0;
    const pathExists = async (path) => {
      try {
        if (app.vault.getAbstractFileByPath(path))
          return true;
        return await app.vault.adapter.exists(path);
      } catch (e) {
        return false;
      }
    };
    const refreshMissing = async () => {
      const path = normalizeComponentPath(block.compPath);
      const token = ++checkToken;
      if (!path) {
        missingEl.hide();
        missingEl.empty();
        return;
      }
      let exists = await pathExists(path);
      if (!exists && !path.includes("/")) {
        const resolved = resolveComponentPath(path, resolveComponentsFolder(app));
        if (resolved && resolved !== path)
          exists = await pathExists(resolved);
      }
      if (token !== checkToken)
        return;
      if (exists) {
        missingEl.hide();
        missingEl.empty();
        return;
      }
      missingEl.setText(`${t2("componentMissing")}: ${path}`);
      missingEl.show();
    };
    fileSetting.addText((text) => {
      var _a;
      text.setPlaceholder("workbench-components/example.js").setValue((_a = block.compPath) != null ? _a : "").onChange((value) => {
        var _a2;
        block.compPath = normalizeComponentPath(value);
        (_a2 = options.onChange) == null ? void 0 : _a2.call(options);
        syncReload();
        void refreshMissing();
      });
      new ComponentFileSuggest(app, text.inputEl, (path) => {
        var _a2;
        block.compPath = normalizeComponentPath(path);
        (_a2 = options.onChange) == null ? void 0 : _a2.call(options);
        syncReload();
        void refreshMissing();
      });
    });
    const reloadSetting = createParamRow(container, t2("componentReload"));
    reloadSetting.addButton((btn) => {
      reloadBtn = btn;
      btn.setButtonText(t2("componentReload")).onClick(() => {
        var _a;
        return (_a = options.onPreviewNow) == null ? void 0 : _a.call(options);
      });
    });
    syncReload();
    const hint = container.createDiv("setting-item-description");
    hint.setText(t2("componentPermission"));
    void refreshMissing();
  }
  if (block.type === "cascade") {
    renderCascadeSettings(container, app, block, t2, options.onChange);
  }
  if (block.type === "action") {
    renderActionSettings(container, app, block, lang, options.onChange);
  }
}
var CASCADE_SOURCE_DRAFT = /* @__PURE__ */ new WeakMap();
function renderCascadeSettings(container, app, block, t2, onChange) {
  if (!block.cascadeNotes) {
    block.cascadeNotes = [];
  }
  new import_obsidian9.Setting(container).setName(t2("cascadeNavWidth")).setDesc(t2("cascadeNavWidthDesc")).addText((txt) => {
    txt.inputEl.type = "number";
    txt.inputEl.min = "1";
    txt.setPlaceholder(String(DEFAULT_CASCADE_NAV_WIDTH)).setValue(block.cascadeNavWidth === null ? "" : String(block.cascadeNavWidth)).onChange((value) => {
      const trimmed = value.trim();
      const parsed = trimmed === "" ? Number.NaN : Number(trimmed);
      block.cascadeNavWidth = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null;
      onChange == null ? void 0 : onChange();
    });
  });
  const wrap = container.createDiv("workbench-cascade-editor");
  const header = wrap.createDiv("workbench-cascade-editor-title");
  header.textContent = t2("cascade");
  const list = wrap.createDiv("workbench-cascade-editor-list");
  let dragIndex = null;
  let dropIndex = null;
  let armedFromHandle = false;
  const clearIndicators = () => {
    for (const child of Array.from(list.children)) {
      child.classList.remove("is-drop-before", "is-drop-after");
    }
    dropIndex = null;
  };
  const clearRowClasses = () => {
    clearIndicators();
    armedFromHandle = false;
    for (const child of Array.from(list.children)) {
      child.classList.remove("is-dragging");
      child.draggable = false;
    }
  };
  const paintDropIndicator = () => {
    const rows = Array.from(list.children);
    for (const row of rows) {
      row.classList.remove("is-drop-before", "is-drop-after");
    }
    if (dropIndex === null || rows.length === 0)
      return;
    if (dropIndex < rows.length) {
      rows[dropIndex].classList.add("is-drop-before");
    } else {
      rows[rows.length - 1].classList.add("is-drop-after");
    }
  };
  const moveEntry = (from, to) => {
    const arr = block.cascadeNotes;
    if (from < 0 || from >= arr.length)
      return;
    let insertAt = to;
    if (from < insertAt)
      insertAt--;
    if (insertAt === from)
      return;
    const activeItem = arr[block.activeCascadeIndex];
    const [moved] = arr.splice(from, 1);
    arr.splice(insertAt, 0, moved);
    if (activeItem) {
      const idx = arr.indexOf(activeItem);
      if (idx >= 0)
        block.activeCascadeIndex = idx;
    }
    if (block.activeCascadeIndex >= arr.length) {
      block.activeCascadeIndex = Math.max(0, arr.length - 1);
    }
    onChange == null ? void 0 : onChange();
    renderList();
  };
  const renderList = () => {
    var _a;
    list.empty();
    for (let i = 0; i < block.cascadeNotes.length; i++) {
      const item = block.cascadeNotes[i];
      const source = item.path.trim() ? sourceOfRef(item.path) : (_a = CASCADE_SOURCE_DRAFT.get(item)) != null ? _a : "fixed";
      const row = list.createDiv("workbench-cascade-editor-row");
      row.draggable = false;
      const head = row.createDiv("workbench-cascade-editor-head");
      const handle = head.createSpan({ cls: "workbench-cascade-editor-handle" });
      (0, import_obsidian9.setIcon)(handle, "grip-vertical");
      handle.title = t2("dragToReorder");
      handle.addEventListener("mousedown", (e) => {
        if (e.button !== 0)
          return;
        armedFromHandle = true;
        row.draggable = true;
        const clearOnce = () => {
          window.removeEventListener("mouseup", clearOnce, true);
          armedFromHandle = false;
          row.draggable = false;
        };
        window.addEventListener("mouseup", clearOnce, true);
      });
      handle.addEventListener("mouseup", () => {
        armedFromHandle = false;
        row.draggable = false;
      });
      const sourceSegments = head.createDiv("workbench-block-type-segments is-label-fit");
      sourceSegments.setAttribute("role", "group");
      const sourceSegmentsList = [
        { value: "fixed", label: t2("noteSourceFixed") },
        { value: "dynamic", label: t2("noteSourceDynamic") },
        { value: "url", label: t2("noteSourceUrl") }
      ];
      const selectSource = (next) => {
        if (next === source)
          return;
        item.path = "";
        if (next === "fixed")
          CASCADE_SOURCE_DRAFT.delete(item);
        else
          CASCADE_SOURCE_DRAFT.set(item, next);
        onChange == null ? void 0 : onChange();
        renderList();
      };
      for (const segment of sourceSegmentsList) {
        const active = segment.value === source;
        const btn = sourceSegments.createEl("button", {
          cls: `workbench-block-type-segment${active ? " is-active" : ""}`,
          text: segment.label,
          attr: { type: "button", "aria-pressed": active ? "true" : "false" }
        });
        btn.addEventListener("click", () => selectSource(segment.value));
      }
      const delBtn = head.createEl("button", { cls: "clickable-icon workbench-cascade-delete" });
      delBtn.title = t2("delete");
      (0, import_obsidian9.setIcon)(delBtn, "trash-2");
      delBtn.addEventListener("click", () => {
        block.cascadeNotes.splice(i, 1);
        if (block.activeCascadeIndex >= block.cascadeNotes.length) {
          block.activeCascadeIndex = Math.max(0, block.cascadeNotes.length - 1);
        }
        onChange == null ? void 0 : onChange();
        renderList();
      });
      const body = row.createDiv("workbench-cascade-editor-body");
      const isUrl = source === "url";
      const isDynamic = source === "dynamic";
      const pathInput = body.createEl("input", {
        type: "text",
        cls: "workbench-cascade-editor-path",
        placeholder: isUrl ? t2("noteUrlPlaceholder") : isDynamic ? "{{date:YYYY}}/{{date:YYYY-MM-DD}}.md" : t2("notePathPlaceholder")
      });
      pathInput.value = isUrl ? item.path || "" : splitNoteRef(item.path || "").path;
      pathInput.addEventListener("input", () => {
        if (isUrl) {
          item.path = pathInput.value.trim();
          onChange == null ? void 0 : onChange();
          return;
        }
        const heading = splitNoteRef(item.path || "").heading;
        const path = pathInput.value.trim();
        item.path = path ? heading ? `${path}#${heading}` : path : "";
        onChange == null ? void 0 : onChange();
      });
      if (!isUrl && !isDynamic) {
        new FileSuggest(app, pathInput, (file) => {
          item.path = file.path;
          onChange == null ? void 0 : onChange();
          renderList();
        });
      }
      const labelInput = body.createEl("input", {
        type: "text",
        cls: "workbench-cascade-editor-label",
        placeholder: t2("cascadeLabelPlaceholder")
      });
      labelInput.value = item.label || "";
      labelInput.addEventListener("input", () => {
        item.label = labelInput.value;
        onChange == null ? void 0 : onChange();
      });
      row.addEventListener("dragstart", (e) => {
        if (!armedFromHandle) {
          e.preventDefault();
          return;
        }
        dragIndex = i;
        dropIndex = null;
        row.classList.add("is-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(i));
        }
      });
      row.addEventListener("dragover", (e) => {
        if (dragIndex === null)
          return;
        e.preventDefault();
        if (e.dataTransfer)
          e.dataTransfer.dropEffect = "move";
        const rect = row.getBoundingClientRect();
        const pos = e.clientY < rect.top + rect.height / 2 ? i : i + 1;
        if (pos !== dropIndex) {
          dropIndex = pos;
          paintDropIndicator();
        }
      });
      row.addEventListener("dragleave", (e) => {
        const next = e.relatedTarget;
        if (next && list.contains(next))
          return;
        clearIndicators();
      });
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        if (dragIndex === null)
          return;
        const rect = row.getBoundingClientRect();
        const to = e.clientY < rect.top + rect.height / 2 ? i : i + 1;
        const from = dragIndex;
        dragIndex = null;
        clearRowClasses();
        moveEntry(from, to);
      });
      row.addEventListener("dragend", () => {
        dragIndex = null;
        clearRowClasses();
      });
    }
  };
  renderList();
  const addBtn = wrap.createEl("button", { cls: "workbench-cascade-editor-add", text: "+ " + t2("addNote") });
  addBtn.addEventListener("click", () => {
    var _a, _b;
    block.cascadeNotes.push({ path: "", label: "" });
    onChange == null ? void 0 : onChange();
    renderList();
    (_b = (_a = list.lastElementChild) == null ? void 0 : _a.querySelector(".workbench-cascade-editor-path")) == null ? void 0 : _b.focus();
  });
}
var BlockSettingsModal = class extends import_obsidian9.Modal {
  constructor(app, configStore, page, block, defaultName, lang = "zh", onSaveCb, onDeleteCb, onPreviewCb, host) {
    super(app);
    /** 已加载过的其它 workbench 文件的页列表（切换所属文件时按需填充） */
    this.foreignPages = /* @__PURE__ */ new Map();
    /** 正在加载的文件，避免同一个文件被并发拉取两次 */
    this.loadingFiles = /* @__PURE__ */ new Set();
    this.structureState = { pendingPageId: null, pendingFilePath: null };
    /** 改动防抖：文字输入每敲一下都立即预览会把背景卡片刷爆 */
    this.previewTimer = null;
    /** 是否真的改过东西（没改就关窗不还原、不记撤销） */
    this.dirty = false;
    /** 是否点过保存（关窗时决定「保留」还是「还原快照」） */
    this.saved = false;
    /** 正在关闭：保存流程里的跨文件分支不要再次 close */
    this.closing = false;
    /** 当前标签页：参数多了以后一列滚到底不好找 */
    this.activeTab = "basic";
    /** 下一次重绘是否回到顶部（切标签页时为 true） */
    this.resetScrollOnRender = false;
    /** 移除 enableModalDrag 注册的监听；onClose 必调。 */
    this.dragCleanup = null;
    this.host = host;
    this.configStore = configStore;
    this.blockId = block.id;
    this.blockTitle = block.title;
    this.pageId = page.id;
    this.lang = lang;
    this.defaultName = defaultName;
    this.onSaveCb = onSaveCb;
    this.onDeleteCb = onDeleteCb;
    this.onPreviewCb = onPreviewCb;
    this.showTitle = block.showTitle === true;
    this.displayName = block.displayName || "";
    this.draft = new Block({ ...block });
    this.snapshot = new Block({ ...block });
    this.snapshotShowTitle = block.showTitle === true;
    this.snapshotDisplayName = block.displayName || "";
  }
  t(key) {
    return lookup(blockI18n, this.lang, key);
  }
  /**
   * 在当前模型里重新解析卡片：先按 id（正常路径，ConfigStore 会按标题复用 id），
   * 再按标题回退——页被重命名等情况下整页 id 会重建，此时标题是唯一还能对上的身份。
   * 都找不到说明这张卡已被外部改动删除，返回 null 让调用方拒绝提交。
   *
   * 标题回退有严格前提：**原 id 确实不存在**（走到这里就已经成立），且这个标题在
   * 整个模型里恰好只有一张卡。同名卡很常见（每页都有「待办」），随手命中另一张就会
   * 把草稿写进去再落盘，等于静默改坏别人的卡；有歧义时宁可返回 null，
   * 让调用方走既有的「卡片已消失」分支（notifyBlockGone），也不猜。
   */
  resolveLive() {
    const pages = [...this.configStore.getAllPages().values()];
    for (const page of pages) {
      const block = page.getBlockById(this.blockId);
      if (block)
        return { page, block };
    }
    let titled = null;
    for (const page of pages) {
      for (const block of page.blocks) {
        if (block.title !== this.blockTitle)
          continue;
        if (titled)
          return null;
        titled = { page, block };
      }
    }
    return titled;
  }
  /**
   * 把草稿的结构字段写回活卡。position/size 与 title 刻意不写：弹窗不负责布局，
   * 而活卡在弹窗打开期间可能被拖拽/缩放改过，写草稿会把那些改动回退掉。
   */
  applyFields(block, source, showTitle, displayName) {
    block.type = source.type;
    block.notes = [...source.notes];
    block.url = source.url;
    block.compPath = source.compPath;
    block.cascadeNotes = source.cascadeNotes.map((item) => ({ ...item }));
    block.orphaned = false;
    block.activeCascadeIndex = source.activeCascadeIndex;
    block.cascadeNavWidth = source.cascadeNavWidth;
    block.blockPadding = source.blockPadding;
    block.showTitle = showTitle === true;
    block.showBackground = source.showBackground;
    block.headerDecor = source.headerDecor;
    block.headerIcon = source.headerIcon;
    block.displayName = (displayName || "").trim();
    block.actions = source.type === "action" ? source.actions.map(cloneActionConfig) : [];
  }
  /** 活卡已不在模型里：提示并丢弃草稿，绝不假装保存成功。 */
  notifyBlockGone() {
    new import_obsidian9.Notice(this.lang === "zh" ? "\u8FD9\u5F20\u5361\u7247\u5DF2\u88AB\u5916\u90E8\u6539\u52A8\u66FF\u6362\uFF0C\u672C\u6B21\u7F16\u8F91\u672A\u4FDD\u5B58" : "This block was replaced by an external change; your edits were not saved");
  }
  /**
   * 建立一个设置分区。带 title 时渲染分区标题并画顶部分隔线；
   * 不带 title 的分区不画分隔线，与相邻无标题分区连成一组（弹窗顶部的卡片字段）。
   */
  createSection(parent, title) {
    const section = parent.createDiv("workbench-block-settings-section");
    if (title) {
      section.addClass("workbench-block-settings-section--titled");
      section.createEl("h4", {
        cls: "workbench-block-settings-section-title",
        text: title
      });
    } else {
      section.addClass("workbench-block-settings-section--untitled");
    }
    return section;
  }
  /** 任一参数变化：标记脏 + 防抖预览（文字输入用）。 */
  schedulePreview() {
    this.dirty = true;
    if (this.previewTimer !== null)
      clearTimeout(this.previewTimer);
    this.previewTimer = setTimeout(() => {
      this.previewTimer = null;
      this.preview();
    }, 250);
  }
  /** 立即预览（下拉、开关、分段控件这类离散改动）。 */
  previewNow() {
    this.dirty = true;
    this.preview();
  }
  /**
   * 把草稿写回活卡并让背后的卡片即时变化，**但不落盘**。
   * 这样「改参数立刻能看到效果」和「关窗不保存就还原」可以同时成立：
   * 磁盘上的内容仍然是打开弹窗之前的那一份。
   */
  preview() {
    if (this.previewTimer !== null) {
      clearTimeout(this.previewTimer);
      this.previewTimer = null;
    }
    if (!this.dirty)
      return;
    const live = this.resolveLive();
    if (!live)
      return;
    this.applyFields(live.block, this.draft, this.showTitle, this.displayName);
    this.onPreviewCb(this.blockId);
  }
  /** 保存：落盘（含换页 / 换文件）并关闭。 */
  save() {
    if (this.previewTimer !== null) {
      clearTimeout(this.previewTimer);
      this.previewTimer = null;
    }
    const live = this.resolveLive();
    if (!live) {
      this.notifyBlockGone();
      this.close();
      return;
    }
    this.applyFields(live.block, this.draft, this.showTitle, this.displayName);
    const targetFile = this.structureState.pendingFilePath;
    if (targetFile && targetFile !== this.configStore.filePath) {
      this.structureState.pendingFilePath = null;
      this.saved = true;
      this.host.moveToFile(live.page, live.block, targetFile, this.structureState.pendingPageId);
      this.close();
      return;
    }
    const targetPageId = this.structureState.pendingPageId;
    if (targetPageId && targetPageId !== live.page.id) {
      const target = this.configStore.getPageById(targetPageId);
      if (target) {
        live.page.removeBlock(live.block.id);
        target.addBlock(live.block);
      } else {
        new import_obsidian9.Notice(this.lang === "zh" ? "\u76EE\u6807\u9875\u9762\u5DF2\u88AB\u5916\u90E8\u6539\u52A8\u66FF\u6362\uFF0C\u672A\u79FB\u52A8\u5361\u7247" : "The target page was replaced by an external change; the block was not moved");
      }
    }
    this.saved = true;
    this.onSaveCb(this.blockId);
    this.close();
  }
  /** 没保存就关窗：把打开时的快照写回活卡（不落盘），卡片回到「最近保存结果」。 */
  restoreSnapshot() {
    if (!this.dirty)
      return;
    const live = this.resolveLive();
    if (!live)
      return;
    this.applyFields(live.block, this.snapshot, this.snapshotShowTitle, this.snapshotDisplayName);
    this.onPreviewCb(this.blockId);
  }
  onOpen() {
    this.modalEl.addClass("block-settings-modal");
    this.setTitle(this.t("blockSettings"));
    this.dragCleanup = enableModalDrag(this);
    this.renderContent();
    void this.host.refreshFiles().then(() => {
      if (this.activeTab === "basic" && this.modalEl.isConnected)
        this.renderContent();
    });
  }
  /** 重建弹窗内容（切换标签页 / 卡片类型会改变可见分组，因此整块重绘）。 */
  renderContent() {
    var _a;
    const { contentEl } = this;
    const previousBody = contentEl.querySelector(".workbench-block-settings-body");
    const scrollTop = this.resetScrollOnRender ? 0 : (_a = previousBody == null ? void 0 : previousBody.scrollTop) != null ? _a : 0;
    this.resetScrollOnRender = false;
    contentEl.empty();
    const typeBar = contentEl.createDiv("workbench-block-settings-section workbench-block-settings-typebar");
    renderBlockTypeSetting(typeBar, this.draft, (k) => this.t(k), () => {
      this.previewNow();
      if (!this.closing)
        this.renderContent();
    });
    const tabs = [
      { id: "basic", label: this.t("groupBasic") },
      { id: "content", label: this.t("groupContent") }
    ];
    const tabBar = contentEl.createDiv("workbench-block-settings-tabs");
    tabBar.setAttribute("role", "tablist");
    for (const tab of tabs) {
      const active = this.activeTab === tab.id;
      const btn = tabBar.createEl("button", {
        cls: `workbench-block-settings-tab${active ? " is-active" : ""}`,
        text: tab.label,
        attr: { type: "button", role: "tab", "aria-selected": active ? "true" : "false" }
      });
      btn.addEventListener("click", () => {
        if (this.activeTab === tab.id)
          return;
        this.activeTab = tab.id;
        this.resetScrollOnRender = true;
        this.renderContent();
      });
    }
    const body = contentEl.createDiv("workbench-block-settings-body");
    if (this.activeTab === "content")
      this.renderContentTab(body);
    else
      this.renderBasicTab(body);
    const btnDiv = contentEl.createDiv({ cls: "modal-button-container" });
    const deleteBtn = btnDiv.createEl("button", { text: this.t("delete"), cls: "block-settings-delete" });
    deleteBtn.addEventListener("click", () => {
      if (!window.confirm(this.t("deleteConfirm")))
        return;
      const live = this.resolveLive();
      if (!live) {
        this.notifyBlockGone();
        this.close();
        return;
      }
      this.onDeleteCb(live.page, live.block);
      this.close();
    });
    const saveBtn = btnDiv.createEl("button", { text: this.t("save"), cls: "mod-cta" });
    saveBtn.addEventListener("click", () => {
      this.save();
    });
    body.scrollTop = scrollTop;
  }
  /** 基础页：卡片标题 → 所属文件 → 所属导航 → 背景 / 装饰 / 内距（草稿式，保存时才提交）。 */
  renderBasicTab(body) {
    var _a, _b, _c, _d;
    const section = this.createSection(body);
    this.renderNameTitleRow(section);
    const currentPath = this.configStore.filePath;
    const currentPageId = (_b = (_a = this.resolveLive()) == null ? void 0 : _a.page.id) != null ? _b : this.pageId;
    const files = this.host.workbenchFiles();
    const selectedFile = (_c = this.structureState.pendingFilePath) != null ? _c : currentPath;
    new import_obsidian9.Setting(section).setName(this.t("belongsToFile")).addDropdown((dd) => {
      for (const file of files)
        dd.addOption(file.path, file.label);
      if (!files.some((file) => file.path === currentPath))
        dd.addOption(currentPath, currentPath);
      dd.setValue(selectedFile);
      dd.onChange((path) => {
        this.structureState.pendingFilePath = path === currentPath ? null : path;
        this.structureState.pendingPageId = null;
        void this.loadForeignPages(path).then(() => {
          if (!this.closing && this.activeTab === "basic")
            this.renderContent();
        });
      });
    });
    const pages = selectedFile === currentPath ? this.configStore.getNavItems().map((item) => ({ id: item.pageId, name: item.name })) : (_d = this.foreignPages.get(selectedFile)) != null ? _d : null;
    const navSetting = new import_obsidian9.Setting(section).setName(this.t("belongsTo"));
    if (!pages) {
      navSetting.addDropdown((dd) => dd.addOption("", this.t("loadingPages")).setDisabled(true));
      void this.loadForeignPages(selectedFile).then(() => {
        if (!this.closing && this.activeTab === "basic")
          this.renderContent();
      });
    } else {
      navSetting.addDropdown((dd) => {
        var _a2;
        for (const page of pages)
          dd.addOption(page.id, page.name);
        if (pages.length === 0)
          dd.addOption("", this.t("noPagesInFile"));
        dd.setValue((_a2 = this.structureState.pendingPageId) != null ? _a2 : currentPageId);
        dd.onChange((targetId) => {
          this.structureState.pendingPageId = targetId && targetId !== currentPageId ? targetId : null;
        });
      });
    }
    this.renderStyleSettings(section);
  }
  /** 按需加载另一个 workbench 文件的页列表（只拉一次；失败也缓存成空，避免反复重试）。 */
  async loadForeignPages(path) {
    const currentPath = this.configStore.filePath;
    if (!path || path === currentPath)
      return;
    if (this.foreignPages.has(path) || this.loadingFiles.has(path))
      return;
    this.loadingFiles.add(path);
    try {
      this.foreignPages.set(path, await this.host.loadPages(path));
    } catch (e) {
      this.foreignPages.set(path, []);
    } finally {
      this.loadingFiles.delete(path);
    }
  }
  /** 内容页：随类型变化的引用字段（笔记卡的来源 + 文件路径 + 章节 / 级联列表 / 按钮）。 */
  renderContentTab(body) {
    const section = this.createSection(body);
    renderBlockContentSettings(
      section,
      this.app,
      this.draft,
      this.configStore,
      this.lang,
      (k) => this.t(k),
      { onChange: () => this.schedulePreview(), onPreviewNow: () => this.previewNow() }
    );
  }
  /**
   * 卡片标题行：左边标签「卡片标题」（就是普通参数行标签，不是小号次级色说明），
   * 右侧依次是输入框（吃掉剩余宽度）、标题栏开关。开关贴在控件列末尾，
   * 不另起标签列——所以这里不再建第二个 Setting，而是直接往同一行的 controlEl 里追加。
   * 基础页第一行（在所属文件之前）。
   *
   * 不走 createParamRow()：那会把行标成 .workbench-param-row，标签被压成
   * 小号 + 次级色；这一行要和「所属文件 / 所属导航 / 背景 / 装饰 / 内距」同款，
   * 用 Setting 自带的普通 .setting-item-name。
   */
  renderNameTitleRow(section) {
    const titleRow = new import_obsidian9.Setting(section).setName(this.t("showTitle")).setClass("workbench-name-title-row");
    titleRow.addText((text) => text.setPlaceholder(this.defaultName || this.t("blockNamePlaceholder")).setValue(this.displayName).onChange((value) => {
      this.displayName = value;
      this.schedulePreview();
    }));
    titleRow.addToggle((toggle) => toggle.setValue(this.showTitle).onChange((value) => {
      this.showTitle = value;
      this.previewNow();
    }));
  }
  /** 外观参数：卡片背景 / 标题装饰 / 内距（标题行单独渲染，见 renderNameTitleRow）。 */
  renderStyleSettings(styleSection) {
    new import_obsidian9.Setting(styleSection).setName(this.t("showBackground")).setDesc(this.t("showBackgroundDesc")).addToggle((toggle) => toggle.setValue(this.draft.showBackground !== false).onChange((value) => {
      this.draft.showBackground = value;
      this.previewNow();
    }));
    new import_obsidian9.Setting(styleSection).setName(this.t("blockHeaderDecor")).setDesc(this.t("blockHeaderDecorDesc")).addDropdown((dd) => {
      for (const opt of HEADER_DECOR_OPTIONS)
        dd.addOption(opt.value, this.t(opt.labelKey));
      dd.setValue(this.draft.headerDecor);
      dd.onChange((v) => {
        this.draft.headerDecor = normalizeBlockHeaderDecor(v);
        this.previewNow();
        if (!this.closing)
          this.renderContent();
      });
    });
    if (this.draft.headerDecor === "icon") {
      const iconSetting = new import_obsidian9.Setting(styleSection).setName(this.t("blockHeaderIcon"));
      const swatch = iconSetting.controlEl.createSpan("workbench-theme-icon-preview");
      const refreshSwatch = () => {
        swatch.empty();
        const id = this.draft.headerIcon.trim();
        if (id && knownIconIds().has(id))
          (0, import_obsidian9.setIcon)(swatch, id);
      };
      iconSetting.addButton((btn) => btn.setButtonText(this.t("chooseIcon")).onClick(() => {
        new IconPickerModal(this.app, this.lang, {
          current: this.draft.headerIcon,
          onChoose: (id) => {
            this.draft.headerIcon = id;
            refreshSwatch();
          }
        }).open();
      }));
      iconSetting.addExtraButton((btn) => btn.setIcon("x").setTooltip(this.t("clearIcon")).onClick(() => {
        this.draft.headerIcon = "";
        refreshSwatch();
      }));
      refreshSwatch();
    }
    new import_obsidian9.Setting(styleSection).setName(this.t("blockPadding")).setDesc(this.t("blockPaddingDesc")).addText((text) => {
      text.inputEl.type = "number";
      text.inputEl.min = "0";
      text.inputEl.max = "48";
      text.setPlaceholder(String(DEFAULT_BLOCK_PAD)).setValue(this.draft.blockPadding === null ? "" : String(this.draft.blockPadding)).onChange((value) => {
        const trimmed = value.trim();
        const parsed = trimmed === "" ? Number.NaN : Number(trimmed);
        this.draft.blockPadding = Number.isFinite(parsed) && parsed >= 0 && parsed <= 48 ? Math.round(parsed) : null;
        this.schedulePreview();
      });
    });
  }
  onClose() {
    var _a;
    if (this.previewTimer !== null) {
      clearTimeout(this.previewTimer);
      this.previewTimer = null;
    }
    this.closing = true;
    if (!this.saved)
      this.restoreSnapshot();
    (_a = this.dragCleanup) == null ? void 0 : _a.call(this);
    this.dragCleanup = null;
    this.contentEl.empty();
  }
};
var ACTION_EDITOR_STATE = /* @__PURE__ */ new WeakMap();
var NOTE_SOURCE_DRAFT = /* @__PURE__ */ new WeakMap();
function collapsedFolders(block) {
  let state = ACTION_EDITOR_STATE.get(block);
  if (!state) {
    state = { collapsed: /* @__PURE__ */ new Set() };
    ACTION_EDITOR_STATE.set(block, state);
  }
  return state.collapsed;
}
function iconForeground(hex) {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((ch) => ch + ch).join("") : raw.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (![r, g, b].every(Number.isFinite))
    return "";
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#1e1e1e" : "#ffffff";
}
function applyIconBackground(el, color) {
  if (color) {
    el.style.backgroundColor = color;
    el.style.borderColor = "transparent";
    el.style.color = iconForeground(color);
    return;
  }
  el.style.removeProperty("background-color");
  el.style.removeProperty("border-color");
  el.style.removeProperty("color");
}
function paintActionEntryIcon(el, app, entry) {
  applyActionIcon(el, app, entry.icon, entry.iconColor);
  applyIconBackground(el, entry.iconBg);
  if (entry.iconColor)
    el.style.color = entry.iconColor;
}
var POPOVER_MIN_VISIBLE = 48;
var activeActionPopover = null;
function closeActionPopover() {
  if (!activeActionPopover)
    return;
  activeActionPopover.dispose();
  activeActionPopover = null;
}
function openEntryPopover(anchor, title, build, host) {
  closeActionPopover();
  const el = host.createDiv("workbench-action-popover");
  const header = el.createDiv("workbench-action-popover-header");
  header.createDiv({ cls: "workbench-action-popover-title", text: title });
  const closeBtn = header.createEl("button", { cls: "clickable-icon workbench-action-popover-close" });
  (0, import_obsidian9.setIcon)(closeBtn, "x");
  closeBtn.addEventListener("click", () => closeActionPopover());
  const body = el.createDiv("workbench-action-popover-body");
  build(body);
  const rect = anchor.getBoundingClientRect();
  const hostRect = host.getBoundingClientRect();
  const transform = window.getComputedStyle(host).transform;
  let dx = 0;
  let dy = 0;
  if (transform && transform !== "none") {
    try {
      const matrix = new DOMMatrixReadOnly(transform);
      dx = matrix.m41;
      dy = matrix.m42;
    } catch (e) {
    }
  }
  const shifted = transform && transform !== "none";
  const baseLeft = shifted ? rect.left - hostRect.left + dx : rect.left;
  const baseTop = shifted ? rect.bottom - hostRect.top + dy : rect.bottom;
  const width = el.offsetWidth;
  const viewportW = shifted ? window.innerWidth - hostRect.left + dx : window.innerWidth;
  const viewportH = shifted ? window.innerHeight - hostRect.top + dy : window.innerHeight;
  const clampLeft = (v) => Math.min(Math.max(8, v), Math.max(8, viewportW - width - 12));
  const clampTop = (v) => Math.min(Math.max(4, v), Math.max(4, viewportH - POPOVER_MIN_VISIBLE));
  let posLeft = clampLeft(baseLeft);
  let posTop = clampTop(baseTop + 6);
  const applyPos = () => {
    el.style.left = `${Math.round(posLeft)}px`;
    el.style.top = `${Math.round(posTop)}px`;
  };
  applyPos();
  let dragSession = null;
  let detachDrag = null;
  let moved = false;
  const endDrag = (pointerId) => {
    if (!dragSession)
      return;
    if (pointerId !== void 0 && pointerId !== dragSession.pointerId)
      return;
    dragSession = null;
    el.classList.remove("is-dragging");
    detachDrag == null ? void 0 : detachDrag();
    detachDrag = null;
  };
  header.addEventListener("pointerdown", (e) => {
    var _a;
    if (e.button !== 0)
      return;
    const target = e.target;
    if (target == null ? void 0 : target.closest("button"))
      return;
    e.preventDefault();
    dragSession = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseLeft: posLeft,
      baseTop: posTop
    };
    moved = false;
    el.classList.add("is-dragging");
    const win = (_a = el.win) != null ? _a : window;
    const onMove = (ev) => {
      if (!dragSession || ev.pointerId !== dragSession.pointerId)
        return;
      const nextLeft = clampLeft(dragSession.baseLeft + (ev.clientX - dragSession.startX));
      const nextTop = clampTop(dragSession.baseTop + (ev.clientY - dragSession.startY));
      if (nextLeft !== posLeft || nextTop !== posTop)
        moved = true;
      posLeft = nextLeft;
      posTop = nextTop;
      applyPos();
    };
    const onUp = (ev) => endDrag(ev.pointerId);
    win.addEventListener("pointermove", onMove);
    win.addEventListener("pointerup", onUp);
    win.addEventListener("pointercancel", onUp);
    detachDrag = () => {
      win.removeEventListener("pointermove", onMove);
      win.removeEventListener("pointerup", onUp);
      win.removeEventListener("pointercancel", onUp);
    };
  });
  header.addEventListener("click", (e) => {
    if (!moved)
      return;
    moved = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);
  const onDown = (e) => {
    const target = e.target;
    if (target && el.contains(target))
      return;
    if (target == null ? void 0 : target.closest(".suggestion-container"))
      return;
    closeActionPopover();
  };
  const onKey = (e) => {
    if (e.key === "Escape")
      closeActionPopover();
  };
  const onScroll = () => closeActionPopover();
  document.addEventListener("mousedown", onDown, true);
  document.addEventListener("keydown", onKey, true);
  window.addEventListener("scroll", onScroll, true);
  window.addEventListener("resize", onScroll, true);
  activeActionPopover = {
    el,
    dispose: () => {
      endDrag();
      document.removeEventListener("mousedown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll, true);
      el.remove();
    }
  };
}
function lastChildIndex(items, folderId) {
  let last = items.findIndex((item) => item.id === folderId);
  for (let i = last + 1; i < items.length; i++) {
    const item = items[i];
    if (item.kind === "folder")
      break;
    if (item.folder === folderId)
      last = i;
  }
  return last;
}
function renderActionSettings(container, app, block, lang, onChange) {
  if (!block.actions)
    block.actions = [];
  const ta = (key) => lookup(actionI18n, lang, key);
  const collapsed = collapsedFolders(block);
  const commit = () => onChange == null ? void 0 : onChange();
  closeActionPopover();
  const rebuild = () => {
    container.empty();
    renderActionSettings(container, app, block, lang, onChange);
  };
  const wrap = container.createDiv("workbench-action-editor");
  const list = wrap.createDiv("workbench-action-list");
  let dragId = null;
  let armed = false;
  let dropTarget = null;
  const clearDropMarks = () => {
    list.querySelectorAll(".drop-before, .drop-after").forEach((el) => {
      el.classList.remove("drop-before", "drop-after");
    });
  };
  const removeEntry = (entry) => {
    if (entry.kind === "folder") {
      for (const item of block.actions)
        if (item.folder === entry.id)
          item.folder = "";
    }
    block.actions = block.actions.filter((item) => item.id !== entry.id);
    commit();
    rebuild();
  };
  const duplicateEntry = (entry) => {
    const items = [...block.actions];
    const copy = cloneActionConfig(entry);
    copy.id = newActionId();
    if (copy.label)
      copy.label = `${copy.label} ${ta("copySuffix")}`;
    const inserted = [copy];
    let end = items.findIndex((item) => item.id === entry.id) + 1;
    if (entry.kind === "folder") {
      for (const child of block.actions) {
        if (child.kind === "folder" || child.folder !== entry.id)
          continue;
        const childCopy = cloneActionConfig(child);
        childCopy.id = newActionId();
        childCopy.folder = copy.id;
        inserted.push(childCopy);
      }
      while (end < items.length && items[end].kind !== "folder" && items[end].folder === entry.id)
        end++;
      copy.folder = "";
    }
    items.splice(Math.max(0, end), 0, ...inserted);
    block.actions = normalizeActionList(items);
    commit();
    rebuild();
  };
  const applyDrop = () => {
    if (!dragId || !dropTarget)
      return;
    const items = [...block.actions];
    const dragIndex = items.findIndex((item) => item.id === dragId);
    const dragged = items[dragIndex];
    const target = items.find((item) => item.id === dropTarget.id);
    if (!dragged || !target || dragged.id === target.id)
      return;
    if (dragged.kind === "folder" && target.folder === dragged.id)
      return;
    items.splice(dragIndex, 1);
    const targetIndex = items.findIndex((item) => item.id === target.id);
    const after = dropTarget.after;
    let insertAt = targetIndex + 1;
    if (target.kind === "folder") {
      if (dragged.kind === "folder") {
        dragged.folder = "";
        insertAt = targetIndex + (after ? 1 : 0);
      } else {
        dragged.folder = target.id;
        insertAt = lastChildIndex(items, target.id) + 1;
      }
    } else if (dragged.kind === "folder") {
      dragged.folder = "";
      insertAt = target.folder ? lastChildIndex(items, target.folder) + 1 : targetIndex + (after ? 1 : 0);
    } else {
      dragged.folder = target.folder;
      insertAt = targetIndex + (after ? 1 : 0);
    }
    items.splice(Math.max(0, Math.min(insertAt, items.length)), 0, dragged);
    block.actions = normalizeActionList(items);
    commit();
    rebuild();
  };
  const bindDrag = (row, entry) => {
    row.draggable = false;
    row.addEventListener("dragstart", (e) => {
      var _a;
      if (!armed) {
        e.preventDefault();
        return;
      }
      dragId = entry.id;
      row.classList.add("is-dragging");
      (_a = e.dataTransfer) == null ? void 0 : _a.setData("text/plain", entry.id);
      if (e.dataTransfer)
        e.dataTransfer.effectAllowed = "move";
    });
    row.addEventListener("dragend", () => {
      armed = false;
      row.draggable = false;
      dragId = null;
      dropTarget = null;
      row.classList.remove("is-dragging");
      clearDropMarks();
    });
    row.addEventListener("dragover", (e) => {
      if (!dragId || dragId === entry.id)
        return;
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer)
        e.dataTransfer.dropEffect = "move";
      const rect = row.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      if ((dropTarget == null ? void 0 : dropTarget.id) === entry.id && dropTarget.after === after)
        return;
      clearDropMarks();
      row.classList.add(after ? "drop-after" : "drop-before");
      dropTarget = { id: entry.id, after };
    });
    row.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      applyDrop();
    });
  };
  const openSettings = (entry, anchor) => {
    var _a;
    const title = entry.kind === "folder" ? ta("folderSettings") : ta("buttonSettings");
    const host = (_a = container.closest(".modal")) != null ? _a : document.body;
    openEntryPopover(anchor, title, (el) => {
      const rowIconEl = anchor.querySelector(".workbench-action-row-icon");
      const rowLabelEl = anchor.querySelector(".workbench-action-row-label");
      const syncRowIcon = () => {
        if (!rowIconEl)
          return;
        paintActionEntryIcon(rowIconEl, app, entry);
      };
      const syncRowLabel = () => {
        if (!rowLabelEl)
          return;
        rowLabelEl.textContent = entry.label || (entry.kind === "folder" ? ta("untitledFolder") : ta("unnamed"));
      };
      let iconTextComponent = null;
      const build = () => {
        el.empty();
        const titleRow = createParamRow(el, entry.kind === "folder" ? ta("folderName") : ta("label"), true);
        const head = titleRow.controlEl.createDiv("workbench-action-title-control");
        const iconBtn = head.createEl("button", { cls: "clickable-icon workbench-action-popover-icon" });
        paintActionEntryIcon(iconBtn, app, entry);
        iconBtn.addEventListener("click", () => {
          new IconPickerModal(app, lang, {
            current: entry.icon,
            onChoose: (id) => {
              entry.icon = id;
              iconTextComponent == null ? void 0 : iconTextComponent.setValue(id);
              paintActionEntryIcon(iconBtn, app, entry);
              syncRowIcon();
              commit();
            }
          }).open();
        });
        const labelInput = head.createEl("input", {
          type: "text",
          cls: "workbench-action-popover-label",
          placeholder: entry.kind === "folder" ? ta("folderNamePlaceholder") : ta("labelPlaceholder")
        });
        labelInput.value = entry.label;
        labelInput.addEventListener("input", () => {
          entry.label = labelInput.value;
          syncRowLabel();
          commit();
        });
        const iconRow = createParamRow(el, ta("icon"), true);
        iconRow.addText((text) => {
          iconTextComponent = text;
          text.setPlaceholder(ta("iconPlaceholder")).setValue(entry.icon).onChange((value) => {
            entry.icon = value.trim();
            paintActionEntryIcon(iconBtn, app, entry);
            syncRowIcon();
            commit();
          });
        });
        const tintRow = createParamRow(el, ta("iconColor"));
        const tintInput = tintRow.controlEl.createEl("input", { type: "color", cls: "workbench-action-color" });
        tintInput.value = entry.iconColor || "#f59e0b";
        tintInput.addEventListener("input", () => {
          entry.iconColor = tintInput.value;
          paintActionEntryIcon(iconBtn, app, entry);
          syncRowIcon();
          commit();
        });
        tintRow.addExtraButton((btn) => btn.setIcon("x").setTooltip(ta("iconColorClear")).onClick(() => {
          entry.iconColor = "";
          paintActionEntryIcon(iconBtn, app, entry);
          syncRowIcon();
          commit();
        }));
        const bgRow = createParamRow(el, ta("iconBg"));
        const colorInput = bgRow.controlEl.createEl("input", { type: "color", cls: "workbench-action-color" });
        colorInput.value = entry.iconBg || "#6b7280";
        colorInput.addEventListener("input", () => {
          entry.iconBg = colorInput.value;
          paintActionEntryIcon(iconBtn, app, entry);
          syncRowIcon();
          commit();
        });
        bgRow.addExtraButton((btn) => btn.setIcon("x").setTooltip(ta("iconBgClear")).onClick(() => {
          entry.iconBg = "";
          paintActionEntryIcon(iconBtn, app, entry);
          syncRowIcon();
          commit();
        }));
        if (entry.kind === "folder")
          return;
        createParamRow(el, ta("run")).addDropdown((dd) => {
          for (const kind of ACTION_RUN_KINDS)
            dd.addOption(kind, ta(`run_${kind}`));
          dd.setValue(entry.run);
          dd.onChange((value) => {
            entry.run = value;
            commit();
            build();
          });
        });
        if (entry.run === "command") {
          let textComponent = null;
          const row = createParamRow(el, ta("target"), true);
          row.settingEl.addClass("workbench-stacked-row");
          row.addText((text) => {
            textComponent = text;
            text.setPlaceholder(ta("targetCommand")).setValue(entry.target).onChange((value) => {
              entry.target = value;
              commit();
            });
          });
          row.addButton((btn) => btn.setButtonText(ta("targetCommandPick")).onClick(() => {
            new CommandPickerModal(app, lang, (command) => {
              entry.target = command.id;
              textComponent == null ? void 0 : textComponent.setValue(command.id);
              if (!entry.label.trim()) {
                entry.label = command.name;
                labelInput.value = command.name;
                syncRowLabel();
              }
              commit();
            }).open();
          }));
          return;
        }
        const linkRow = createParamRow(el, ta("target"), true);
        linkRow.settingEl.addClass("workbench-stacked-row");
        linkRow.addText((text) => {
          text.setPlaceholder(ta("targetLink")).setValue(entry.target).onChange((value) => {
            entry.target = value;
            commit();
          });
          new FileSuggest(app, text.inputEl, (file) => {
            entry.target = file.path;
            text.setValue(file.path);
            commit();
          });
        });
      };
      build();
    }, host);
  };
  const addRow = (entry, depth) => {
    const row = list.createDiv(`workbench-action-row${depth === 1 ? " is-child" : ""}${entry.kind === "folder" ? " is-folder" : ""}`);
    row.dataset.entryId = entry.id;
    const grip = row.createSpan({ cls: "workbench-action-grip" });
    (0, import_obsidian9.setIcon)(grip, "grip-vertical");
    grip.addEventListener("mousedown", () => {
      armed = true;
      row.draggable = true;
    });
    grip.addEventListener("mouseup", () => {
      armed = false;
      row.draggable = false;
    });
    bindDrag(row, entry);
    const main = row.createDiv("workbench-action-row-main");
    if (entry.kind === "folder") {
      const chevron = main.createEl("button", { cls: "clickable-icon workbench-action-chevron" });
      (0, import_obsidian9.setIcon)(chevron, collapsed.has(entry.id) ? "chevron-right" : "chevron-down");
      chevron.addEventListener("click", (e) => {
        e.stopPropagation();
        if (collapsed.has(entry.id))
          collapsed.delete(entry.id);
        else
          collapsed.add(entry.id);
        rebuild();
      });
    } else {
      main.createSpan({ cls: "workbench-action-chevron-spacer" });
    }
    const iconEl = main.createSpan({ cls: "workbench-action-row-icon" });
    paintActionEntryIcon(iconEl, app, entry);
    main.createSpan({
      cls: "workbench-action-row-label",
      text: entry.label || (entry.kind === "folder" ? ta("untitledFolder") : ta("unnamed"))
    });
    if (entry.kind === "folder" && collapsed.has(entry.id)) {
      const count = block.actions.filter((item) => item.folder === entry.id).length;
      main.createSpan({ cls: "workbench-action-count", text: String(count) });
    }
    const actions = main.createDiv("workbench-action-row-actions");
    const gear = actions.createEl("button", { cls: "clickable-icon" });
    gear.title = ta("settings");
    (0, import_obsidian9.setIcon)(gear, "settings");
    gear.addEventListener("click", (e) => {
      e.stopPropagation();
      openSettings(entry, row);
    });
    const copy = actions.createEl("button", { cls: "clickable-icon" });
    copy.title = ta("copy");
    (0, import_obsidian9.setIcon)(copy, "copy");
    copy.addEventListener("click", (e) => {
      e.stopPropagation();
      duplicateEntry(entry);
    });
    const del = actions.createEl("button", { cls: "clickable-icon workbench-action-delete" });
    del.title = ta("deleteButton");
    (0, import_obsidian9.setIcon)(del, "trash-2");
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      removeEntry(entry);
    });
    if (entry.kind === "folder" && !collapsed.has(entry.id)) {
      for (const child of block.actions) {
        if (child.kind === "folder" || child.folder !== entry.id)
          continue;
        addRow(child, 1);
      }
    }
  };
  const folderIds = new Set(block.actions.filter((item) => item.kind === "folder").map((item) => item.id));
  for (const entry of block.actions) {
    if (entry.kind === "folder")
      addRow(entry, 0);
    else if (!entry.folder || !folderIds.has(entry.folder))
      addRow(entry, 0);
  }
  list.addEventListener("dragover", (e) => {
    if (!dragId)
      return;
    e.preventDefault();
    dropTarget = null;
    clearDropMarks();
  });
  list.addEventListener("drop", (e) => {
    if (!dragId)
      return;
    e.preventDefault();
    const items = [...block.actions];
    const dragIndex = items.findIndex((item) => item.id === dragId);
    const dragged = items[dragIndex];
    if (!dragged)
      return;
    items.splice(dragIndex, 1);
    if (dragged.kind !== "folder")
      dragged.folder = "";
    items.push(dragged);
    block.actions = normalizeActionList(items);
    commit();
    rebuild();
  });
  const footer = wrap.createDiv("workbench-action-footer");
  const addFolderBtn = footer.createEl("button", { text: ta("addFolder") });
  addFolderBtn.addEventListener("click", () => {
    if (block.actions.length >= MAX_ACTIONS_PER_BLOCK)
      return;
    block.actions.push(createDefaultFolder());
    commit();
    rebuild();
  });
  const addBtn = footer.createEl("button", { cls: "mod-cta", text: ta("addButton") });
  addBtn.addEventListener("click", () => {
    if (block.actions.length >= MAX_ACTIONS_PER_BLOCK)
      return;
    block.actions.push(createDefaultAction());
    commit();
    rebuild();
  });
}

// src/modals/WorkbenchThemeModal.ts
var import_obsidian12 = require("obsidian");

// src/models/workbenchTheme.ts
var DEFAULT_WORKBENCH_THEME = {
  accent: "obsidian",
  surface: "obsidian",
  surfaceBg: "",
  panelBg: "",
  panelAltBg: "",
  borderColor: "",
  borderFill: 100,
  text: "",
  textMuted: "",
  radius: "sm",
  border: "thin",
  pagePad: 16,
  density: 8,
  blockTitleFill: 100,
  blockFill: 100,
  blockBlur: 0,
  cardTexture: "none",
  blockTitleTexture: "none",
  nodeLabelOn: false,
  nodeLabelOpacity: 32,
  scrollbarThumb: "",
  scrollbarThumbFill: 100,
  scrollbarWidth: 4,
  scrollbarTrack: "",
  scrollbarTrackFill: 0,
  scrollbarShape: "follow",
  fontUi: "",
  fontBody: "",
  titleScale: 100,
  titleWeight: 700,
  labelTracking: 0,
  uppercaseLabels: false,
  glow: "",
  glowOn: false,
  glowMotion: "flow",
  texture: "none",
  frame: "none",
  frameMotion: "telemetry",
  decor: "none",
  navStyle: "tabs",
  navAlign: "left",
  navTexture: "none",
  navBg: "",
  navFill: 100,
  navBlur: 0,
  navText: "",
  navBrand: "",
  navMeta: "",
  navHeight: 0,
  pageOverlay: "",
  pageOverlayFill: 0
};
function isDefaultWorkbenchTheme(cfg) {
  return workbenchThemesEqual(cfg, DEFAULT_WORKBENCH_THEME);
}
function workbenchThemesEqual(a, b) {
  if (!a || !b)
    return a === b;
  return Object.keys(DEFAULT_WORKBENCH_THEME).every((key) => a[key] === b[key]);
}
var LEGACY_TACTICAL_OPS_GLOW = "#58e7ad";
var LEGACY_TACTICAL_OPS_SCROLLBAR = "#69d9a7";
var LEGACY_TACTICAL_OPS_BORDER = "#7b9083";
function normalizeWorkbenchTheme(input) {
  var _a, _b, _c;
  const raw = input && typeof input === "object" ? input : {};
  const glow = normalizeColorAxis(raw.glow);
  const scrollbarThumb = normalizeColorAxis(raw.scrollbarThumb);
  const borderColor = normalizeColorAxis(raw.borderColor);
  const tacticalOps = raw.skin === "tactical-ops";
  const legacyTacticalOps = tacticalOps && borderColor.toLowerCase() === LEGACY_TACTICAL_OPS_BORDER && scrollbarThumb.toLowerCase() === LEGACY_TACTICAL_OPS_SCROLLBAR && glow.toLowerCase() === LEGACY_TACTICAL_OPS_GLOW;
  return {
    accent: normalizeAccent(raw.accent),
    surface: pick(raw.surface, SURFACES, DEFAULT_WORKBENCH_THEME.surface),
    surfaceBg: normalizeColorAxis(raw.surfaceBg),
    panelBg: normalizeColorAxis(raw.panelBg),
    panelAltBg: normalizeColorAxis(raw.panelAltBg),
    borderColor: legacyTacticalOps ? "" : borderColor,
    borderFill: normalizePercent(raw.borderFill, DEFAULT_WORKBENCH_THEME.borderFill),
    text: normalizeColorAxis(raw.text),
    textMuted: normalizeColorAxis(raw.textMuted),
    radius: pick(raw.radius, RADII, DEFAULT_WORKBENCH_THEME.radius),
    border: pick(mapLegacy(raw.border, BORDER_ALIASES), BORDERS, DEFAULT_WORKBENCH_THEME.border),
    pagePad: normalizePagePad(raw.pagePad),
    density: normalizeDensity(raw.density),
    blockTitleFill: normalizeBlockTitleFill((_a = raw.blockTitleFill) != null ? _a : raw.cardTitleFill),
    blockFill: normalizeBlockFill((_b = raw.blockFill) != null ? _b : raw.cardFill),
    blockBlur: normalizeBlockBlur(raw.blockBlur),
    cardTexture: pick(raw.cardTexture, CARD_TEXTURES, DEFAULT_WORKBENCH_THEME.cardTexture),
    blockTitleTexture: pick(raw.blockTitleTexture, CARD_TEXTURES, DEFAULT_WORKBENCH_THEME.blockTitleTexture),
    // 旧战术行动配置没有这个开关；缺省时保持原来的 NODE 编号可见。
    nodeLabelOn: raw.nodeLabelOn === void 0 ? tacticalOps : raw.nodeLabelOn === true || raw.nodeLabelOn === "true",
    nodeLabelOpacity: normalizePercent(raw.nodeLabelOpacity, DEFAULT_WORKBENCH_THEME.nodeLabelOpacity),
    scrollbarThumb: legacyTacticalOps ? "" : scrollbarThumb,
    scrollbarThumbFill: normalizePercent(raw.scrollbarThumbFill, DEFAULT_WORKBENCH_THEME.scrollbarThumbFill),
    scrollbarWidth: normalizeScrollbarWidth(raw.scrollbarWidth),
    scrollbarTrack: normalizeColorAxis(raw.scrollbarTrack),
    // 旧开关迁移成不透明度：旧文件显式显示轨道时保留 100%，否则落到新的 0%。
    scrollbarTrackFill: normalizePercent(
      (_c = raw.scrollbarTrackFill) != null ? _c : raw.scrollbarTrackShow === true ? 100 : void 0,
      DEFAULT_WORKBENCH_THEME.scrollbarTrackFill
    ),
    scrollbarShape: pick(raw.scrollbarShape, SCROLLBAR_SHAPES, DEFAULT_WORKBENCH_THEME.scrollbarShape),
    fontUi: normalizeFontStack(raw.fontUi),
    fontBody: normalizeFontStack(raw.fontBody),
    titleScale: normalizeRangedInt(raw.titleScale, DEFAULT_WORKBENCH_THEME.titleScale, 80, 150),
    titleWeight: normalizeTitleWeight(raw.titleWeight),
    labelTracking: normalizeRangedInt(raw.labelTracking, DEFAULT_WORKBENCH_THEME.labelTracking, 0, 30),
    uppercaseLabels: raw.uppercaseLabels === true || raw.uppercaseLabels === "true",
    glow: legacyTacticalOps ? "" : glow,
    glowOn: raw.glowOn === void 0 ? !!normalizeColorAxis(raw.glow) : normalizeShowSwitch(raw.glowOn),
    glowMotion: normalizeGlowMotion(raw.glowMotion),
    texture: pick(raw.texture, TEXTURES, DEFAULT_WORKBENCH_THEME.texture),
    frame: pick(raw.frame, FRAMES, DEFAULT_WORKBENCH_THEME.frame),
    frameMotion: normalizeFrameMotion(raw.frameMotion),
    decor: pick(raw.decor, DECORS, DEFAULT_WORKBENCH_THEME.decor),
    navStyle: pick(raw.navStyle, NAV_STYLES, DEFAULT_WORKBENCH_THEME.navStyle),
    navAlign: pick(raw.navAlign, NAV_ALIGNS, DEFAULT_WORKBENCH_THEME.navAlign),
    navTexture: pick(raw.navTexture, NAV_TEXTURES, DEFAULT_WORKBENCH_THEME.navTexture),
    navBg: normalizeColorAxis(raw.navBg),
    // 旧的「显示导航底色」开关已移除：关闭时等价于 navFill = 0（仍保留模糊）。
    navFill: normalizePercent(
      raw.navBgShow !== void 0 && !normalizeShowSwitch(raw.navBgShow) ? 0 : raw.navFill,
      DEFAULT_WORKBENCH_THEME.navFill
    ),
    navBlur: normalizeNavBlur(raw.navBlur),
    navText: normalizeColorAxis(raw.navText),
    navBrand: normalizeShortText(raw.navBrand, 48),
    navMeta: normalizeShortText(raw.navMeta, 64),
    navHeight: normalizeNavHeight(raw.navHeight),
    pageOverlay: normalizeColorAxis(raw.pageOverlay),
    pageOverlayFill: normalizePercent(raw.pageOverlayFill, DEFAULT_WORKBENCH_THEME.pageOverlayFill)
  };
}
var SURFACES = [
  "obsidian",
  "carbon",
  "slate",
  "nord",
  "dracula",
  "tokyo",
  "catppuccin",
  "gruvbox",
  "onedark"
];
var RADII = ["none", "xs", "sm", "md", "lg"];
var TEXTURES = ["none", "dots", "grid"];
var CARD_TEXTURES = ["none", "grid", "diagonal", "noise", "map"];
var FRAMES = ["none", "hud"];
var FRAME_MOTIONS = ["off", "telemetry", "breathe", "dataflow", "scan"];
var GLOW_MOTIONS = ["flow", "breathe", "aurora", "sheen", "scan", "spotlight"];
var DECORS = ["none", "hud", "cut"];
var TITLE_WEIGHTS = [400, 500, 600, 700, 800];
var NAV_STYLES = ["tabs", "underline"];
var NAV_ALIGNS = ["left", "center", "right"];
var NAV_TEXTURES = ["none", "fog", "brushed", "carbon", "topo", "dots"];
var BORDERS = ["none", "thin", "medium", "strong"];
var SCROLLBAR_SHAPES = ["follow", "round", "square"];
var BORDER_ALIASES = { hairline: "thin" };
function mapLegacy(value, aliases) {
  return typeof value === "string" && value in aliases ? aliases[value] : value;
}
function normalizePercent(value, fallback) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return fallback;
  return Math.min(100, Math.max(0, Math.round(n)));
}
function normalizeScrollbarWidth(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return DEFAULT_WORKBENCH_THEME.scrollbarWidth;
  return Math.min(8, Math.max(1, Math.round(n)));
}
function normalizeBlockFill(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return DEFAULT_WORKBENCH_THEME.blockFill;
  return Math.min(100, Math.max(0, Math.round(n)));
}
function normalizeBlockTitleFill(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return DEFAULT_WORKBENCH_THEME.blockTitleFill;
  return Math.min(100, Math.max(0, Math.round(n)));
}
function normalizeBlockBlur(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return DEFAULT_WORKBENCH_THEME.blockBlur;
  return Math.min(24, Math.max(0, Math.round(n)));
}
var DENSITY_ALIASES = { dense: 8, cozy: 16, comfortable: 24 };
function normalizeDensity(value) {
  if (typeof value === "string" && value in DENSITY_ALIASES)
    return DENSITY_ALIASES[value];
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return DEFAULT_WORKBENCH_THEME.density;
  return Math.min(48, Math.max(0, Math.round(n)));
}
function normalizePagePad(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return DEFAULT_WORKBENCH_THEME.pagePad;
  return Math.min(48, Math.max(0, Math.round(n)));
}
function normalizeNavBlur(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return DEFAULT_WORKBENCH_THEME.navBlur;
  return Math.min(24, Math.max(0, Math.round(n)));
}
function normalizeRangedInt(value, fallback, min, max) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n))
    return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}
function normalizeNavHeight(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n) || n <= 0)
    return DEFAULT_WORKBENCH_THEME.navHeight;
  return Math.min(72, Math.max(24, Math.round(n)));
}
function normalizeTitleWeight(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return TITLE_WEIGHTS.includes(n) ? n : DEFAULT_WORKBENCH_THEME.titleWeight;
}
function normalizeShortText(value, maxLength) {
  if (typeof value !== "string")
    return "";
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}
function normalizeShowSwitch(value) {
  return !(value === false || value === "false" || value === 0);
}
function normalizeFrameMotion(value) {
  if (value === false || value === "false" || value === 0)
    return "off";
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    if (v === "on" || v === "true")
      return "telemetry";
    if (FRAME_MOTIONS.includes(v))
      return v;
  }
  return DEFAULT_WORKBENCH_THEME.frameMotion;
}
function normalizeGlowMotion(value) {
  if (typeof value !== "string")
    return DEFAULT_WORKBENCH_THEME.glowMotion;
  const v = value.trim().toLowerCase();
  if (v === "pulse")
    return "breathe";
  if (v === "twinkle")
    return "sheen";
  return GLOW_MOTIONS.includes(v) ? v : DEFAULT_WORKBENCH_THEME.glowMotion;
}
function normalizeColorAxis(value) {
  if (typeof value !== "string")
    return "";
  const v = value.trim();
  return HEX_COLOR_RE.test(v) ? v : "";
}
var GENERIC_FONT_FAMILIES = /* @__PURE__ */ new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
  "ui-serif",
  "ui-sans-serif",
  "ui-monospace",
  "ui-rounded",
  "math",
  "emoji",
  "fangsong"
]);
var MAX_FONT_STACK_ENTRIES = 8;
var MAX_FONT_STACK_LENGTH = 200;
function isSafeFontNameChar(ch) {
  if (ch === " " || ch === "_" || ch === "." || ch === "-" || ch === "&" || ch === "'" || ch === "+")
    return true;
  if (/[0-9A-Za-z]/.test(ch))
    return true;
  return ch.charCodeAt(0) >= 160;
}
function isBareFontIdentifier(name) {
  if (!/^[0-9A-Za-z_-]+$/.test(name))
    return false;
  if (/^[0-9]/.test(name) || name === "-")
    return false;
  return true;
}
function splitFontStack(raw) {
  const parts = [];
  let current = "";
  let quote = null;
  let depth = 0;
  for (const ch of raw) {
    if (quote) {
      current += ch;
      if (ch === quote)
        quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(")
      depth += 1;
    else if (ch === ")")
      depth = Math.max(0, depth - 1);
    else if (ch === "," && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts;
}
function normalizeFontEntry(raw) {
  const trimmed = raw.trim();
  if (!trimmed)
    return "";
  if (/^var\(/i.test(trimmed)) {
    const customProperty = /^var\(\s*(--[A-Za-z0-9_-]+)\s*\)$/i.exec(trimmed);
    return customProperty ? `var(${customProperty[1]})` : "";
  }
  let value = trimmed;
  let wasQuoted = false;
  let closedQuote = false;
  const first = value[0];
  if (first === '"' || first === "'") {
    wasQuoted = true;
    if (value.endsWith(first) && value.length >= 2) {
      value = value.slice(1, -1);
      closedQuote = true;
    } else {
      value = value.slice(1);
    }
  }
  let safe = "";
  for (const ch of value) {
    if (closedQuote && ch === ",") {
      safe += ch;
      continue;
    }
    if (!isSafeFontNameChar(ch))
      break;
    safe += ch;
  }
  safe = safe.replace(/\s+/g, " ").trim();
  if (!safe)
    return "";
  const lower = safe.toLowerCase();
  if (GENERIC_FONT_FAMILIES.has(lower))
    return lower;
  return wasQuoted || !isBareFontIdentifier(safe) ? `"${safe}"` : safe;
}
function fontStackEntries(raw) {
  if (typeof raw !== "string")
    return [];
  const entries = [];
  const seen = /* @__PURE__ */ new Set();
  let total = 0;
  for (const part of splitFontStack(raw)) {
    const entry = normalizeFontEntry(part);
    if (!entry)
      continue;
    const key = (entry.startsWith('"') ? entry.slice(1, -1) : entry).toLowerCase();
    if (seen.has(key))
      continue;
    const nextTotal = total + (entries.length > 0 ? 2 : 0) + entry.length;
    if (entries.length >= MAX_FONT_STACK_ENTRIES || nextTotal > MAX_FONT_STACK_LENGTH)
      break;
    seen.add(key);
    entries.push(entry);
    total = nextTotal;
  }
  return entries;
}
function normalizeFontStack(raw) {
  return fontStackEntries(raw).join(", ");
}
function pick(value, allowed, fallback) {
  return typeof value === "string" && allowed.includes(value) ? value : fallback;
}
var HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
function normalizeAccent(value) {
  if (typeof value !== "string")
    return DEFAULT_WORKBENCH_THEME.accent;
  const v = value.trim();
  if (v === "obsidian")
    return v;
  return HEX_COLOR_RE.test(v) ? v : DEFAULT_WORKBENCH_THEME.accent;
}
var WORKBENCH_TOKENS = {
  surfaceBg: "--workbench-surface-bg",
  panelBg: "--workbench-panel-bg",
  panelAltBg: "--workbench-panel-alt-bg",
  border: "--workbench-border",
  borderWidth: "--workbench-border-width",
  text: "--workbench-text",
  textMuted: "--workbench-text-muted",
  accent: "--workbench-accent",
  accentSoft: "--workbench-accent-soft",
  accentContrast: "--workbench-accent-contrast",
  radius: "--workbench-radius",
  blockPad: "--workbench-block-pad",
  gridGap: "--workbench-grid-gap",
  blockTitleFill: "--workbench-block-title-fill",
  blockFill: "--workbench-block-fill",
  blockBlur: "--workbench-block-blur",
  /** 卡片工业纹理：<image> 值 + 平铺尺寸。 */
  cardTextureImage: "--workbench-card-texture-image",
  cardTextureSize: "--workbench-card-texture-size",
  /** 卡片标题栏纹理：<image> 值 + 平铺尺寸。 */
  blockTitleTextureImage: "--workbench-block-title-texture-image",
  blockTitleTextureSize: "--workbench-block-title-texture-size",
  /** 标题字号倍率 / 字重 / 标签字距。 */
  titleScale: "--workbench-title-scale",
  titleWeight: "--workbench-title-weight",
  labelTracking: "--workbench-label-tracking",
  /** 顶部/底部导航固定高度（0 = 自动，不写 token）。 */
  navHeight: "--workbench-nav-height",
  /** 页面背景媒体的压暗层。 */
  pageOverlay: "--workbench-page-overlay",
  /** 页面内边距（0 也没有意义时不写，CSS fallback 16px）。 */
  pagePad: "--workbench-page-pad",
  /** 滚动条滑块 / 轨道颜色：CSS 再把它映射到 Obsidian 的 --scrollbar-* 变量。 */
  scrollbarThumb: "--workbench-scrollbar-thumb",
  scrollbarTrack: "--workbench-scrollbar-track",
  scrollbarWidth: "--workbench-scrollbar-width",
  scrollbarRadius: "--workbench-scrollbar-radius",
  /** 界面字体栈；未设置（空）时不写，CSS fallback 用 var(--font-interface)。 */
  fontUi: "--workbench-font-ui",
  /** 正文字体栈；未设置（空）时不写，CSS fallback 用 var(--font-text)。 */
  fontBody: "--workbench-font-body",
  /** 卡片描边微光色（关掉时不写，CSS 规则也随门控类不成立）。 */
  glow: "--workbench-glow",
  /** 四角折角线色（decor='hud' 时才写）。 */
  hud: "--workbench-hud",
  /** 页面纹理（点阵 / 战术网格）：<image> 值 + 平铺尺寸。 */
  textureImage: "--workbench-texture-image",
  textureSize: "--workbench-texture-size",
  /** NODE 编号不透明度（32% 时不写，CSS fallback 32%）。 */
  nodeLabelOpacity: "--workbench-node-label-opacity",
  /** 导航栏底色（空 = 跟随：页签块用卡片底色，下划线样式用透明）。 */
  navBg: "--workbench-nav-bg",
  /** 导航栏底色不透明度（100% 时不写）。 */
  navFill: "--workbench-nav-fill",
  /** 导航条模糊半径（0 时不写，CSS 规则也随门控类不成立）。 */
  navBlur: "--workbench-nav-blur",
  /** 导航条文字色（空 = 跟随：常态次要文字色 / 选中正文色）。 */
  navText: "--workbench-nav-text"
};
var SURFACE_PALETTES = {
  carbon: {
    surfaceBg: "#0b0d10",
    panelBg: "#14171c",
    panelAltBg: "#1b1f26",
    border: "rgba(255, 255, 255, 0.08)",
    text: "#e8eaed",
    textMuted: "#9aa0a6"
  },
  slate: {
    surfaceBg: "#0f1116",
    panelBg: "#171a20",
    panelAltBg: "#1f232b",
    border: "rgba(255, 255, 255, 0.10)",
    text: "#e6e8ec",
    textMuted: "#99a1ab"
  },
  nord: {
    surfaceBg: "#2e3440",
    panelBg: "#3b4252",
    panelAltBg: "#434c5e",
    border: "#4c566a",
    text: "#eceff4",
    textMuted: "#d8dee9"
  },
  dracula: {
    surfaceBg: "#282a36",
    panelBg: "#44475a",
    panelAltBg: "#525566",
    border: "#3f4762",
    text: "#f8f8f2",
    textMuted: "#6272a4"
  },
  tokyo: {
    surfaceBg: "#1a1b26",
    panelBg: "#292e42",
    panelAltBg: "#414868",
    border: "#3b4261",
    text: "#c0caf5",
    textMuted: "#565f89"
  },
  catppuccin: {
    surfaceBg: "#1e1e2e",
    panelBg: "#313244",
    panelAltBg: "#45475a",
    border: "#6c7086",
    text: "#cdd6f4",
    textMuted: "#a6adc8"
  },
  gruvbox: {
    surfaceBg: "#282828",
    panelBg: "#3c3836",
    panelAltBg: "#504945",
    border: "#665c54",
    text: "#ebdbb2",
    textMuted: "#928374"
  },
  onedark: {
    surfaceBg: "#282c34",
    panelBg: "#2c323c",
    panelAltBg: "#3e4452",
    border: "#3b4048",
    text: "#abb2bf",
    textMuted: "#5c6370"
  }
};
function isDarkSurface(surface) {
  return surface !== "obsidian";
}
function isDarkTheme(cfg) {
  const rgb = hexToRgb(normalizeColorAxis(cfg.surfaceBg));
  if (rgb) {
    const luminance = 0.2126 * srgbChannel(rgb[0]) + 0.7152 * srgbChannel(rgb[1]) + 0.0722 * srgbChannel(rgb[2]);
    return luminance < 0.45;
  }
  return isDarkSurface(cfg.surface);
}
function surfacePaletteOf(surface) {
  var _a;
  if (surface === "obsidian")
    return null;
  return (_a = SURFACE_PALETTES[surface]) != null ? _a : null;
}
var RADIUS_PX = {
  none: "0px",
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px"
};
var BORDER_WIDTH_PX = {
  none: "0px",
  thin: "1px",
  medium: "2px",
  strong: "4px"
};
function densityTokens(density) {
  return { [WORKBENCH_TOKENS.gridGap]: `${normalizeDensity(density)}px` };
}
var OBSIDIAN_ACCENT = "hsl(var(--accent-h, 258), var(--accent-s, 88%), var(--accent-l, 66%))";
var OBSIDIAN_ACCENT_TOKENS = {
  [WORKBENCH_TOKENS.accent]: OBSIDIAN_ACCENT,
  [WORKBENCH_TOKENS.accentContrast]: "var(--text-on-accent)",
  [WORKBENCH_TOKENS.accentSoft]: `color-mix(in srgb, ${OBSIDIAN_ACCENT} 12%, transparent)`
};
function resolveWorkbenchTokens(cfg) {
  var _a;
  if (isDefaultWorkbenchTheme(cfg))
    return {};
  const tokens = {};
  Object.assign(tokens, surfaceTokens(cfg));
  Object.assign(tokens, borderTokens(cfg.border));
  Object.assign(tokens, accentTokens(cfg.accent));
  Object.assign(tokens, effectTokens(cfg));
  if (cfg.radius !== DEFAULT_WORKBENCH_THEME.radius) {
    tokens[WORKBENCH_TOKENS.radius] = RADIUS_PX[cfg.radius];
  }
  if (cfg.density !== DEFAULT_WORKBENCH_THEME.density) {
    Object.assign(tokens, densityTokens(cfg.density));
  }
  if (cfg.blockTitleFill !== DEFAULT_WORKBENCH_THEME.blockTitleFill) {
    tokens[WORKBENCH_TOKENS.blockTitleFill] = `${cfg.blockTitleFill}%`;
  }
  if (cfg.blockFill !== DEFAULT_WORKBENCH_THEME.blockFill) {
    tokens[WORKBENCH_TOKENS.blockFill] = `${cfg.blockFill}%`;
  }
  if (cfg.blockBlur !== DEFAULT_WORKBENCH_THEME.blockBlur) {
    const blockBlur = normalizeBlockBlur(cfg.blockBlur);
    if (blockBlur !== DEFAULT_WORKBENCH_THEME.blockBlur) {
      tokens[WORKBENCH_TOKENS.blockBlur] = `${blockBlur}px`;
    }
  }
  const titleScale = normalizeRangedInt(cfg.titleScale, DEFAULT_WORKBENCH_THEME.titleScale, 80, 150);
  if (titleScale !== DEFAULT_WORKBENCH_THEME.titleScale) {
    tokens[WORKBENCH_TOKENS.titleScale] = (titleScale / 100).toFixed(2).replace(/\.?0+$/, "");
  }
  const titleWeight = normalizeTitleWeight(cfg.titleWeight);
  if (titleWeight !== DEFAULT_WORKBENCH_THEME.titleWeight) {
    tokens[WORKBENCH_TOKENS.titleWeight] = String(titleWeight);
  }
  const labelTracking = normalizeRangedInt(cfg.labelTracking, DEFAULT_WORKBENCH_THEME.labelTracking, 0, 30);
  if (labelTracking !== DEFAULT_WORKBENCH_THEME.labelTracking) {
    tokens[WORKBENCH_TOKENS.labelTracking] = `${(labelTracking / 100).toFixed(2)}em`;
  }
  const navHeight = normalizeNavHeight(cfg.navHeight);
  if (navHeight > 0) {
    tokens[WORKBENCH_TOKENS.navHeight] = `${navHeight}px`;
  }
  const overlayFill = normalizePercent(cfg.pageOverlayFill, DEFAULT_WORKBENCH_THEME.pageOverlayFill);
  if (overlayFill > 0) {
    const overlayColor = normalizeColorAxis(cfg.surfaceBg) || normalizeColorAxis(cfg.pageOverlay) || ((_a = surfacePaletteOf(cfg.surface)) == null ? void 0 : _a.surfaceBg) || "#000000";
    tokens[WORKBENCH_TOKENS.pageOverlay] = `color-mix(in srgb, ${overlayColor} ${overlayFill}%, transparent)`;
  }
  if (cfg.pagePad !== DEFAULT_WORKBENCH_THEME.pagePad) {
    tokens[WORKBENCH_TOKENS.pagePad] = `${normalizePagePad(cfg.pagePad)}px`;
  }
  const thumbFill = normalizePercent(cfg.scrollbarThumbFill, DEFAULT_WORKBENCH_THEME.scrollbarThumbFill);
  const thumbBase = normalizeColorAxis(cfg.scrollbarThumb) || "var(--workbench-accent)";
  tokens[WORKBENCH_TOKENS.scrollbarThumb] = thumbFill === 100 ? thumbBase : `color-mix(in srgb, ${thumbBase} ${thumbFill}%, transparent)`;
  tokens[WORKBENCH_TOKENS.scrollbarWidth] = `${normalizeScrollbarWidth(cfg.scrollbarWidth)}px`;
  const scrollbarTrack = normalizeColorAxis(cfg.scrollbarTrack);
  const trackFill = normalizePercent(cfg.scrollbarTrackFill, DEFAULT_WORKBENCH_THEME.scrollbarTrackFill);
  if (trackFill === 0) {
    tokens[WORKBENCH_TOKENS.scrollbarTrack] = "transparent";
  } else {
    const trackBase = scrollbarTrack || "var(--scrollbar-bg)";
    tokens[WORKBENCH_TOKENS.scrollbarTrack] = trackFill === 100 ? trackBase : `color-mix(in srgb, ${trackBase} ${trackFill}%, transparent)`;
  }
  const scrollbarShape = pick(cfg.scrollbarShape, SCROLLBAR_SHAPES, DEFAULT_WORKBENCH_THEME.scrollbarShape);
  if (scrollbarShape !== "follow") {
    tokens[WORKBENCH_TOKENS.scrollbarRadius] = scrollbarShape === "round" ? "999px" : "0px";
  }
  const fontUi = normalizeFontStack(cfg.fontUi);
  if (fontUi)
    tokens[WORKBENCH_TOKENS.fontUi] = fontUi;
  const fontBody = normalizeFontStack(cfg.fontBody);
  if (fontBody)
    tokens[WORKBENCH_TOKENS.fontBody] = fontBody;
  return tokens;
}
function surfaceTokens(cfg) {
  var _a, _b, _c;
  const palette = surfacePaletteOf(cfg.surface);
  const tokens = {};
  const put = (token, custom, fallback) => {
    const value = normalizeColorAxis(custom) || fallback || "";
    if (value)
      tokens[token] = value;
  };
  put(WORKBENCH_TOKENS.surfaceBg, cfg.surfaceBg, (_a = palette == null ? void 0 : palette.surfaceBg) != null ? _a : "#000000");
  put(WORKBENCH_TOKENS.panelBg, cfg.panelBg, (_b = palette == null ? void 0 : palette.panelBg) != null ? _b : "#000000");
  put(WORKBENCH_TOKENS.panelAltBg, cfg.panelAltBg, (_c = palette == null ? void 0 : palette.panelAltBg) != null ? _c : "#000000");
  const borderBase = normalizeColorAxis(cfg.borderColor) || (palette == null ? void 0 : palette.border) || "color-mix(in srgb, var(--workbench-accent) 45%, transparent)";
  const borderFill = normalizePercent(cfg.borderFill, DEFAULT_WORKBENCH_THEME.borderFill);
  tokens[WORKBENCH_TOKENS.border] = borderFill === 100 ? borderBase : `color-mix(in srgb, ${borderBase} ${borderFill}%, transparent)`;
  put(WORKBENCH_TOKENS.text, cfg.text, palette == null ? void 0 : palette.text);
  put(WORKBENCH_TOKENS.textMuted, cfg.textMuted, palette == null ? void 0 : palette.textMuted);
  return tokens;
}
function effectTokens(cfg) {
  var _a, _b, _c, _d, _e;
  const tokens = {};
  const navBg = normalizeColorAxis(cfg.navBg);
  if (navBg)
    tokens[WORKBENCH_TOKENS.navBg] = navBg;
  if (navBg || cfg.navFill !== DEFAULT_WORKBENCH_THEME.navFill) {
    tokens[WORKBENCH_TOKENS.navFill] = `${normalizePercent(cfg.navFill, DEFAULT_WORKBENCH_THEME.navFill)}%`;
  }
  const navBlur = normalizeNavBlur(cfg.navBlur);
  if (navBlur !== DEFAULT_WORKBENCH_THEME.navBlur) {
    tokens[WORKBENCH_TOKENS.navBlur] = `${navBlur}px`;
  }
  const navText = normalizeColorAxis(cfg.navText);
  if (navText)
    tokens[WORKBENCH_TOKENS.navText] = navText;
  const glowOn = cfg.glowOn !== false;
  const glow = glowOn ? normalizeColorAxis(cfg.glow) || "color-mix(in srgb, var(--workbench-accent) 55%, transparent)" : "";
  if (glow)
    tokens[WORKBENCH_TOKENS.glow] = glow;
  if (cfg.decor === "hud") {
    tokens[WORKBENCH_TOKENS.hud] = glow || (cfg.accent !== "obsidian" && HEX_COLOR_RE.test(cfg.accent) ? cfg.accent : "") || "color-mix(in srgb, var(--workbench-accent) 55%, transparent)";
  }
  if (cfg.texture === "dots") {
    const rgb = (_e = (_d = (_a = hexToRgb(normalizeColorAxis(cfg.textMuted))) != null ? _a : hexToRgb(normalizeColorAxis(cfg.text))) != null ? _d : hexToRgb((_c = (_b = surfacePaletteOf(cfg.surface)) == null ? void 0 : _b.textMuted) != null ? _c : "")) != null ? _e : [128, 128, 128];
    tokens[WORKBENCH_TOKENS.textureImage] = `radial-gradient(rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.14) 1px, transparent 1px)`;
    tokens[WORKBENCH_TOKENS.textureSize] = "14px 14px";
  } else if (cfg.texture === "grid") {
    const line = "color-mix(in srgb, var(--workbench-accent, var(--interactive-accent)) 12%, transparent)";
    tokens[WORKBENCH_TOKENS.textureImage] = `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`;
    tokens[WORKBENCH_TOKENS.textureSize] = "64px 64px, 64px 64px";
  }
  const nodeLabelOpacity = normalizePercent(cfg.nodeLabelOpacity, DEFAULT_WORKBENCH_THEME.nodeLabelOpacity);
  if (nodeLabelOpacity !== DEFAULT_WORKBENCH_THEME.nodeLabelOpacity) {
    tokens[WORKBENCH_TOKENS.nodeLabelOpacity] = `${nodeLabelOpacity}%`;
  }
  const cardTexture = textureRecipeFor(cfg.cardTexture || "none");
  if (cardTexture) {
    tokens[WORKBENCH_TOKENS.cardTextureImage] = cardTexture.image;
    tokens[WORKBENCH_TOKENS.cardTextureSize] = cardTexture.size;
  }
  const titleTexture = titleTextureRecipeFor(cfg.blockTitleTexture || "none");
  if (titleTexture) {
    tokens[WORKBENCH_TOKENS.blockTitleTextureImage] = titleTexture.image;
    tokens[WORKBENCH_TOKENS.blockTitleTextureSize] = titleTexture.size;
  }
  return tokens;
}
function textureRecipeFor(texture) {
  return texture === "grid" ? {
    image: "linear-gradient(color-mix(in srgb, var(--workbench-accent) 8%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--workbench-accent) 8%, transparent) 1px, transparent 1px)",
    size: "32px 32px"
  } : texture === "diagonal" ? {
    image: "repeating-linear-gradient(135deg, transparent 0 18px, color-mix(in srgb, var(--workbench-accent) 7%, transparent) 18px 19px)",
    size: "auto"
  } : texture === "noise" ? {
    image: "radial-gradient(color-mix(in srgb, var(--workbench-text) 8%, transparent) 0.6px, transparent 0.9px), radial-gradient(color-mix(in srgb, var(--workbench-accent) 5%, transparent) 0.7px, transparent 1px)",
    size: "7px 9px, 13px 11px"
  } : texture === "map" ? {
    image: "linear-gradient(color-mix(in srgb, var(--workbench-accent) 7%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--workbench-accent) 7%, transparent) 1px, transparent 1px), repeating-linear-gradient(45deg, transparent 0 28px, color-mix(in srgb, var(--workbench-accent) 3%, transparent) 28px 29px)",
    size: "64px 64px, 64px 64px, auto"
  } : null;
}
function titleTextureRecipeFor(texture) {
  if (texture === "diagonal") {
    return {
      image: "repeating-linear-gradient(-45deg, transparent 0 8px, color-mix(in srgb, var(--workbench-accent) 7%, transparent) 8px 9px)",
      size: "auto"
    };
  }
  return textureRecipeFor(texture);
}
function borderTokens(border) {
  if (border === DEFAULT_WORKBENCH_THEME.border)
    return {};
  return { [WORKBENCH_TOKENS.borderWidth]: BORDER_WIDTH_PX[border] };
}
function accentTokens(accent) {
  const rgb = accent === "obsidian" ? null : hexToRgb(accent);
  if (!rgb)
    return { ...OBSIDIAN_ACCENT_TOKENS };
  const [r, g, b] = rgb;
  return {
    [WORKBENCH_TOKENS.accent]: accent,
    [WORKBENCH_TOKENS.accentContrast]: readableOnColor(r, g, b),
    [WORKBENCH_TOKENS.accentSoft]: `rgba(${r}, ${g}, ${b}, 0.12)`
  };
}
function hexToRgb(hex) {
  const m = HEX_COLOR_RE.exec(hex.trim());
  if (!m)
    return null;
  let h = m[1];
  if (h.length === 3)
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}
function readableOnColor(r, g, b) {
  const luminance = 0.2126 * srgbChannel(r) + 0.7152 * srgbChannel(g) + 0.0722 * srgbChannel(b);
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  return contrastWithWhite >= contrastWithBlack ? "#ffffff" : "#111111";
}
function srgbChannel(value) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
var TACTICAL_THEME = {
  accent: "#10f797",
  surface: "obsidian",
  surfaceBg: "#000000",
  panelBg: "#000000",
  panelAltBg: "#000000",
  borderColor: "",
  borderFill: 100,
  text: "#e6ecee",
  textMuted: "#8fa3a7",
  radius: "xs",
  border: "thin",
  density: 8,
  blockTitleFill: 88,
  blockFill: 78,
  blockBlur: 10,
  cardTexture: "none",
  blockTitleTexture: "none",
  nodeLabelOn: false,
  nodeLabelOpacity: 32,
  pagePad: 16,
  scrollbarThumb: "",
  scrollbarThumbFill: 100,
  scrollbarWidth: 4,
  scrollbarTrack: "",
  scrollbarTrackFill: 0,
  scrollbarShape: "follow",
  fontUi: "",
  fontBody: "",
  titleScale: 100,
  titleWeight: 700,
  labelTracking: 0,
  uppercaseLabels: false,
  glow: "#73a4ab",
  glowOn: true,
  glowMotion: "flow",
  texture: "dots",
  frame: "none",
  frameMotion: "telemetry",
  decor: "hud",
  navStyle: "underline",
  navAlign: "center",
  navTexture: "none",
  navBg: "#06090a",
  navFill: 92,
  navBlur: 10,
  navText: "",
  navBrand: "",
  navMeta: "",
  navHeight: 0,
  pageOverlay: "",
  pageOverlayFill: 0
};
var TACTICAL_OPS_THEME = {
  accent: "#4de3a4",
  surface: "obsidian",
  surfaceBg: "#040605",
  panelBg: "#0a100d",
  panelAltBg: "#0f1712",
  // 空值 = 跟随面调色板；obsidian 面由强调色派生，命名面使用该面的边框色。
  borderColor: "",
  borderFill: 40,
  text: "#e6ede7",
  textMuted: "#8b9c90",
  radius: "none",
  border: "thin",
  pagePad: 16,
  density: 8,
  blockTitleFill: 82,
  blockFill: 76,
  blockBlur: 12,
  cardTexture: "map",
  blockTitleTexture: "diagonal",
  nodeLabelOn: true,
  nodeLabelOpacity: 32,
  // 空值 = 跟随强调色；预设不再把主色变化后的附属色锁死在绿色。
  scrollbarThumb: "",
  scrollbarThumbFill: 40,
  scrollbarWidth: 4,
  scrollbarTrack: "",
  scrollbarTrackFill: 0,
  scrollbarShape: "follow",
  fontUi: "Menlo, SFMono-Regular, PingFang SC, monospace",
  fontBody: "",
  titleScale: 104,
  titleWeight: 600,
  labelTracking: 11,
  uppercaseLabels: true,
  glow: "",
  glowOn: true,
  glowMotion: "sheen",
  texture: "grid",
  frame: "hud",
  frameMotion: "breathe",
  decor: "cut",
  navStyle: "underline",
  navAlign: "center",
  navTexture: "fog",
  navBg: "#030604",
  navFill: 82,
  navBlur: 12,
  navText: "#dce8df",
  navBrand: "\u25B3 WORKBENCH",
  navMeta: "TACTICAL OPS // ACTIVE",
  navHeight: 46,
  pageOverlay: "",
  pageOverlayFill: 70
};
var PINNED_STYLE_ID = "default";
var BUILTIN_THEME_STYLES = [
  { id: PINNED_STYLE_ID, name: "\u9ED8\u8BA4", ...DEFAULT_WORKBENCH_THEME },
  { id: "tactical", name: "\u6218\u672F HUD", ...TACTICAL_THEME },
  { id: "tactical-ops", name: "\u6218\u672F\u884C\u52A8", ...TACTICAL_OPS_THEME }
];
function listThemeStyles(userStyles, hiddenBuiltinIds, order) {
  const user = userStyles != null ? userStyles : [];
  const hidden = new Set(hiddenBuiltinIds != null ? hiddenBuiltinIds : []);
  const seen = new Set(user.map((s) => s.id));
  const pinned = [];
  const out = [];
  for (const def of user) {
    if (def.id === PINNED_STYLE_ID)
      pinned.push(def);
    else
      out.push(def);
  }
  for (const def of BUILTIN_THEME_STYLES) {
    if (def.id === PINNED_STYLE_ID) {
      if (!seen.has(def.id))
        pinned.push(def);
      continue;
    }
    if (hidden.has(def.id) || seen.has(def.id))
      continue;
    out.push(def);
  }
  const rank = /* @__PURE__ */ new Map();
  (order != null ? order : []).forEach((id, i) => rank.set(id, i));
  const sorted = rank.size === 0 ? out : out.map((def, i) => ({ def, r: rank.has(def.id) ? rank.get(def.id) : rank.size + i })).sort((a, b) => a.r - b.r).map((x) => x.def);
  return [...pinned, ...sorted];
}
function findThemeStyle(id, userStyles, hiddenBuiltinIds) {
  var _a;
  if (!id)
    return null;
  const user = (userStyles != null ? userStyles : []).find((s) => s.id === id);
  if (user)
    return user;
  if (id !== PINNED_STYLE_ID && (hiddenBuiltinIds != null ? hiddenBuiltinIds : []).includes(id))
    return null;
  return (_a = BUILTIN_THEME_STYLES.find((s) => s.id === id)) != null ? _a : null;
}
function themeStyleConfig(def) {
  return normalizeWorkbenchTheme(def);
}
function normalizeWorkbenchThemeSetting(input) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    return null;
  const raw = input;
  if (typeof raw.style === "string") {
    const id = raw.style.trim();
    if (!id)
      return null;
    return { kind: "style", style: id };
  }
  return { kind: "custom", config: normalizeWorkbenchTheme(raw) };
}
function resolveWorkbenchThemeConfig(setting, userStyles, fallbackStyleId, hiddenBuiltinIds) {
  if ((setting == null ? void 0 : setting.kind) === "custom")
    return setting.config;
  const styleId = (setting == null ? void 0 : setting.kind) === "style" ? setting.style : fallbackStyleId;
  const def = findThemeStyle(styleId, userStyles, hiddenBuiltinIds);
  return def ? themeStyleConfig(def) : DEFAULT_WORKBENCH_THEME;
}

// src/modals/FontPickerModal.ts
var import_obsidian11 = require("obsidian");

// src/services/systemFonts.ts
var import_obsidian10 = require("obsidian");
var GUARANTEED_FONTS = ["Inter", "Source Code Pro"];
var GENERIC_FONTS = ["system-ui", "sans-serif", "serif", "monospace"];
var EMERGENCY_FONTS = ["Inter", "Arial", "Helvetica", "Georgia", "Courier New"];
var FONT_QUICK_INSERTS = [
  { labelKey: "fontQuickInterface", value: "var(--font-interface)" },
  { labelKey: "fontQuickText", value: "var(--font-text)" },
  { labelKey: "fontQuickMono", value: "var(--font-monospace)" }
];
var CURATED_FONTS = [
  // Windows
  "Arial",
  "Arial Black",
  "Bahnschrift",
  "Calibri",
  "Cambria",
  "Cambria Math",
  "Candara",
  "Comic Sans MS",
  "Consolas",
  "Constantia",
  "Corbel",
  "Courier New",
  "Ebrima",
  "Franklin Gothic Medium",
  "Gabriola",
  "Gadugi",
  "Georgia",
  "HoloLens MDL2 Assets",
  "Impact",
  "Ink Free",
  "Javanese Text",
  "Leelawadee UI",
  "Lucida Console",
  "Lucida Sans Unicode",
  "Malgun Gothic",
  "Marlett",
  "Microsoft Himalaya",
  "Microsoft JhengHei",
  "Microsoft New Tai Lue",
  "Microsoft PhagsPa",
  "Microsoft Sans Serif",
  "Microsoft Tai Le",
  "Microsoft YaHei",
  "Microsoft Yi Baiti",
  "MingLiU-ExtB",
  "Mongolian Baiti",
  "MS Gothic",
  "MV Boli",
  "Myanmar Text",
  "Nirmala UI",
  "Palatino Linotype",
  "Segoe MDL2 Assets",
  "Segoe Print",
  "Segoe Script",
  "Segoe UI",
  "Segoe UI Historic",
  "Segoe UI Emoji",
  "Segoe UI Symbol",
  "SimSun",
  "Sitka",
  "Sylfaen",
  "Symbol",
  "Tahoma",
  "Times New Roman",
  "Trebuchet MS",
  "Verdana",
  "Webdings",
  "Wingdings",
  "Yu Gothic",
  // macOS
  "American Typewriter",
  "Andale Mono",
  "Arial Narrow",
  "Arial Rounded MT Bold",
  "Arial Unicode MS",
  "Avenir",
  "Avenir Next",
  "Avenir Next Condensed",
  "Baskerville",
  "Big Caslon",
  "Bodoni 72",
  "Bodoni 72 Oldstyle",
  "Bodoni 72 Smallcaps",
  "Bradley Hand",
  "Brush Script MT",
  "Chalkboard",
  "Chalkboard SE",
  "Chalkduster",
  "Charter",
  "Cochin",
  "Copperplate",
  "Courier",
  "Didot",
  "DIN Alternate",
  "DIN Condensed",
  "Futura",
  "Geneva",
  "Gill Sans",
  "Helvetica",
  "Helvetica Neue",
  "Herculanum",
  "Hoefler Text",
  "Lucida Grande",
  "Luminari",
  "Marker Felt",
  "Menlo",
  "Monaco",
  "Noteworthy",
  "Optima",
  "Palatino",
  "Papyrus",
  "Phosphate",
  "Rockwell",
  "Savoye LET",
  "SignPainter",
  "Skia",
  "Snell Roundhand",
  "Times",
  "Trattatello",
  "Zapfino",
  // Linux / 跨平台常见
  "DejaVu Sans",
  "Liberation Sans",
  "Noto Sans",
  "Noto Sans CJK SC",
  "Ubuntu",
  "Cantarell",
  // 中文环境常见族名（macOS / Windows / 开源）
  "PingFang SC",
  "Hiragino Sans GB",
  "Songti SC",
  "Kaiti SC",
  "SimHei",
  "Noto Serif CJK SC",
  "Source Han Sans SC",
  "LXGW WenKai"
];
var PROBE_TEXT = "abcdefghijklmnopqrstuvwxyz0123456789";
var PROBE_BASELINES = ["monospace", "sans-serif", "serif"];
var PROBE_FONT_SIZE = "72px";
function createFontProbe() {
  let context = null;
  try {
    context = document.createElement("canvas").getContext("2d");
  } catch (e) {
    context = null;
  }
  if (!context)
    return { has: () => true };
  const ctx = context;
  const baselines = /* @__PURE__ */ new Map();
  try {
    for (const generic of PROBE_BASELINES) {
      ctx.font = `${PROBE_FONT_SIZE} ${generic}`;
      baselines.set(generic, ctx.measureText(PROBE_TEXT).width);
    }
  } catch (e) {
    return { has: () => true };
  }
  return {
    has(family) {
      const name = family.trim();
      if (!name)
        return false;
      const lower = name.toLowerCase();
      if (GENERIC_FONTS.includes(lower))
        return true;
      const quoted = quoteFamily(name);
      if (!quoted)
        return false;
      try {
        for (const generic of PROBE_BASELINES) {
          ctx.font = `${PROBE_FONT_SIZE} ${quoted}, ${generic}`;
          if (ctx.measureText(PROBE_TEXT).width !== baselines.get(generic))
            return true;
        }
      } catch (e) {
        return true;
      }
      return false;
    }
  };
}
var BARE_FAMILY_RE = /^-?[A-Za-z_][A-Za-z0-9_-]*$/;
function quoteFamily(name) {
  const cleaned = name.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned)
    return "";
  if (BARE_FAMILY_RE.test(cleaned))
    return cleaned;
  return `"${cleaned.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}
function fontEntryFamily(entry) {
  const trimmed = entry.trim();
  if (!trimmed || /^var\(/i.test(trimmed))
    return "";
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replace(/\\(["\\])/g, "$1");
  }
  return trimmed;
}
function fontEntryCss(entry) {
  const trimmed = entry.trim();
  if (/^var\(/i.test(trimmed))
    return trimmed;
  const family = fontEntryFamily(trimmed);
  return family ? quoteFamily(family) : "";
}
function fontVarRef(entry) {
  const match = /^var\(\s*(--[A-Za-z0-9_-]+)\s*\)$/i.exec(entry.trim());
  if (!match)
    return null;
  const property = match[1].toLowerCase();
  if (property === "--font-interface")
    return "interface";
  if (property === "--font-text")
    return "text";
  if (property === "--font-monospace")
    return "monospace";
  return null;
}
function fontEntryDisplay(entry, labels) {
  const ref = fontVarRef(entry);
  return ref ? labels[ref] : entry;
}
function fontEntryKey(entry) {
  const ref = fontVarRef(entry);
  if (ref)
    return `var:${ref}`;
  const family = fontEntryFamily(entry);
  return `family:${(family || entry).toLowerCase()}`;
}
var enumerationPromise = null;
function enumerateSystemFonts() {
  if (!enumerationPromise)
    enumerationPromise = runEnumeration();
  return enumerationPromise;
}
async function runEnumeration() {
  try {
    const names = [];
    let fromSystem = false;
    if (import_obsidian10.Platform.isDesktopApp) {
      const native = await readNativeFonts();
      if (native.length > 0) {
        names.push(...native);
        fromSystem = true;
      }
      if (!fromSystem) {
        const local = await readLocalFonts();
        if (local.length > 0) {
          names.push(...local);
          fromSystem = true;
        }
      }
    } else if (import_obsidian10.Platform.isMobileApp) {
      const mobile = await readCapacitorFonts();
      if (mobile.length > 0) {
        names.push(...mobile);
        fromSystem = true;
      }
    }
    const probed = await probeCuratedFonts();
    names.push(...probed);
    if (!fromSystem && probed.length === 0)
      names.push(...EMERGENCY_FONTS);
    return {
      fonts: finalizeFontList(names),
      source: fromSystem ? "system" : "builtin"
    };
  } catch (e) {
    return { fonts: finalizeFontList(EMERGENCY_FONTS), source: "builtin" };
  }
}
async function readNativeFonts() {
  try {
    const mod = loadNodeModule("get-fonts");
    if (!mod || typeof mod.getFonts !== "function")
      return [];
    const result = await Promise.resolve(mod.getFonts());
    return Array.isArray(result) ? result.filter((name) => typeof name === "string") : [];
  } catch (e) {
    return [];
  }
}
function loadNodeModule(id) {
  const windowRequire = window.require;
  if (typeof windowRequire === "function") {
    try {
      return windowRequire(id);
    } catch (e) {
    }
  }
  try {
    return require(id);
  } catch (e) {
    return null;
  }
}
async function readLocalFonts() {
  try {
    const query = window.queryLocalFonts;
    if (typeof query !== "function")
      return [];
    const result = await query.call(window);
    if (!Array.isArray(result))
      return [];
    const families = [];
    for (const face of result) {
      const family = face == null ? void 0 : face.family;
      if (typeof family === "string" && family.trim())
        families.push(family);
    }
    return families;
  } catch (e) {
    return [];
  }
}
async function readCapacitorFonts() {
  var _a;
  try {
    const capacitor = window.Capacitor;
    if (!((_a = capacitor == null ? void 0 : capacitor.Plugins) == null ? void 0 : _a.App) || typeof capacitor.Plugins.App.getFonts !== "function")
      return [];
    if (typeof capacitor.isPluginAvailable === "function" && !capacitor.isPluginAvailable("App"))
      return [];
    const result = await capacitor.Plugins.App.getFonts();
    const fonts = result == null ? void 0 : result.fonts;
    return Array.isArray(fonts) ? fonts.filter((name) => typeof name === "string") : [];
  } catch (e) {
    return [];
  }
}
async function probeCuratedFonts() {
  const probe = createFontProbe();
  const found = [];
  let count = 0;
  for (const name of CURATED_FONTS) {
    if (GENERIC_FONTS.includes(name.toLowerCase()))
      continue;
    if (probe.has(name))
      found.push(name);
    count += 1;
    if (count % 10 === 0)
      await yieldToUi();
  }
  return found;
}
function yieldToUi() {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0);
  });
}
function finalizeFontList(names) {
  const seen = /* @__PURE__ */ new Set();
  const result = [];
  const add = (raw) => {
    const name = raw.replace(/\s+/g, " ").trim();
    if (!name)
      return;
    const key = name.toLowerCase();
    if (seen.has(key))
      return;
    seen.add(key);
    result.push(name);
  };
  for (const name of GUARANTEED_FONTS)
    add(name);
  for (const name of GENERIC_FONTS)
    add(name);
  for (const name of names)
    add(name);
  result.sort((a, b) => a.localeCompare(b, void 0, { sensitivity: "base" }));
  return result;
}

// src/modals/FontPickerModal.ts
var RESULT_CAP = 200;
var FontPickerModal = class extends import_obsidian11.Modal {
  constructor(app, lang, opts) {
    super(app);
    this.probe = createFontProbe();
    this.installed = [];
    this.source = "system";
    this.loading = true;
    this.query = "";
    /** 手动添加失败时的行内提示（i18n key）；成功后清空。 */
    this.hintKey = null;
    this.selectedEl = null;
    this.resultsEl = null;
    this.footerEl = null;
    this.resetEl = null;
    this.searchEl = null;
    /** 正在拖拽的源下标；null = 没有拖拽。 */
    this.dragIndex = null;
    /** 目标插入位（0..length，length = 末尾）；null = 没有落点。 */
    this.dropIndex = null;
    /**
     * dragstart 在行上派发，target 永远是行本身，无法判断是否从把手按下；
     * 所以用「按住把手」来武装拖拽，路径/按钮不会误触发排序。
     */
    this.armedFromHandle = false;
    this.lang = lang;
    this.axis = opts.axis;
    this.onChange = opts.onChange;
    this.entries = fontStackEntries(opts.entries.join(", "));
  }
  t(key) {
    return lookup(settingsI18n, this.lang, key);
  }
  labels() {
    return {
      interface: this.t("fontPickerVarInterface"),
      text: this.t("fontPickerVarText"),
      monospace: this.t("fontPickerVarMono")
    };
  }
  onOpen() {
    const { contentEl, titleEl } = this;
    this.modalEl.addClass("workbench-font-picker-modal");
    contentEl.empty();
    titleEl.empty();
    titleEl.addClass("workbench-font-picker-title");
    const back = titleEl.createEl("button", { cls: "clickable-icon workbench-font-picker-back" });
    (0, import_obsidian11.setIcon)(back, "chevron-left");
    back.title = this.t("fontPickerBack");
    back.addEventListener("click", () => this.close());
    const title = this.t(this.axis === "ui" ? "fontPickerTitleUi" : "fontPickerTitleBody");
    const titleText = titleEl.createSpan({ cls: "workbench-font-picker-title-text", text: title });
    titleText.id = "workbench-font-picker-title";
    this.modalEl.setAttribute("aria-labelledby", "workbench-font-picker-title");
    contentEl.createEl("p", { cls: "workbench-font-picker-desc", text: this.t("fontPickerDesc") });
    const head = contentEl.createDiv("workbench-font-picker-section-head");
    head.createSpan({ cls: "workbench-font-picker-section-title", text: this.t("fontPickerSelectedTitle") });
    this.resetEl = head.createEl("button", {
      cls: "workbench-font-picker-reset",
      text: this.t("fontPickerReset")
    });
    this.resetEl.addEventListener("click", () => {
      if (this.entries.length === 0)
        return;
      this.entries = [];
      this.commit();
    });
    this.selectedEl = contentEl.createDiv("workbench-font-picker-selected");
    const search = contentEl.createDiv("workbench-font-picker-search");
    const searchIcon = search.createSpan("workbench-font-picker-search-icon");
    (0, import_obsidian11.setIcon)(searchIcon, "search");
    const input = search.createEl("input", {
      type: "text",
      placeholder: this.t("fontPickerSearchPlaceholder")
    });
    input.addClass("workbench-font-picker-search-input");
    this.searchEl = input;
    input.addEventListener("input", () => {
      this.query = input.value;
      this.hintKey = null;
      this.renderResults();
      if (this.resultsEl)
        this.resultsEl.scrollTop = 0;
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.isComposing)
        return;
      event.preventDefault();
      const text = input.value.trim();
      if (!text)
        return;
      const canonical = this.installed.find((name) => name.toLowerCase() === text.toLowerCase());
      if (!this.addEntry(canonical != null ? canonical : text))
        return;
      input.value = "";
      this.query = "";
      this.renderResults();
      input.focus();
    });
    const chips = contentEl.createDiv("workbench-font-picker-chips");
    for (const quick of FONT_QUICK_INSERTS) {
      const chip = chips.createEl("button", {
        cls: "workbench-theme-font-chip",
        text: this.t(quick.labelKey)
      });
      chip.title = quick.value;
      chip.addEventListener("click", () => {
        this.addEntry(quick.value);
      });
    }
    this.resultsEl = contentEl.createDiv("workbench-font-picker-results");
    this.footerEl = contentEl.createDiv("workbench-font-picker-footer");
    this.renderSelected();
    this.renderResults();
    void this.loadFonts();
    input.focus();
  }
  /** 字体枚举一次会话只做一次；这里只负责在 Promise 落地后补渲染。 */
  async loadFonts() {
    var _a;
    try {
      const result = await enumerateSystemFonts();
      this.installed = result.fonts;
      this.source = result.source;
    } catch (e) {
      this.installed = [];
      this.source = "builtin";
    }
    this.loading = false;
    if ((_a = this.resultsEl) == null ? void 0 : _a.isConnected)
      this.renderResults();
  }
  /* ==================== 已选列表 ==================== */
  renderSelected() {
    const list = this.selectedEl;
    if (!list)
      return;
    list.empty();
    if (this.resetEl)
      this.resetEl.disabled = this.entries.length === 0;
    if (this.entries.length === 0) {
      list.createDiv({ cls: "workbench-font-picker-empty", text: this.t("fontPickerEmptySelected") });
      return;
    }
    const labels = this.labels();
    this.entries.forEach((entry, index) => {
      const row = list.createDiv("workbench-font-picker-row");
      row.draggable = false;
      const handle = row.createSpan({ cls: "workbench-font-picker-handle" });
      (0, import_obsidian11.setIcon)(handle, "grip-vertical");
      handle.title = this.t("fontPickerDrag");
      handle.setAttribute("tabindex", "-1");
      this.armDragFromHandle(row, handle);
      const name = row.createSpan({ cls: "workbench-font-picker-row-name" });
      const family = fontEntryFamily(entry);
      const ref = fontVarRef(entry);
      if (ref) {
        name.textContent = labels[ref];
        name.addClass("is-ref");
      } else if (!family) {
        name.textContent = entry;
        name.addClass("is-ref");
      } else {
        name.textContent = family;
        name.style.fontFamily = fontEntryCss(entry);
        if (!this.probe.has(family)) {
          row.addClass("is-missing");
          row.createSpan({
            cls: "workbench-font-picker-row-hint mod-warning",
            text: this.t("fontPickerNotInstalled")
          });
        }
      }
      const remove = row.createEl("button", { cls: "clickable-icon workbench-font-picker-remove" });
      (0, import_obsidian11.setIcon)(remove, "x");
      remove.title = this.t("fontPickerRemove");
      remove.addEventListener("click", () => {
        this.entries.splice(index, 1);
        this.hintKey = null;
        this.commit();
      });
      this.bindRowDrag(row, index);
    });
  }
  /** 按住把手才允许拖拽；窗口任意处松开都要复位，避免武装状态残留。 */
  armDragFromHandle(row, handle) {
    handle.addEventListener("mousedown", (event) => {
      if (event.button !== 0)
        return;
      this.armedFromHandle = true;
      row.draggable = true;
      const clearOnce = () => {
        window.removeEventListener("mouseup", clearOnce, true);
        this.armedFromHandle = false;
        row.draggable = false;
      };
      window.addEventListener("mouseup", clearOnce, true);
    });
    handle.addEventListener("mouseup", () => {
      this.armedFromHandle = false;
      row.draggable = false;
    });
  }
  bindRowDrag(row, index) {
    row.addEventListener("dragstart", (event) => {
      if (!this.armedFromHandle) {
        event.preventDefault();
        return;
      }
      this.dragIndex = index;
      this.dropIndex = null;
      row.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(index));
      }
    });
    row.addEventListener("dragover", (event) => {
      if (this.dragIndex === null)
        return;
      event.preventDefault();
      if (event.dataTransfer)
        event.dataTransfer.dropEffect = "move";
      const rect = row.getBoundingClientRect();
      const pos = event.clientY < rect.top + rect.height / 2 ? index : index + 1;
      if (pos !== this.dropIndex) {
        this.dropIndex = pos;
        this.paintDropIndicator();
      }
    });
    row.addEventListener("dragleave", (event) => {
      var _a;
      const next = event.relatedTarget;
      if (next && ((_a = this.selectedEl) == null ? void 0 : _a.contains(next)))
        return;
      this.clearDropIndicator();
    });
    row.addEventListener("drop", (event) => {
      event.preventDefault();
      if (this.dragIndex === null)
        return;
      const rect = row.getBoundingClientRect();
      const to = event.clientY < rect.top + rect.height / 2 ? index : index + 1;
      const from = this.dragIndex;
      this.dragIndex = null;
      this.clearRowClasses();
      this.moveEntry(from, to);
    });
    row.addEventListener("dragend", () => {
      this.dragIndex = null;
      this.clearRowClasses();
    });
  }
  /** 把 from 处的条目移动到 to 插入位（0..length）。 */
  moveEntry(from, to) {
    if (from < 0 || from >= this.entries.length)
      return;
    let insertAt = to;
    if (from < insertAt)
      insertAt -= 1;
    if (insertAt === from)
      return;
    const [moved] = this.entries.splice(from, 1);
    this.entries.splice(insertAt, 0, moved);
    this.hintKey = null;
    this.commit();
  }
  clearDropIndicator() {
    this.dropIndex = null;
    if (!this.selectedEl)
      return;
    for (const child of Array.from(this.selectedEl.children)) {
      child.classList.remove("is-drop-before", "is-drop-after");
    }
  }
  paintDropIndicator() {
    const rows = this.selectedEl ? Array.from(this.selectedEl.children) : [];
    for (const row of rows)
      row.classList.remove("is-drop-before", "is-drop-after");
    if (this.dropIndex === null || rows.length === 0)
      return;
    if (this.dropIndex < rows.length) {
      rows[this.dropIndex].classList.add("is-drop-before");
    } else {
      rows[rows.length - 1].classList.add("is-drop-after");
    }
  }
  clearRowClasses() {
    this.clearDropIndicator();
    this.armedFromHandle = false;
    if (!this.selectedEl)
      return;
    for (const child of Array.from(this.selectedEl.children)) {
      child.classList.remove("is-dragging");
      child.draggable = false;
    }
  }
  /* ==================== 搜索 / 结果 ==================== */
  renderResults() {
    const list = this.resultsEl;
    const footer = this.footerEl;
    if (!list || !footer)
      return;
    const previousScroll = list.scrollTop;
    list.empty();
    footer.empty();
    if (this.loading) {
      list.createDiv({ cls: "workbench-font-picker-empty", text: this.t("fontPickerLoading") });
    } else {
      const terms = this.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const matched = [];
      let total = 0;
      for (const name of this.installed) {
        if (terms.length > 0) {
          const lower = name.toLowerCase();
          if (!terms.every((term) => lower.includes(term)))
            continue;
        }
        total += 1;
        if (matched.length < RESULT_CAP)
          matched.push(name);
      }
      if (matched.length === 0) {
        list.createDiv({ cls: "workbench-font-picker-empty", text: this.t("fontPickerNoMatch") });
      } else {
        for (const name of matched)
          this.renderResultRow(list, name);
      }
      if (total > matched.length) {
        footer.createDiv({
          cls: "workbench-font-picker-footer-line",
          text: this.t("fontPickerMoreResults").replace("{count}", String(total - matched.length))
        });
      }
    }
    if (!this.loading && this.source === "builtin") {
      footer.createDiv({
        cls: "workbench-font-picker-footer-line mod-warning",
        text: this.t("fontPickerBuiltinFallback")
      });
    }
    if (this.hintKey) {
      footer.createDiv({
        cls: "workbench-font-picker-footer-line mod-warning",
        text: this.t(this.hintKey)
      });
    }
    const manual = this.query.trim();
    if (manual) {
      footer.createDiv({
        cls: "workbench-font-picker-footer-line",
        text: this.t("fontPickerManualHint").replace("{name}", manual)
      });
    }
    list.scrollTop = previousScroll;
  }
  renderResultRow(list, name) {
    const row = list.createDiv("workbench-font-picker-result");
    row.style.fontFamily = fontEntryCss(name);
    row.createSpan({ cls: "workbench-font-picker-result-name", text: name });
    if (this.hasEntry(name)) {
      row.addClass("is-selected");
      const check = row.createSpan({ cls: "workbench-font-picker-result-check" });
      (0, import_obsidian11.setIcon)(check, "check");
      row.setAttribute("aria-disabled", "true");
      return;
    }
    row.addEventListener("click", () => {
      var _a;
      if (this.addEntry(name))
        (_a = this.searchEl) == null ? void 0 : _a.focus();
    });
  }
  /* ==================== 变更 ==================== */
  /**
   * 追加条目。返回 false 表示一个都没加入（已存在 / 无法净化 / 达到上限）。
   * 手动输入、点击结果、快捷 chip 都走这里，所以恶意文本永远过同一道 sanitizer。
   * 手动输入允许粘贴整段栈（`Inter, sans-serif`）：按净化后的顺序逐项追加。
   */
  addEntry(raw) {
    const parsed = fontStackEntries(raw);
    if (parsed.length === 0) {
      this.showHint("fontPickerManualInvalid");
      return false;
    }
    let added = false;
    let capped = false;
    for (const entry of parsed) {
      if (this.hasEntry(entry))
        continue;
      if (this.entries.length >= MAX_FONT_STACK_ENTRIES) {
        capped = true;
        break;
      }
      const next = fontStackEntries([...this.entries, entry].join(", "));
      if (next.length === this.entries.length) {
        capped = true;
        break;
      }
      this.entries = next;
      added = true;
    }
    if (!added) {
      if (capped)
        this.showHint("fontPickerFull");
      else {
        this.hintKey = null;
        this.renderResults();
      }
      return false;
    }
    if (capped)
      this.hintKey = "fontPickerFull";
    else
      this.hintKey = null;
    this.commit();
    return true;
  }
  hasEntry(name) {
    const key = fontEntryKey(name);
    return this.entries.some((entry) => fontEntryKey(entry) === key);
  }
  showHint(key) {
    this.hintKey = key;
    this.renderResults();
  }
  /**
   * 唯一的提交口：数组 → join → fontStackEntries（normalizeFontStack 的数组形态，
   * 与文件解析共用同一个净化函数）。超项数 / 超长度的条目在这里被收敛，
   * 界面显示的顺序就是落盘顺序。
   */
  commit() {
    this.entries = fontStackEntries(this.entries.join(", "));
    this.onChange([...this.entries]);
    this.renderSelected();
    this.renderResults();
  }
  onClose() {
    this.contentEl.empty();
    this.selectedEl = null;
    this.resultsEl = null;
    this.footerEl = null;
    this.resetEl = null;
    this.searchEl = null;
  }
};

// src/modals/WorkbenchThemeModal.ts
var RADIUS_OPTIONS = [
  { value: "none", labelKey: "radiusNone" },
  { value: "xs", labelKey: "radiusXs" },
  { value: "sm", labelKey: "radiusSm" },
  { value: "md", labelKey: "radiusMd" },
  { value: "lg", labelKey: "radiusLg" }
];
var TEXTURE_OPTIONS = [
  { value: "none", labelKey: "axisTextureNone" },
  { value: "dots", labelKey: "axisTextureDots" },
  { value: "grid", labelKey: "axisTextureGrid" }
];
var CARD_TEXTURE_OPTIONS = [
  { value: "none", labelKey: "cardTextureNone" },
  { value: "grid", labelKey: "cardTextureGrid" },
  { value: "diagonal", labelKey: "cardTextureDiagonal" },
  { value: "noise", labelKey: "cardTextureNoise" },
  { value: "map", labelKey: "cardTextureMap" }
];
var TITLE_WEIGHT_OPTIONS = [
  { value: "400", labelKey: "titleWeightRegular" },
  { value: "500", labelKey: "titleWeightMedium" },
  { value: "600", labelKey: "titleWeightSemibold" },
  { value: "700", labelKey: "titleWeightBold" },
  { value: "800", labelKey: "titleWeightHeavy" }
];
var NAV_ALIGN_OPTIONS = [
  { value: "left", labelKey: "navAlignLeft" },
  { value: "center", labelKey: "navAlignCenter" },
  { value: "right", labelKey: "navAlignRight" }
];
var DECOR_OPTIONS = [
  { value: "none", labelKey: "axisDecorNone" },
  { value: "hud", labelKey: "axisDecorHud" },
  { value: "cut", labelKey: "axisDecorCut" }
];
var FRAME_OPTIONS = [
  { value: "none", labelKey: "frameStyleNone" },
  { value: "hud", labelKey: "frameStyleHud" }
];
var FRAME_MOTION_OPTIONS = [
  { value: "off", labelKey: "frameStyleStatic" },
  { value: "telemetry", labelKey: "frameMotionTelemetry" },
  { value: "breathe", labelKey: "frameMotionBreathe" },
  { value: "dataflow", labelKey: "frameMotionDataflow" },
  { value: "scan", labelKey: "frameMotionScan" }
];
var GLOW_MOTION_OPTIONS = [
  { value: "off", labelKey: "glowMotionOff" },
  { value: "flow", labelKey: "glowMotionFlow" },
  { value: "breathe", labelKey: "glowMotionBreathe" },
  { value: "aurora", labelKey: "glowMotionAurora" },
  { value: "sheen", labelKey: "glowMotionSheen" },
  { value: "scan", labelKey: "glowMotionScan" },
  { value: "spotlight", labelKey: "glowMotionSpotlight" }
];
var NAV_STYLE_OPTIONS = [
  { value: "tabs", labelKey: "navStyleTabs" },
  { value: "underline", labelKey: "navStyleUnderline" }
];
var NAV_TEXTURE_OPTIONS = [
  { value: "none", labelKey: "navTextureNone" },
  { value: "fog", labelKey: "navTextureFog" },
  { value: "brushed", labelKey: "navTextureBrushed" },
  { value: "carbon", labelKey: "navTextureCarbon" },
  { value: "topo", labelKey: "navTextureTopo" },
  { value: "dots", labelKey: "navTextureDots" }
];
var BORDER_OPTIONS = [
  { value: "none", labelKey: "borderNone" },
  { value: "thin", labelKey: "borderThin" },
  { value: "medium", labelKey: "borderMedium" },
  { value: "strong", labelKey: "borderStrong" }
];
var SCROLLBAR_SHAPE_OPTIONS = [
  { value: "follow", labelKey: "scrollbarShapeFollow" },
  { value: "round", labelKey: "scrollbarShapeRound" },
  { value: "square", labelKey: "scrollbarShapeSquare" }
];
var DEFAULT_CHOICE = "";
var THEME_TABS = [
  { id: "global", labelKey: "tabGlobal" },
  { id: "nav", labelKey: "tabNav" },
  { id: "card", labelKey: "tabCard" },
  { id: "fonts", labelKey: "tabFonts" }
];
function expandShortHex(value) {
  const match = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value.trim());
  if (!match)
    return value.trim();
  return `#${match[1]}${match[1]}${match[2]}${match[2]}${match[3]}${match[3]}`;
}
var WorkbenchThemeModal = class extends import_obsidian12.Modal {
  constructor(app, lang, opts) {
    var _a, _b, _c, _d, _e;
    super(app);
    this.isCustom = false;
    this.styleChoice = DEFAULT_CHOICE;
    /** 上次在这个看板里选过的样式 id：只用于回显下拉，不参与落盘判定。 */
    this.rememberedStyleId = "";
    /** 当前页签。重绘（改任何参数都可能触发）后要保持在同一页。 */
    this.activeTab = "global";
    /** 顶部「已自定义」标记：滑动参数不触发整窗重绘，改动时直接点亮。 */
    this.customBadgeEl = null;
    this.nameError = false;
    /** 只有点过「保存」才置 true；onClose 用它区分保存关闭与取消/关闭。 */
    this.saved = false;
    /** 保存进行中：宿主落盘是 async，连点两次不能重复提交。 */
    this.saving = false;
    /** 移除 enableModalDrag 注册的监听；onClose 必调。 */
    this.dragCleanup = null;
    this.lang = lang;
    this.opts = opts;
    if (opts.mode === "library") {
      this.name = (_b = (_a = opts.initial) == null ? void 0 : _a.name) != null ? _b : "";
      this.id = ((_c = opts.initial) == null ? void 0 : _c.id) || null;
      this.config = opts.initial ? { ...themeStyleConfig(opts.initial) } : { ...DEFAULT_WORKBENCH_THEME };
    } else {
      this.name = "";
      this.id = null;
      const setting = opts.setting;
      if ((setting == null ? void 0 : setting.kind) === "custom") {
        this.isCustom = true;
        this.rememberedStyleId = (_d = opts.initialStyleChoice) != null ? _d : "";
        this.styleChoice = DEFAULT_CHOICE;
        this.config = { ...setting.config };
      } else if ((setting == null ? void 0 : setting.kind) === "style") {
        this.styleChoice = setting.style;
        const def = findThemeStyle(setting.style, opts.userStyles, opts.hiddenStyleIds);
        this.config = def ? { ...themeStyleConfig(def) } : { ...DEFAULT_WORKBENCH_THEME };
      } else {
        this.rememberedStyleId = (_e = opts.initialStyleChoice) != null ? _e : "";
        this.styleChoice = DEFAULT_CHOICE;
        this.config = resolveWorkbenchThemeConfig(null, opts.userStyles, opts.fallbackStyleId, opts.hiddenStyleIds);
      }
    }
  }
  t(key) {
    return lookup(settingsI18n, this.lang, key);
  }
  /** workbench 模式：当前草稿对应的持久化 setting。 */
  buildSetting() {
    if (this.isCustom)
      return { kind: "custom", config: { ...this.config } };
    if (this.styleChoice === DEFAULT_CHOICE)
      return null;
    return { kind: "style", style: this.styleChoice };
  }
  /** 把当前草稿推给渲染器做即时预览；无效的强调色输入不进入预览（避免 token 被清空）。 */
  emitPreview() {
    if (this.opts.mode !== "workbench")
      return;
    this.saved = false;
    this.opts.onPreview(this.buildSetting());
  }
  /** 任何轴/强调色被改动 → 草稿变成自定义配置，样式下拉切到「自定义」。 */
  markCustom() {
    var _a;
    this.isCustom = true;
    (_a = this.customBadgeEl) == null ? void 0 : _a.classList.remove("is-hidden");
    this.emitPreview();
  }
  onOpen() {
    this.modalEl.addClass("workbench-theme-modal");
    this.dragCleanup = enableModalDrag(this);
    this.render();
  }
  render() {
    var _a, _b;
    const { contentEl } = this;
    const scrollTop = (_b = (_a = contentEl.querySelector(".workbench-theme-body")) == null ? void 0 : _a.scrollTop) != null ? _b : 0;
    contentEl.empty();
    this.customBadgeEl = null;
    this.setTitle(this.t(this.opts.mode === "library" ? "libraryModalTitle" : "themeModalTitle"));
    const head = contentEl.createDiv("workbench-theme-head");
    if (this.opts.mode === "library") {
      this.renderName(head);
    } else {
      this.renderStyleChoice(head);
    }
    this.renderTabBar(contentEl.createDiv("workbench-theme-tabs"));
    const body = contentEl.createDiv("workbench-theme-body");
    this.renderActivePane(body);
    body.scrollTop = scrollTop;
    const btnDiv = contentEl.createDiv({ cls: "modal-button-container" });
    if (this.opts.mode === "workbench") {
      const workbenchOpts = this.opts;
      const resetBtn = btnDiv.createEl("button", { text: this.t("themeReset") });
      resetBtn.addEventListener("click", () => {
        var _a2;
        const styleId = this.displayedStyleId();
        const def = findThemeStyle(styleId, workbenchOpts.userStyles, workbenchOpts.hiddenStyleIds);
        this.isCustom = false;
        this.styleChoice = styleId || DEFAULT_CHOICE;
        if (styleId)
          (_a2 = workbenchOpts.onStyleChoiceChange) == null ? void 0 : _a2.call(workbenchOpts, styleId);
        this.config = def ? { ...themeStyleConfig(def) } : { ...DEFAULT_WORKBENCH_THEME };
        this.emitPreview();
        this.render();
      });
    }
    if (this.opts.mode === "workbench" && this.opts.onSaveAsStyle) {
      const saveAs = this.opts.onSaveAsStyle;
      const saveToBtn = btnDiv.createEl("button", { text: this.t("styleSaveTo") });
      saveToBtn.addEventListener("click", (event) => {
        const opts2 = this.opts;
        if (opts2.mode !== "workbench")
          return;
        const styles = listThemeStyles(opts2.userStyles, opts2.hiddenStyleIds, opts2.styleOrder);
        if (styles.length === 0)
          return;
        const menu = new import_obsidian12.Menu();
        for (const target of styles) {
          const label = target.id === "default" ? this.t("styleDefaultLabel") : target.name;
          menu.addItem(
            (item) => item.setTitle(label).onClick(() => {
              void Promise.resolve(saveAs({ ...this.config, id: target.id, name: target.name })).then(() => new import_obsidian12.Notice(this.t("styleUpdatedNotice").replace("{name}", label))).catch((error) => {
                console.error("[block-workbench] failed to save the style", error);
                new import_obsidian12.Notice(this.lang === "zh" ? "\u6837\u5F0F\u4FDD\u5B58\u5931\u8D25" : "Failed to save the style");
              });
            })
          );
        }
        menu.showAtMouseEvent(event);
      });
    }
    const saveBtn = btnDiv.createEl("button", { text: this.t("save"), cls: "mod-cta" });
    saveBtn.addEventListener("click", () => {
      void this.save();
    });
    body.scrollTop = scrollTop;
  }
  /**
   * 保存：校验仍在弹窗里做（不合法就重绘报错，用户的输入不丢），然后把草稿交给宿主。
   * 这里必须 await——宿主的 onSave 要落盘（渲染器还会核一次磁盘），不 await 就 close
   * 等于「保存结果没人管」：失败只留下一个 Notice，弹窗已经关了，输入也一起没了。
   * 字体在每次选择/排序时就已经按 normalizeFontStack 写回 config，所以没有额外的草稿窗口期。
   */
  async save() {
    var _a;
    if (this.saving)
      return;
    const opts = this.opts;
    if (opts.mode === "library") {
      const name = this.name.trim();
      if (!name) {
        this.nameError = true;
        this.render();
        return;
      }
      const def = { id: (_a = this.id) != null ? _a : crypto.randomUUID(), name, ...this.config };
      await this.commitSave(() => opts.onSave(def));
      return;
    }
    await this.commitSave(() => opts.onSave(this.buildSetting()));
  }
  /** 真正调用宿主保存：成功才置 saved + 关窗；失败报错并留在弹窗里（saved 仍为 false）。 */
  async commitSave(run) {
    if (this.saving)
      return;
    this.saving = true;
    try {
      await run();
    } catch (error) {
      this.saving = false;
      this.emitPreview();
      console.error("[block-workbench] failed to save appearance", error);
      new import_obsidian12.Notice(this.lang === "zh" ? "\u5916\u89C2\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BBE\u7F6E\u5DF2\u4FDD\u7559\uFF0C\u8BF7\u91CD\u8BD5" : "Failed to save the appearance; your settings were kept. Please try again.");
      return;
    }
    this.saving = false;
    this.saved = true;
    if (this.opts.mode === "workbench") {
      new import_obsidian12.Notice(this.t("themeSaved"));
      return;
    }
    this.close();
  }
  /** library 模式：样式名称（必填）。 */
  renderName(container) {
    new import_obsidian12.Setting(container).setName(this.t("styleName")).addText((txt) => txt.setPlaceholder(this.t("styleNamePlaceholder")).setValue(this.name).onChange((v) => {
      this.name = v;
      this.nameError = false;
    }));
    if (this.nameError) {
      const err = container.createDiv("workbench-theme-error");
      err.textContent = this.t("styleNameRequired");
    }
  }
  /** 下拉里当前显示（也就是「当前所选」）的样式 id：显式选择 > 本看板上次选的 > 第一份。 */
  displayedStyleId() {
    var _a, _b;
    const opts = this.opts;
    if (opts.mode !== "workbench")
      return "";
    const styles = listThemeStyles(opts.userStyles, opts.hiddenStyleIds, opts.styleOrder);
    if (styles.some((def) => def.id === this.styleChoice))
      return this.styleChoice;
    if (styles.some((def) => def.id === this.rememberedStyleId))
      return this.rememberedStyleId;
    return (_b = (_a = styles[0]) == null ? void 0 : _a.id) != null ? _b : "";
  }
  /** workbench 模式：样式选择器（默认样式 / 内置样式 / 用户样式）。 */
  renderStyleChoice(container) {
    const opts = this.opts;
    if (opts.mode !== "workbench")
      return;
    const styles = listThemeStyles(opts.userStyles, opts.hiddenStyleIds, opts.styleOrder);
    const setting = new import_obsidian12.Setting(container).setName(this.t("styleLabel"));
    const badge = setting.nameEl.createSpan({
      cls: "workbench-theme-custom-badge",
      text: this.t("styleCustomLabel")
    });
    badge.classList.toggle("is-hidden", !this.isCustom);
    this.customBadgeEl = badge;
    setting.addDropdown((dd) => {
      for (const def of styles) {
        dd.addOption(def.id, def.id === "default" ? this.t("styleDefaultLabel") : def.name);
      }
      const shown = this.displayedStyleId();
      if (shown)
        dd.setValue(shown);
      dd.onChange((v) => {
        var _a;
        if (!v)
          return;
        this.isCustom = false;
        this.styleChoice = v;
        (_a = opts.onStyleChoiceChange) == null ? void 0 : _a.call(opts, v);
        const def = findThemeStyle(v, opts.userStyles, opts.hiddenStyleIds);
        this.config = def ? { ...themeStyleConfig(def) } : { ...DEFAULT_WORKBENCH_THEME };
        this.emitPreview();
        this.render();
      });
    });
  }
  /**
   * 卡片标题不透明度：只驱动标题栏底色（--workbench-block-title-fill），标题文字与按钮不受影响。
   * 与卡片不透明度同理：拖动即预览，因此不走 render()；markCustom() 会把样式下拉切到「自定义」。
   */
  renderBlockTitleFill(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisBlockTitleFill")).addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.config.blockTitleFill).setDynamicTooltip().onChange((v) => {
        this.config.blockTitleFill = v;
        this.markCustom();
      })
    );
  }
  /**
   * 卡片不透明度：只驱动卡片底色（--workbench-block-fill），文字与内容不受影响。
   * 拖动即预览，因此不走 render()；markCustom() 会把样式下拉切到「自定义」。
   */
  renderBlockFill(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisBlockFill")).addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.config.blockFill).setDynamicTooltip().onChange((v) => {
        this.config.blockFill = v;
        this.markCustom();
      })
    );
  }
  /**
   * 卡片模糊：只驱动卡片元素上的 backdrop-filter（--workbench-block-blur），
   * 标题栏作为卡片子元素自动透出同一份模糊结果。
   * 拖动即预览，因此不走 render()；markCustom() 会把样式下拉切到「自定义」。
   */
  renderBlockBlur(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisBlockBlur")).addSlider(
      (slider) => slider.setLimits(0, 24, 1).setValue(this.config.blockBlur).setDynamicTooltip().onChange((v) => {
        this.config.blockBlur = v;
        this.markCustom();
      })
    );
  }
  /**
   * 颜色轴（滚动条滑块 / 轨道）：交互对齐 Obsidian 外观 → 主题色。
   * 圆圈色块点开原生取色面板（`Setting.addColorPicker`），左边一个重置按钮把本轴写回
   * `resetValue`（默认清空；强调色由 write 折叠成 'obsidian'，页面背景色写 #000000）。
   * 空轴时色块显示该轴空值真正生效的颜色（像主题色那一行显示当前强调色），
   * 所以看到的是真实效果而不是占位色。
   */
  renderColorAxis(container, spec) {
    var _a;
    const { labelKey, read, write, fallbackCss, disabled = false } = spec;
    const resetValue = (_a = spec.resetValue) != null ? _a : "";
    const setting = new import_obsidian12.Setting(container).setName(this.t(labelKey));
    if (disabled)
      setting.setClass("workbench-setting-disabled");
    const current = read();
    const pickerStart = this.colorPickerStart(current, fallbackCss);
    const isResetValue = (v) => !v || resetValue !== "" && v.trim().toLowerCase() === resetValue.toLowerCase();
    let resetBtn = null;
    setting.addExtraButton((btn) => {
      var _a2;
      resetBtn = btn;
      btn.setIcon("rotate-ccw").setTooltip(this.t((_a2 = spec.resetTooltipKey) != null ? _a2 : "axisColorFollow")).setDisabled(disabled || isResetValue(current)).onClick(() => {
        if (disabled)
          return;
        write(resetValue);
        this.markCustom();
        this.render();
      });
    });
    setting.addColorPicker(
      (picker) => picker.setValue(pickerStart).setDisabled(disabled).onChange((v) => {
        if (disabled)
          return;
        write(v);
        resetBtn == null ? void 0 : resetBtn.setDisabled(isResetValue(v));
        this.markCustom();
      })
    );
    if (spec.onCommit) {
      const onCommit = spec.onCommit;
      const input = setting.controlEl.querySelector('input[type="color"]');
      input == null ? void 0 : input.addEventListener("change", () => onCommit());
    }
  }
  /**
   * 取色器的起点：空轴显示「空值的实际含义」（命名调色板的色或 Obsidian 当前生效值）；
   * 有值时必须先展开 3 位 hex，否则控件显示成黑色并在下次改动时把 `#rgb` 覆盖成 `#000000`。
   * 展开后仍不是合法 hex（手写坏值）就退回 fallback，绝不把垃圾喂给控件。
   */
  colorPickerStart(current, fallbackCss) {
    const expanded = expandShortHex(current);
    return HEX_COLOR_RE.test(expanded) ? expanded : this.resolvedHex(fallbackCss);
  }
  /** 「跟随强调色」的轴用的取色器起点：--workbench-accent 定义在看板根上，弹窗里解析不到。 */
  accentCss() {
    return this.config.accent === "obsidian" ? "var(--interactive-accent)" : this.config.accent;
  }
  /** 页签栏：全局 / 导航 / 卡片 / 字体。翻页只重绘参数区，外部状态（样式选择、草稿）都不变。 */
  renderTabBar(container) {
    for (const tab of THEME_TABS) {
      const btn = container.createEl("button", { cls: "workbench-theme-tab", text: this.t(tab.labelKey) });
      if (tab.id === this.activeTab)
        btn.addClass("is-active");
      btn.addEventListener("click", () => {
        if (this.activeTab === tab.id)
          return;
        this.activeTab = tab.id;
        this.render();
      });
    }
  }
  renderActivePane(container) {
    switch (this.activeTab) {
      case "nav":
        this.renderNavPane(container);
        return;
      case "card":
        this.renderCardPane(container);
        return;
      case "fonts":
        this.renderFonts(container);
        return;
      default:
        this.renderGlobalPane(container);
    }
  }
  /** 全局：主视觉、画布底色与页面布局。 */
  renderGlobalPane(container) {
    this.renderGroupTitle(container, "globalGroupStyle");
    this.renderColorAxis(container, {
      labelKey: "axisAccent",
      read: () => this.config.accent === "obsidian" ? "" : this.config.accent,
      write: (v) => {
        this.config.accent = v ? v : "obsidian";
      },
      fallbackCss: "var(--interactive-accent)",
      // 强调色一变，所有「跟随强调色」的色块都要重算起点色，否则弹窗里还停着旧颜色。
      onCommit: () => this.render()
    });
    this.renderGroupTitle(container, "globalGroupFrame");
    this.renderEnum(container, "axisFrame", FRAME_OPTIONS, this.config.frame, (v) => {
      this.config.frame = v;
      this.markCustom();
      this.render();
    });
    this.renderEnum(
      container,
      "axisFrameMotion",
      FRAME_MOTION_OPTIONS,
      this.config.frameMotion,
      (v) => {
        this.config.frameMotion = v;
        this.markCustom();
      },
      void 0,
      this.config.frame === "none"
    );
    this.renderGroupTitle(container, "globalGroupCanvas");
    this.renderColorAxis(container, {
      labelKey: "axisSurfaceBg",
      // 空值与纯黑都算「已重置」：色块显示黑色，重置按钮置灰（再点也不会有变化）。
      read: () => this.config.surfaceBg === "" || this.config.surfaceBg === "#000000" ? "" : this.config.surfaceBg,
      write: (v) => {
        this.config.surfaceBg = v ? v : "#000000";
      },
      fallbackCss: "#000000",
      resetTooltipKey: "axisColorResetBlack",
      resetValue: "#000000"
    });
    this.renderPageOverlayFill(container);
    this.renderEnum(container, "axisTexture", TEXTURE_OPTIONS, this.config.texture, (v) => {
      this.config.texture = v;
      this.markCustom();
    });
    this.renderGroupTitle(container, "globalGroupLayout");
    this.renderPagePad(container);
    this.renderDensity(container);
  }
  /** 页面背景色压在最底层背景图/视频上的不透明度；0 = 不压暗。 */
  renderPageOverlayFill(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisPageOverlayFill")).addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.config.pageOverlayFill).setDynamicTooltip().onChange((v) => {
        this.config.pageOverlayFill = v;
        this.markCustom();
      })
    );
  }
  /** 页面内边距：只改内容区留白，卡片自身的 12px 内边距不动。 */
  renderPagePad(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisPagePad")).addSlider(
      (slider) => slider.setLimits(0, 48, 1).setValue(this.config.pagePad).setDynamicTooltip().onChange((v) => {
        this.config.pagePad = v;
        this.markCustom();
      })
    );
  }
  /** 卡片间距：和页面内边距同一套滑块（0–48），旧版三档枚举已折叠成 px。 */
  renderDensity(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisDensity")).addSlider(
      (slider) => slider.setLimits(0, 48, 1).setValue(this.config.density).setDynamicTooltip().onChange((v) => {
        this.config.density = v;
        this.markCustom();
      })
    );
  }
  /** 滚动条宽度：只改滑轨粗细，1–8px。 */
  renderScrollbarWidth(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisScrollbarWidth")).addSlider(
      (slider) => slider.setLimits(1, 8, 1).setValue(this.config.scrollbarWidth).setDynamicTooltip().onChange((v) => {
        this.config.scrollbarWidth = v;
        this.markCustom();
      })
    );
  }
  /** 滚动条滑块不透明度：只让滑块透。 */
  renderScrollbarThumbFill(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisScrollbarThumbFill")).addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.config.scrollbarThumbFill).setDynamicTooltip().onChange((v) => {
        this.config.scrollbarThumbFill = v;
        this.markCustom();
      })
    );
  }
  /** 滚动条背景不透明度：0 = 只看到滑块；颜色仍取「滚动条背景色」。 */
  renderScrollbarTrackFill(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisScrollbarTrackFill")).addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.config.scrollbarTrackFill).setDynamicTooltip().onChange((v) => {
        this.config.scrollbarTrackFill = v;
        this.markCustom();
      })
    );
  }
  /** 导航：导航栏 / 导航项 / 导航布局。 */
  renderNavPane(container) {
    this.renderGroupTitle(container, "navGroupBar");
    this.renderNavHeight(container);
    this.renderColorRow(
      container,
      "axisNavBg",
      () => this.config.navBg,
      (v) => {
        this.config.navBg = v;
      },
      null,
      "var(--background-primary)"
    );
    this.renderNavFill(container);
    this.renderNavBlur(container);
    this.renderEnum(container, "axisNavTexture", NAV_TEXTURE_OPTIONS, this.config.navTexture, (v) => {
      this.config.navTexture = v;
      this.markCustom();
    });
    this.renderGroupTitle(container, "navGroupItems");
    this.renderEnum(container, "axisNavStyle", NAV_STYLE_OPTIONS, this.config.navStyle, (v) => {
      this.config.navStyle = v;
      this.markCustom();
    });
    this.renderColorRow(
      container,
      "axisNavText",
      () => this.config.navText,
      (v) => {
        this.config.navText = v;
      },
      "textMuted",
      "var(--text-muted)"
    );
    this.renderGroupTitle(container, "navGroupLayout");
    this.renderEnum(container, "axisNavAlign", NAV_ALIGN_OPTIONS, this.config.navAlign, (v) => {
      this.config.navAlign = v;
      this.markCustom();
    });
    this.renderTextAxis(container, "axisNavBrand", this.config.navBrand, 48, (v) => {
      this.config.navBrand = v;
    });
    this.renderTextAxis(container, "axisNavMeta", this.config.navMeta, 64, (v) => {
      this.config.navMeta = v;
    });
  }
  renderTextAxis(container, labelKey, value, maxLength, write) {
    new import_obsidian12.Setting(container).setName(this.t(labelKey)).addText(
      (text) => text.setValue(value).onChange((v) => {
        write(v.slice(0, maxLength));
        this.markCustom();
      })
    );
  }
  renderNavHeight(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisNavHeight")).addSlider(
      (slider) => slider.setLimits(0, 72, 2).setValue(this.config.navHeight).setDynamicTooltip().onChange((v) => {
        this.config.navHeight = v;
        this.markCustom();
      })
    );
  }
  /** 卡片：卡片背景 / 边框 / 卡片标题栏 / 卡片动效 / 卡片文字 / 滚动条。 */
  renderCardPane(container) {
    this.renderGroupTitle(container, "cardGroupMaterial");
    this.renderColorRow(container, "axisPanelBg", () => this.config.panelBg, (v) => {
      this.config.panelBg = v;
    }, "panelBg", "#000000");
    this.renderBlockFill(container);
    this.renderBlockBlur(container);
    this.renderEnum(container, "axisCardTexture", CARD_TEXTURE_OPTIONS, this.config.cardTexture, (v) => {
      this.config.cardTexture = v;
      this.markCustom();
    });
    this.renderGroupTitle(container, "cardGroupShape");
    this.renderEnum(
      container,
      "axisRadius",
      RADIUS_OPTIONS,
      this.config.radius,
      (v) => {
        this.config.radius = v;
        this.markCustom();
      },
      this.config.decor === "cut" ? "axisRadiusCutDisabled" : void 0,
      this.config.decor === "cut"
    );
    this.renderEnum(container, "axisDecor", DECOR_OPTIONS, this.config.decor, (v) => {
      this.config.decor = v;
      this.markCustom();
      this.render();
    });
    this.renderEnum(container, "axisBorder", BORDER_OPTIONS, this.config.border, (v) => {
      this.config.border = v;
      this.markCustom();
      this.render();
    });
    this.renderColorRow(
      container,
      "axisBorderColor",
      () => this.config.borderColor,
      (v) => {
        this.config.borderColor = v;
      },
      "border",
      this.config.accent === "obsidian" ? "var(--interactive-accent)" : this.config.accent,
      this.config.border === "none"
    );
    this.renderBorderFill(container, this.config.border === "none");
    this.renderGroupTitle(container, "cardGroupTitle");
    this.renderColorRow(container, "axisPanelAltBg", () => this.config.panelAltBg, (v) => {
      this.config.panelAltBg = v;
    }, "panelAltBg", "#000000");
    this.renderBlockTitleFill(container);
    this.renderEnum(container, "axisBlockTitleTexture", CARD_TEXTURE_OPTIONS, this.config.blockTitleTexture, (v) => {
      this.config.blockTitleTexture = v;
      this.markCustom();
    });
    this.renderNodeLabel(container);
    this.renderGroupTitle(container, "cardGroupMotion");
    this.renderGlow(container);
    this.renderGroupTitle(container, "cardGroupText");
    this.renderColorRow(container, "axisText", () => this.config.text, (v) => {
      this.config.text = v;
    }, "text", "var(--text-normal)");
    this.renderColorRow(container, "axisTextMuted", () => this.config.textMuted, (v) => {
      this.config.textMuted = v;
    }, "textMuted", "var(--text-muted)");
    this.renderGroup(container, "cardGroupScroll", (body) => {
      this.renderEnum(
        body,
        "axisScrollbarShape",
        SCROLLBAR_SHAPE_OPTIONS,
        this.config.scrollbarShape,
        (v) => {
          this.config.scrollbarShape = v;
          this.markCustom();
        }
      );
      this.renderScrollbarWidth(body);
      this.renderColorAxis(body, {
        labelKey: "axisScrollbarThumb",
        read: () => this.config.scrollbarThumb,
        write: (v) => {
          this.config.scrollbarThumb = v;
        },
        fallbackCss: this.accentCss(),
        resetTooltipKey: "axisColorFollowAccent"
      });
      this.renderScrollbarThumbFill(body);
      this.renderColorAxis(body, {
        labelKey: "axisScrollbarTrack",
        read: () => this.config.scrollbarTrack,
        write: (v) => {
          this.config.scrollbarTrack = v;
        },
        fallbackCss: "var(--scrollbar-bg)"
      });
      this.renderScrollbarTrackFill(body);
    });
  }
  /** 边框透明度：只让描边透，不影响圆角与形状。 */
  renderBorderFill(container, disabled = false) {
    const setting = new import_obsidian12.Setting(container).setName(this.t("axisBorderFill"));
    if (disabled)
      setting.setClass("workbench-setting-disabled");
    setting.addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.config.borderFill).setDynamicTooltip().setDisabled(disabled).onChange((v) => {
        this.config.borderFill = v;
        this.markCustom();
      })
    );
  }
  /** 卡片标题栏右侧 NODE 编号：开关 + 不透明度。 */
  renderNodeLabel(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisNodeLabelOn")).setDesc(this.t("axisNodeLabelOnDesc")).addToggle(
      (toggle) => toggle.setValue(this.config.nodeLabelOn).onChange((v) => {
        this.config.nodeLabelOn = v;
        this.markCustom();
        this.render();
      })
    );
    const setting = new import_obsidian12.Setting(container).setName(this.t("axisNodeLabelOpacity"));
    if (!this.config.nodeLabelOn)
      setting.setClass("workbench-setting-disabled");
    setting.addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.config.nodeLabelOpacity).setDynamicTooltip().setDisabled(!this.config.nodeLabelOn).onChange((v) => {
        this.config.nodeLabelOpacity = v;
        this.markCustom();
      })
    );
  }
  /**
   * 页签内部的二级分组标题。分割线不挂在标题上，而是**分组之间**单独一条：
   * 首个分组之前没有线，因为弹窗的页签栏已经有一条分隔。
   */
  renderGroupTitle(container, key) {
    this.renderGroupSeparator(container);
    container.createEl("h4", { cls: "workbench-theme-group-title", text: this.t(key) });
  }
  /** 页签内的普通分组：标题后直接渲染内容，不再折叠。 */
  renderGroup(container, titleKey, renderBody) {
    this.renderGroupTitle(container, titleKey);
    renderBody(container);
  }
  renderGroupSeparator(container) {
    if (container.childElementCount > 0)
      container.createDiv("workbench-theme-group-sep");
  }
  /**
   * 面色行：取色器起点必须是「留空时真正生效的颜色」——命名调色板的对应值，
   * 没有调色板时才落到 Obsidian 的变量上。否则在 nord 上看卡片底色会看到与屏幕不符的色块。
   */
  renderColorRow(container, labelKey, read, write, paletteKey, obsidianVar, disabled = false) {
    var _a, _b;
    const fallback = (_b = paletteKey ? (_a = surfacePaletteOf(this.config.surface)) == null ? void 0 : _a[paletteKey] : null) != null ? _b : obsidianVar;
    this.renderColorAxis(container, { labelKey, read, write, fallbackCss: fallback, disabled });
  }
  /**
   * 导航栏底色不透明度：只让导航条底色透，页签文字与图标保持不透明。
   * 拖动即预览，因此不走 render()；markCustom() 会把样式下拉切到「自定义」。
   */
  renderNavFill(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisNavFill")).addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.config.navFill).setDynamicTooltip().onChange((v) => {
        this.config.navFill = v;
        this.markCustom();
      })
    );
  }
  /**
   * 导航栏模糊：只驱动导航条上的 backdrop-filter（--workbench-nav-blur）。
   * 与卡片模糊同一套规则：底色不透明度 100% 时模糊被完全盖住，看不出效果。
   */
  renderNavBlur(container) {
    new import_obsidian12.Setting(container).setName(this.t("axisNavBlur")).addSlider(
      (slider) => slider.setLimits(0, 24, 1).setValue(this.config.navBlur).setDynamicTooltip().onChange((v) => {
        this.config.navBlur = v;
        this.markCustom();
      })
    );
  }
  /** 卡片外观动效：效果 + 颜色。选「无」就不写 token，CSS 那条规则整条不成立。 */
  renderGlow(container) {
    const selected = this.config.glowOn ? this.config.glowMotion : "off";
    this.renderEnum(container, "axisCardMotion", GLOW_MOTION_OPTIONS, selected, (v) => {
      this.config.glowOn = v !== "off";
      if (v !== "off")
        this.config.glowMotion = v;
      this.markCustom();
    });
    this.renderColorAxis(container, {
      labelKey: "axisGlow",
      read: () => this.config.glow,
      write: (v) => {
        this.config.glow = v;
      },
      fallbackCss: this.accentCss(),
      resetTooltipKey: "axisColorFollowAccent"
    });
  }
  /**
   * 把任意 CSS 颜色（可以是 `var(--x)`、`rgb()`、hex）解成 `#rrggbb`，供取色器做起点。
   * `input[type=color]` 只认 hex；解析不了（无效声明 / 变量未定义）就退回中性灰，
   * 绝不把空值或垃圾喂给控件。
   */
  resolvedHex(cssColor) {
    const doc = this.modalEl.doc;
    const win = this.modalEl.win;
    const probe = doc.createElement("div");
    probe.style.color = cssColor;
    if (!probe.style.color)
      return "#888888";
    doc.body.appendChild(probe);
    const resolved = win.getComputedStyle(probe).color;
    probe.remove();
    const match = /^rgba?\(([^)]+)\)$/.exec(resolved);
    if (!match)
      return "#888888";
    const parts = match[1].split(",").slice(0, 3).map((v) => Math.round(Number.parseFloat(v)));
    if (parts.length < 3 || parts.some((n) => !Number.isFinite(n)))
      return "#888888";
    return `#${parts.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  }
  /**
   * 字体分组：界面字体 / 正文字体两条独立轴。
   * 空 = 跟随 Obsidian（渲染层不写 token，CSS fallback 直接命中 Obsidian 的字体设置）。
   * 每行只显示可读摘要 + 「选择字体」按钮，真正的编辑在 FontPickerModal 里；
   * 选择器回调的数组在这里 join 后立刻走 normalizeFontStack —— 与文件解析同一个净化函数，
   * 所以界面上看到的顺序就是写进注释的顺序，没有第二份草稿状态。
   */
  renderFonts(container) {
    this.renderGroupTitle(container, "typeGroupFonts");
    this.renderFontRow(container, "ui");
    this.renderFontRow(container, "body");
    this.renderGroupTitle(container, "typeGroupTitle");
    new import_obsidian12.Setting(container).setName(this.t("axisTitleScale")).addSlider(
      (slider) => slider.setLimits(80, 150, 2).setValue(this.config.titleScale).setDynamicTooltip().onChange((v) => {
        this.config.titleScale = v;
        this.markCustom();
      })
    );
    this.renderEnum(
      container,
      "axisTitleWeight",
      TITLE_WEIGHT_OPTIONS,
      String(this.config.titleWeight),
      (v) => {
        this.config.titleWeight = Number(v);
        this.markCustom();
      }
    );
    new import_obsidian12.Setting(container).setName(this.t("axisLabelTracking")).addSlider(
      (slider) => slider.setLimits(0, 30, 1).setValue(this.config.labelTracking).setDynamicTooltip().onChange((v) => {
        this.config.labelTracking = v;
        this.markCustom();
      })
    );
    new import_obsidian12.Setting(container).setName(this.t("axisUppercaseLabels")).addToggle(
      (toggle) => toggle.setValue(this.config.uppercaseLabels).onChange((v) => {
        this.config.uppercaseLabels = v;
        this.markCustom();
      })
    );
  }
  renderFontRow(container, axis) {
    const isUi = axis === "ui";
    const setting = new import_obsidian12.Setting(container).setName(this.t(isUi ? "fontUi" : "fontBody")).setClass("workbench-theme-font");
    const summary = setting.infoEl.createDiv("workbench-theme-font-summary");
    let sample = null;
    const refresh = () => this.updateFontRow(axis, summary, sample);
    setting.addButton(
      (btn) => btn.setButtonText(this.t("fontChoose")).onClick(() => this.openFontPicker(axis, refresh))
    );
    setting.addExtraButton(
      (btn) => btn.setIcon("rotate-ccw").setTooltip(this.t("fontFollowObsidian")).onClick(() => {
        this.setFontAxis(axis, "");
        refresh();
        this.markCustom();
      })
    );
    const tools = container.createDiv("workbench-theme-font-tools");
    sample = tools.createSpan("workbench-theme-font-preview");
    sample.textContent = this.t("fontPreviewSample");
    refresh();
  }
  /** 把选择器的有序数组写回 config；唯一的落盘通道。 */
  setFontAxis(axis, value) {
    const normalized = normalizeFontStack(value);
    if (axis === "ui")
      this.config.fontUi = normalized;
    else
      this.config.fontBody = normalized;
  }
  /** 只刷新这一行的摘要与样例，不触碰其它设置项。 */
  updateFontRow(axis, summary, sample) {
    const isUi = axis === "ui";
    const value = normalizeFontStack(isUi ? this.config.fontUi : this.config.fontBody);
    const entries = fontStackEntries(value);
    const labels = this.fontRefLabels();
    summary.textContent = entries.length > 0 ? entries.map((entry) => fontEntryDisplay(entry, labels)).join(", ") : this.t("fontFollowObsidianValue");
    summary.classList.toggle("is-follow", entries.length === 0);
    if (sample) {
      sample.style.fontFamily = value || (isUi ? "var(--font-interface)" : "var(--font-text)");
    }
  }
  fontRefLabels() {
    return {
      interface: this.t("fontPickerVarInterface"),
      text: this.t("fontPickerVarText"),
      monospace: this.t("fontPickerVarMono")
    };
  }
  openFontPicker(axis, refresh) {
    const entries = fontStackEntries(axis === "ui" ? this.config.fontUi : this.config.fontBody);
    new FontPickerModal(this.app, this.lang, {
      axis,
      entries,
      onChange: (next) => {
        this.setFontAxis(axis, next.join(", "));
        refresh();
        this.markCustom();
      }
    }).open();
  }
  renderEnum(container, labelKey, options, value, onPick, descKey, disabled = false) {
    const setting = new import_obsidian12.Setting(container).setName(this.t(labelKey));
    if (descKey)
      setting.setDesc(this.t(descKey));
    if (disabled)
      setting.setClass("workbench-setting-disabled");
    setting.addDropdown((dd) => {
      for (const opt of options)
        dd.addOption(opt.value, this.t(opt.labelKey));
      dd.setValue(value).setDisabled(disabled);
      dd.onChange((v) => onPick(v));
    });
  }
  onClose() {
    var _a;
    (_a = this.dragCleanup) == null ? void 0 : _a.call(this);
    this.dragCleanup = null;
    if (this.opts.mode === "workbench" && !this.saved)
      this.opts.onCancel();
    this.contentEl.empty();
  }
};

// src/modals/RenamePageModal.ts
var import_obsidian13 = require("obsidian");
var RenamePageModal = class extends import_obsidian13.Modal {
  constructor(app, initialValue, onSubmit, lang, customTitle) {
    super(app);
    this.initialValue = initialValue;
    this.onSubmit = onSubmit;
    this.customTitle = customTitle;
    this.result = initialValue;
    this.lang = lang || "zh";
  }
  rt(key) {
    return lookup(navI18n, this.lang, key);
  }
  onOpen() {
    var _a;
    const { contentEl } = this;
    this.setTitle((_a = this.customTitle) != null ? _a : this.initialValue ? this.rt("renamePage") : this.rt("addPageTitle"));
    new import_obsidian13.Setting(contentEl).setName(this.rt("name")).addText(
      (t2) => t2.setValue(this.initialValue).setPlaceholder(this.rt("namePlaceholder")).onChange((v) => {
        this.result = v;
      }).inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this.close();
          this.onSubmit(this.result);
        }
      })
    );
    new import_obsidian13.Setting(contentEl).addButton((b) => b.setButtonText(this.rt("cancel")).onClick(() => this.close())).addButton((b) => b.setButtonText(this.rt("confirm")).setCta().onClick(() => {
      this.close();
      this.onSubmit(this.result);
    }));
  }
};

// src/modals/PageNavSettingsModal.ts
var import_obsidian14 = require("obsidian");

// src/models/pageLayout.ts
var DEFAULT_ROW_HEIGHT = 120;
var ROW_HEIGHT_MIN = 40;
var ROW_HEIGHT_MAX = 400;
function clampRowHeight(value) {
  if (typeof value !== "number" || !Number.isFinite(value))
    return DEFAULT_ROW_HEIGHT;
  return Math.min(ROW_HEIGHT_MAX, Math.max(ROW_HEIGHT_MIN, Math.round(value)));
}

// src/modals/PageNavSettingsModal.ts
var MEDIA_EXTS = /* @__PURE__ */ new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "avif",
  "bmp",
  "svg",
  "mp4",
  "webm",
  "ogv",
  "ogg",
  "mov",
  "m4v"
]);
var PageNavSettingsModal = class extends import_obsidian14.Modal {
  constructor(app, lang, current, onSubmit, files = [], canMovePage = true) {
    var _a;
    super(app);
    this.lang = lang;
    this.onSubmit = onSubmit;
    this.input = null;
    this.rowHeightInput = null;
    this.rowHeightSetting = null;
    this.background = current.background || "";
    this.scrollEnabled = current.scrollEnabled;
    this.rowHeight = clampRowHeight((_a = current.rowHeight) != null ? _a : DEFAULT_ROW_HEIGHT);
    this.filePath = current.filePath;
    this.targetFilePath = current.filePath;
    this.files = files;
    this.canMovePage = canMovePage;
  }
  t(key) {
    return lookup(navI18n, this.lang, key);
  }
  onOpen() {
    const { contentEl } = this;
    this.modalEl.addClass("page-nav-settings-modal");
    this.setTitle(this.t("navSettings"));
    contentEl.createEl("p", { text: this.t("navSettingsDesc"), cls: "workbench-modal-hint" });
    new import_obsidian14.Setting(contentEl).setName(this.t("belongsToFile")).setDesc(this.canMovePage ? this.t("belongsToFileDesc") : this.t("belongsToFileSinglePage")).addDropdown((dd) => {
      for (const file of this.files)
        dd.addOption(file.path, file.label);
      if (!this.files.some((file) => file.path === this.filePath)) {
        dd.addOption(this.filePath, this.filePath);
      }
      dd.setValue(this.targetFilePath);
      dd.setDisabled(!this.canMovePage);
      dd.onChange((path) => {
        this.targetFilePath = path;
      });
    });
    new import_obsidian14.Setting(contentEl).setName(this.t("background")).addText((txt) => {
      this.input = txt;
      txt.setValue(this.background).setPlaceholder(this.t("backgroundPlaceholder")).onChange((v) => {
        this.background = v;
      });
      txt.inputEl.style.width = "340px";
    }).addExtraButton(
      (btn) => btn.setIcon("folder-open").setTooltip(this.t("backgroundBrowse")).onClick(() => {
        new MediaPickerModal(this.app, this.lang, (file) => {
          var _a;
          this.background = file.path;
          (_a = this.input) == null ? void 0 : _a.setValue(file.path);
        }).open();
      })
    ).addExtraButton((btn) => btn.setIcon("eraser").setTooltip(this.t("backgroundClear")).onClick(() => {
      var _a;
      this.background = "";
      (_a = this.input) == null ? void 0 : _a.setValue("");
    }));
    new import_obsidian14.Setting(contentEl).setName(this.t("disableScroll")).setDesc(this.t("disableScrollDesc")).addToggle((toggle) => toggle.setValue(!this.scrollEnabled).onChange((value) => {
      this.scrollEnabled = !value;
      this.syncRowHeightEnabled();
    }));
    this.rowHeightSetting = new import_obsidian14.Setting(contentEl).setName(this.t("rowHeight")).setDesc(this.t("rowHeightDesc"));
    this.rowHeightSetting.addText((text) => {
      this.rowHeightInput = text;
      const inputEl = text.inputEl;
      inputEl.type = "number";
      inputEl.min = String(ROW_HEIGHT_MIN);
      inputEl.max = String(ROW_HEIGHT_MAX);
      inputEl.step = "10";
      text.setValue(String(this.rowHeight)).onChange((value) => {
        const parsed = Number(value.trim());
        if (value.trim() !== "" && Number.isFinite(parsed))
          this.rowHeight = parsed;
      });
    });
    this.rowHeightSetting.controlEl.createSpan({
      text: this.t("rowHeightUnit"),
      cls: "workbench-row-height-unit"
    });
    this.syncRowHeightEnabled();
    const btnDiv = contentEl.createDiv({ cls: "modal-button-container" });
    const cancelBtn = btnDiv.createEl("button", { text: this.t("cancel") });
    cancelBtn.addEventListener("click", () => this.close());
    const confirmBtn = btnDiv.createEl("button", { text: this.t("confirm"), cls: "mod-cta" });
    confirmBtn.addEventListener("click", () => {
      this.close();
      const patch = {
        background: this.background.trim(),
        scrollEnabled: this.scrollEnabled,
        rowHeight: clampRowHeight(this.rowHeight)
      };
      if (this.canMovePage && this.targetFilePath && this.targetFilePath !== this.filePath) {
        patch.targetFilePath = this.targetFilePath;
      }
      this.onSubmit(patch);
    });
  }
  /**
   * 行高控件随「禁止滚动」联动：禁止滚动打开时禁用并整行变灰，
   * 关闭时恢复可编辑。设置类名由 styles.css 负责视觉，不依赖 Obsidian 内部类名。
   */
  syncRowHeightEnabled() {
    var _a, _b;
    const enabled = this.scrollEnabled;
    (_a = this.rowHeightInput) == null ? void 0 : _a.setDisabled(!enabled);
    (_b = this.rowHeightSetting) == null ? void 0 : _b.settingEl.classList.toggle("workbench-setting-disabled", !enabled);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var MediaPickerModal = class extends import_obsidian14.Modal {
  constructor(app, lang, onChoose) {
    super(app);
    this.lang = lang;
    this.onChoose = onChoose;
  }
  t(key) {
    return lookup(navI18n, this.lang, key);
  }
  onOpen() {
    const { contentEl } = this;
    this.setTitle(this.t("backgroundPickTitle"));
    const files = this.app.vault.getFiles().filter((f) => MEDIA_EXTS.has(f.extension.toLowerCase())).sort((a, b) => a.path.localeCompare(b.path));
    const input = contentEl.createEl("input", {
      type: "text",
      placeholder: this.t("backgroundSearch")
    });
    input.style.cssText = "width:100%;padding:8px;margin-bottom:8px;border:1px solid var(--background-modifier-border);border-radius:4px;";
    const list = contentEl.createDiv("workbench-media-picker-list");
    list.style.cssText = "max-height:320px;overflow-y:auto;";
    const renderList = (filter) => {
      list.empty();
      const needle = filter.trim().toLowerCase();
      const filtered = (needle ? files.filter((f) => f.path.toLowerCase().includes(needle)) : files).slice(0, 80);
      if (filtered.length === 0) {
        list.createDiv("workbench-modal-hint").textContent = this.t("backgroundNoMedia");
        return;
      }
      for (const file of filtered) {
        const item = list.createDiv();
        item.textContent = file.path;
        item.style.cssText = "padding:6px 8px;cursor:pointer;border-radius:4px;font-size:13px;";
        item.addEventListener("mouseenter", () => {
          item.style.background = "var(--background-modifier-hover)";
        });
        item.addEventListener("mouseleave", () => {
          item.style.background = "";
        });
        item.addEventListener("click", () => {
          this.onChoose(file);
          this.close();
        });
      }
    };
    input.addEventListener("input", () => renderList(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape")
        this.close();
      if (e.key === "Enter" && list.children.length > 0) {
        list.children[0].click();
      }
    });
    renderList("");
    input.focus();
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/renderers/WorkbenchRenderer.ts
var WorkbenchRenderer = class extends import_obsidian15.Component {
  constructor(app, plugin, containerEl, filePath) {
    super();
    this.editing = false;
    this.configStore = null;
    this.blockManager = null;
    this.fileWatcher = null;
    this._renameRef = null;
    this.pageGrids = /* @__PURE__ */ new Map();
    this._rendering = false;
    this._renderPending = false;
    this._blockRefreshUnsub = null;
    this._storeUnsub = null;
    this._activeMenu = null;
    /** R1: set as the first statement of unload(); makes render/_doRender/rAF no-ops afterwards. */
    this._unloaded = false;
    /** R3: monotonically increasing render generation; async continuations from an older pass bail out. */
    this._renderGen = 0;
    /** R1: every rAF scheduled by this renderer, cancelled on unload. */
    this._pendingRafs = /* @__PURE__ */ new Set();
    /** R3: block refreshes requested while a full render was in flight. */
    this._pendingBlockRefresh = null;
    /** R11: deferred document click handler for the active context menu. */
    this._menuTimeout = null;
    this._menuClickHandler = null;
    /** R11: nav-position class this renderer added, so only that one is removed later. */
    this._navPositionClass = null;
    /** R4: abort path of the in-flight drag/resize session, if any. */
    this._dragAbort = null;
    /** 本次生效的外观 config：buildBlockElement 建卡头时读取头部装饰/图标。 */
    this._currentTheme = null;
    /** 「已隐藏导航」开关：只在本次会话里生效，不改文件里的 visible 标记，默认关闭。 */
    this._showHiddenNav = false;
    /** 当前页面背景层（铺满整个 workbench，含导航）；按 source 字符串去重避免重渲染重启视频 */
    this._pageBgEl = null;
    this._pageBgSource = "";
    /** 视图根尺寸变化时重算背景层（窗口缩放、切 pane、侧栏开合）；unload 必须断开 */
    this._bgResizeObserver = null;
    /** 合并到下一帧的背景尺寸测量；unload 必须取消 */
    this._bgSizeRaf = null;
    /** window resize 的兜底监听：ResizeObserver 偶尔错过“不可见期间的宽度变化” */
    this._bgResizeListener = null;
    /** 外框左轨（刻度 DOM 的宿主）；高度变化时重建刻度行 */
    this._frameLeftEl = null;
    /** 左轨高度变化监听；unload 必须断开 */
    this._frameResizeObserver = null;
    /** 左刻度随机长短的节拍器；只在「外框 + 遥测」模式跑，unload 必须清掉 */
    this._frameTickTimer = null;
    /** 上次应用的外框动效：切模式时把随机刻度复位，否则离开遥测后仍会留下不均匀的长度。 */
    this._frameMotionMode = null;
    /** 已绑定聚光指针事件的卡片；外观预览会反复调用同步逻辑，避免重复挂监听。 */
    this._glowPointerBound = /* @__PURE__ */ new WeakSet();
    /** 已生成的刻度行数：与高度换算出的行数一致就不重建（避免 ResizeObserver 抖动） */
    this._frameTickRows = 0;
    /** getIconIds() 的缓存，用于校验未知图标 id。 */
    this._iconIdSet = null;
    /** 外观弹窗的即时预览槽（存 setting，不是解析后的 config，才能预览「引用某个样式」）：
     *  undefined = 无预览；null = 预览为「跟随插件默认样式」；否则为引用/自定义。
     *  只存在于渲染器内存中，绝不写回 ConfigStore。 */
    this._themePreview = void 0;
    /** 跨日刷新：动态笔记卡（`{{date:...}}`）在本地零点后自动切到新一天的文件。 */
    this._dayRolloverTimer = null;
    /** 上次处理跨日时所在的本地日期（YYYY-MM-DD），用来判断是否真的换了天。 */
    this._dayKey = "";
    /** 窗口重新获得焦点 / 标签页重新可见时的补查（合盖过夜不会触发 setTimeout）；
     *  存的是绑定后的处理器，unload() 才能精确移除同一个引用。 */
    this._dayRolloverListener = null;
    /** 已打开的卡片设置弹窗（按 blockId）：同卡重复双击不再叠第二个——
     *  后关的那份会 restoreSnapshot()，把另一份刚保存的改动冲掉。 */
    this._blockSettingsModals = /* @__PURE__ */ new Map();
    /** 已打开的外观弹窗（单例）：两份弹窗共用同一个预览槽，互相覆盖对方的预览/取消回滚。 */
    this._themeModal = null;
    /** 触屏拖拽/缩放刚结束的短暂窗口：吞掉随之而来的合成 click，
     *  避免手指松在卡片里的链接上时误开笔记（桌面鼠标不需要，路径不变）。 */
    this._suppressClickUntil = 0;
    this.app = app;
    this.plugin = plugin;
    this.containerEl = containerEl;
    this.filePath = filePath;
  }
  get lang() {
    return pickLang(this.plugin.settings.language);
  }
  t(key) {
    return tn(this.lang, key);
  }
  async initialize() {
    if (this._unloaded)
      return;
    this.configStore = await this.plugin.getOrCreateConfigStore(this.filePath);
    if (this._unloaded)
      return;
    this.plugin.registerRenderer(this);
    this.blockManager = this.createBlockManager();
    this.fileWatcher = this.plugin.acquireFileWatcher(this.configStore);
    const storeCb = () => this.render();
    this.configStore.subscribe(storeCb);
    this._storeUnsub = () => {
      var _a;
      return (_a = this.configStore) == null ? void 0 : _a.unsubscribe(storeCb);
    };
    const blockRefreshCb = (blockIds) => this.renderSpecificBlocks(blockIds);
    this.configStore.subscribeToBlockRefresh(blockRefreshCb);
    this._blockRefreshUnsub = () => this.configStore.unsubscribeFromBlockRefresh(blockRefreshCb);
    this._renameRef = this.app.vault.on("rename", (file, oldPath) => {
      if (file instanceof import_obsidian15.TFile && oldPath === this.filePath) {
        this.filePath = file.path;
      }
    });
    const storedPageName = this.configStore.lastPageName;
    const navItems = this.configStore.getVisibleNavItems();
    const remembered = storedPageName ? navItems.find((item) => item.name === storedPageName) : void 0;
    if (remembered) {
      this.configStore.switchToPage(remembered.pageId);
    } else if (!this.configStore.currentPageId) {
      if (navItems.length > 0)
        this.configStore.switchToPage(navItems[0].pageId);
    }
    await this.render();
    if (this._unloaded)
      return;
    this._dayKey = (0, import_obsidian15.moment)().format("YYYY-MM-DD");
    this._bindDayRolloverListener();
    this._scheduleDayRollover();
    if (typeof ResizeObserver !== "undefined") {
      this._bgResizeObserver = new ResizeObserver(() => this._schedulePageBackgroundSize());
      this._bgResizeObserver.observe(this.containerEl);
    }
    this._bgResizeListener = () => this._schedulePageBackgroundSize();
    window.addEventListener("resize", this._bgResizeListener);
    this._schedulePageBackgroundSize();
  }
  async unload() {
    var _a, _b, _c, _d;
    this._unloaded = true;
    this.plugin.unregisterRenderer(this);
    for (const modal of [...this._blockSettingsModals.values()]) {
      try {
        modal.close();
      } catch (err) {
        console.error("[Workbench] failed to close block settings modal on unload:", err);
      }
    }
    this._blockSettingsModals.clear();
    if (this._themeModal) {
      const modal = this._themeModal;
      this._themeModal = null;
      try {
        modal.close();
      } catch (err) {
        console.error("[Workbench] failed to close theme modal on unload:", err);
      }
    }
    this._themePreview = void 0;
    if (this._navPositionClass) {
      this.containerEl.classList.remove(this._navPositionClass);
      this._navPositionClass = null;
    }
    for (const name of Object.values(WORKBENCH_TOKENS))
      this.containerEl.style.removeProperty(name);
    this._abortDragSession();
    (_a = this._bgResizeObserver) == null ? void 0 : _a.disconnect();
    this._bgResizeObserver = null;
    if (this._bgSizeRaf !== null) {
      window.cancelAnimationFrame(this._bgSizeRaf);
      this._bgSizeRaf = null;
    }
    if (this._bgResizeListener) {
      window.removeEventListener("resize", this._bgResizeListener);
      this._bgResizeListener = null;
    }
    (_b = this._pageBgEl) == null ? void 0 : _b.remove();
    this._pageBgEl = null;
    this._pageBgSource = "";
    this.containerEl.classList.remove("has-page-bg");
    (_c = this._frameResizeObserver) == null ? void 0 : _c.disconnect();
    this._frameResizeObserver = null;
    this._frameLeftEl = null;
    this._frameTickRows = 0;
    if (this._frameTickTimer !== null) {
      window.clearInterval(this._frameTickTimer);
      this._frameTickTimer = null;
    }
    this._frameMotionMode = null;
    delete this.containerEl.dataset.frameMotion;
    delete this.containerEl.dataset.glowMotion;
    delete this.containerEl.dataset.navTexture;
    this.containerEl.style.removeProperty("--hud-nav-h");
    this.containerEl.classList.remove(
      "has-font-ui",
      "has-font-body",
      "has-block-blur",
      "has-scrollbar-thumb",
      "has-scrollbar-track",
      "has-scrollbar-shape",
      "has-scrollbar-width",
      "has-block-title-texture",
      "has-node-label",
      "has-frame",
      "has-frame-motion"
    );
    for (const id of this._pendingRafs)
      window.cancelAnimationFrame(id);
    this._pendingRafs.clear();
    this._pendingBlockRefresh = null;
    if (this._dayRolloverTimer !== null) {
      window.clearTimeout(this._dayRolloverTimer);
      this._dayRolloverTimer = null;
    }
    if (this._dayRolloverListener) {
      window.removeEventListener("focus", this._dayRolloverListener);
      document.removeEventListener("visibilitychange", this._dayRolloverListener);
      this._dayRolloverListener = null;
    }
    this._dayKey = "";
    this._closeActiveMenu();
    (_d = this.blockManager) == null ? void 0 : _d.destroyAllRenderers();
    if (this.fileWatcher && this.configStore)
      this.plugin.releaseFileWatcher(this.configStore);
    this.fileWatcher = null;
    if (this._renameRef)
      this.app.vault.offref(this._renameRef);
    if (this._blockRefreshUnsub)
      this._blockRefreshUnsub();
    if (this._storeUnsub) {
      this._storeUnsub();
      this._storeUnsub = null;
    }
    if (this.configStore) {
      await this.configStore.save();
    }
  }
  /**
   * 窗口焦点 / 标签页可见性恢复时补一次跨日检查：
   * setTimeout 在合盖睡眠期间不会准时触发，回到前台时可能已经是第二天。
   * 只注册一次（initialize 每个实例只跑一次，这里再用字段兜底）。
   */
  _bindDayRolloverListener() {
    if (this._dayRolloverListener)
      return;
    const handler = () => {
      if (document.visibilityState === "hidden")
        return;
      this._handleDayRollover();
      this._schedulePageBackgroundSize();
    };
    this._dayRolloverListener = handler;
    window.addEventListener("focus", handler);
    document.addEventListener("visibilitychange", handler);
  }
  /** 排到下一个本地零点的 2 秒后：留出日记插件先建好当天文件的时间。 */
  _scheduleDayRollover() {
    if (this._dayRolloverTimer !== null) {
      window.clearTimeout(this._dayRolloverTimer);
      this._dayRolloverTimer = null;
    }
    const nextMidnight = (0, import_obsidian15.moment)().startOf("day").add(1, "day");
    const ms = Math.max(1e3, nextMidnight.valueOf() - Date.now() + 2e3);
    this._dayRolloverTimer = window.setTimeout(() => {
      this._dayRolloverTimer = null;
      this._handleDayRollover();
    }, ms);
  }
  /**
   * 真的换天了才重建「含日期变量」的笔记卡：只走 refreshBlock 逐卡重建，
   * 不整页重渲染、不写盘（模板原样留在文件里，展开只发生在读取时）。
   * 用 refreshBlock 而不是 renderSpecificBlocks：后者只换内容，卡头里按日期推断的
   * 默认名（`2026-11-05 周四`）会停在昨天。
   */
  _handleDayRollover() {
    var _a;
    if (this._unloaded)
      return;
    const today = (0, import_obsidian15.moment)().format("YYYY-MM-DD");
    if (today !== this._dayKey) {
      this._dayKey = today;
      const ids = /* @__PURE__ */ new Set();
      const pages = (_a = this.configStore) == null ? void 0 : _a.getAllPages();
      if (pages) {
        for (const [, page] of pages) {
          for (const block of page.blocks) {
            const refs = block.type === "cascade" ? (block.cascadeNotes || []).map((item) => item.path) : block.notes;
            if ((block.type === "note" || block.type === "cascade") && refs.some((ref) => hasDateTokens(ref))) {
              ids.add(block.id);
            }
          }
        }
      }
      for (const id of ids) {
        if (this._unloaded)
          return;
        this.refreshBlock(id);
      }
    }
    if (!this._unloaded)
      this._scheduleDayRollover();
  }
  isEditing() {
    return this.editing;
  }
  toggleEditing() {
    this.editing = !this.editing;
    for (const entry of this.pageGrids.values())
      entry.fingerprint = "";
    this.render();
  }
  /**
   * 撤销/重做入口（命令面板与「更多」菜单共用）。
   * 成功时 ConfigStore 已经 notifyListeners()，本实例会跟着重渲染；这里只在无事可做时提示。
   */
  undoLayout() {
    if (!this.configStore)
      return;
    if (!this.configStore.undo()) {
      new import_obsidian15.Notice(this.lang === "zh" ? "\u8FD9\u4E2A\u770B\u677F\u6CA1\u6709\u53EF\u64A4\u9500\u7684\u6539\u52A8" : "Nothing to undo in this workbench");
    }
  }
  redoLayout() {
    if (!this.configStore)
      return;
    if (!this.configStore.redo()) {
      new import_obsidian15.Notice(this.lang === "zh" ? "\u8FD9\u4E2A\u770B\u677F\u6CA1\u6709\u53EF\u91CD\u505A\u7684\u6539\u52A8" : "Nothing to redo in this workbench");
    }
  }
  canUndoLayout() {
    var _a;
    return ((_a = this.configStore) == null ? void 0 : _a.canUndo()) === true;
  }
  canRedoLayout() {
    var _a;
    return ((_a = this.configStore) == null ? void 0 : _a.canRedo()) === true;
  }
  async render() {
    if (this._unloaded)
      return;
    if (this._rendering) {
      this._renderPending = true;
      return;
    }
    this._rendering = true;
    try {
      await this._doRender();
    } finally {
      this._rendering = false;
      if (this._unloaded) {
        this._renderPending = false;
        this._pendingBlockRefresh = null;
      } else if (this._renderPending) {
        this._renderPending = false;
        this.render();
      } else if (this._pendingBlockRefresh) {
        const ids = this._pendingBlockRefresh;
        this._pendingBlockRefresh = null;
        this._renderSpecificBlocksNow(ids);
      }
    }
  }
  async _doRender() {
    var _a, _b, _c, _d, _e;
    if (this._unloaded)
      return;
    this._renderGen++;
    const container = this.containerEl;
    const isOverlay = container.classList.contains("workbench-overlay");
    const navPosition = this.plugin.settings.navPosition;
    container.classList.add("workbench-view");
    if (isOverlay)
      container.classList.add("workbench-overlay");
    container.classList.toggle("is-editing", this.editing);
    if (this._navPositionClass)
      container.classList.remove(this._navPositionClass);
    this._navPositionClass = navPosition && navPosition !== "top" ? `workbench-nav-${navPosition}` : null;
    if (this._navPositionClass)
      container.classList.add(this._navPositionClass);
    const setting = this._themePreview !== void 0 ? this._themePreview : (_b = (_a = this.configStore) == null ? void 0 : _a.getWorkbenchThemeSetting()) != null ? _b : null;
    this.applyWorkbenchAppearance(this.resolveTheme(setting));
    if (!this.configStore) {
      (_c = this.blockManager) == null ? void 0 : _c.destroyAllRenderers();
      this.pageGrids.clear();
      container.empty();
      container.createDiv("workbench-empty").textContent = "No workbench loaded";
      return;
    }
    (_d = container.querySelector(".workbench-nav")) == null ? void 0 : _d.remove();
    this.renderNavigation(container, navPosition);
    const navEl = container.querySelector(".workbench-nav");
    const existingMain = container.querySelector(".workbench-main");
    if (navEl && existingMain)
      container.insertBefore(navEl, existingMain);
    const mainEl = container.querySelector(".workbench-main");
    const visibleItems = this.navItemsForRender();
    if (!mainEl || this.pageGrids.size === 0 || visibleItems.length === 0) {
      (_e = this.blockManager) == null ? void 0 : _e.destroyAllRenderers();
      if (this.configStore) {
        this.blockManager = this.createBlockManager();
      }
      this.pageGrids.clear();
      container.querySelectorAll(".workbench-main, .workbench-grid").forEach((el) => el.remove());
      this.renderMain(container);
    } else {
      this.reconcileGrids(mainEl);
      this.renderCurrentPageGrid();
      this.invalidateStaleGrids();
    }
    this.syncPageBackgroundLayer();
    this.pruneUrlIframes();
    this.syncNavHeight();
  }
  /** 把 workbench setting 解析成最终生效的 config（引用 → 库样式 → 插件默认 → 内置默认）。 */
  resolveTheme(setting) {
    return resolveWorkbenchThemeConfig(
      setting,
      this.plugin.settings.userThemeStyles,
      this.plugin.settings.activeThemeStyleId,
      this.plugin.settings.hiddenStyleIds
    );
  }
  /**
   * 应用每 workbench 外观：调色板类、预设属性、--workbench-* token。
   * 纯 DOM 写入，不触碰 ConfigStore——_doRender 与外观弹窗的即时预览共用。
   * 统一模型下这里只认解析后的 config，不再有旧的三个枚举 data-* 属性。
   */
  applyWorkbenchAppearance(theme) {
    const container = this.containerEl;
    container.classList.remove("theme-dark", "theme-light");
    if (isDarkTheme(theme)) {
      container.classList.add("theme-dark");
    } else if (this.plugin.settings.theme === "dark") {
      container.classList.add("theme-dark");
    } else if (this.plugin.settings.theme === "light") {
      container.classList.add("theme-light");
    }
    this._currentTheme = theme;
    for (const name of Object.values(WORKBENCH_TOKENS))
      container.style.removeProperty(name);
    const workbenchTokens = {
      ...resolveWorkbenchTokens(theme),
      ...densityTokens(theme.density)
    };
    for (const [name, value] of Object.entries(workbenchTokens)) {
      container.style.setProperty(name, value);
    }
    container.classList.toggle("has-font-ui", !!workbenchTokens[WORKBENCH_TOKENS.fontUi]);
    container.classList.toggle("has-font-body", !!workbenchTokens[WORKBENCH_TOKENS.fontBody]);
    container.classList.toggle("has-title-scale", !!workbenchTokens[WORKBENCH_TOKENS.titleScale]);
    container.classList.toggle("has-title-weight", !!workbenchTokens[WORKBENCH_TOKENS.titleWeight]);
    container.classList.toggle("has-label-tracking", !!workbenchTokens[WORKBENCH_TOKENS.labelTracking]);
    container.classList.toggle("has-uppercase-labels", theme.uppercaseLabels === true);
    container.classList.toggle("has-nav-height", !!workbenchTokens[WORKBENCH_TOKENS.navHeight]);
    container.classList.toggle("has-page-overlay", !!workbenchTokens[WORKBENCH_TOKENS.pageOverlay]);
    container.classList.toggle("has-card-texture", !!workbenchTokens[WORKBENCH_TOKENS.cardTextureImage]);
    container.classList.toggle("has-block-title-texture", !!workbenchTokens[WORKBENCH_TOKENS.blockTitleTextureImage]);
    container.classList.toggle("has-node-label", theme.nodeLabelOn === true);
    container.classList.toggle("has-card-cut", theme.decor === "cut");
    container.classList.toggle("has-block-blur", !!workbenchTokens[WORKBENCH_TOKENS.blockBlur]);
    container.classList.toggle("has-scrollbar-thumb", !!workbenchTokens[WORKBENCH_TOKENS.scrollbarThumb]);
    container.classList.toggle("has-scrollbar-track", !!workbenchTokens[WORKBENCH_TOKENS.scrollbarTrack]);
    container.classList.toggle("has-scrollbar-width", !!workbenchTokens[WORKBENCH_TOKENS.scrollbarWidth]);
    container.classList.toggle("has-scrollbar-shape", !!workbenchTokens[WORKBENCH_TOKENS.scrollbarRadius]);
    container.classList.toggle("has-glow", !!workbenchTokens[WORKBENCH_TOKENS.glow]);
    container.dataset.glowMotion = theme.glowOn ? theme.glowMotion : "off";
    this.syncGlowRings(!!workbenchTokens[WORKBENCH_TOKENS.glow]);
    container.classList.toggle("has-texture", !!workbenchTokens[WORKBENCH_TOKENS.textureImage]);
    container.classList.toggle("has-hud", !!workbenchTokens[WORKBENCH_TOKENS.hud]);
    container.classList.toggle("has-nav-blur", !!workbenchTokens[WORKBENCH_TOKENS.navBlur]);
    container.classList.toggle("has-nav-text", !!workbenchTokens[WORKBENCH_TOKENS.navText]);
    container.classList.toggle("has-frame", theme.frame === "hud");
    const frameMotion = theme.frame === "hud" ? theme.frameMotion : "off";
    container.dataset.frameMotion = frameMotion;
    container.classList.toggle("has-frame-motion", frameMotion !== "off");
    this.syncFrameLayer();
    this.syncFrameMotion();
    container.classList.toggle("has-nav-underline", theme.navStyle === "underline");
    container.classList.toggle("has-nav-center", theme.navAlign === "center");
    container.classList.toggle("has-nav-right", theme.navAlign === "right");
    container.classList.toggle("has-nav-chrome", !!(theme.navBrand.trim() || theme.navMeta.trim()));
    container.dataset.navTexture = theme.navTexture;
    this.syncNavChrome(theme);
    this.syncNavHeight();
  }
  /** 外框要贴在导航下沿：样式类/页面背景都应用完后，再按实测高度写 `--hud-nav-h`。 */
  syncNavHeight() {
    const navEl = this.containerEl.querySelector(".workbench-nav");
    if (!navEl) {
      this.containerEl.style.removeProperty("--hud-nav-h");
      return;
    }
    this.containerEl.style.setProperty("--hud-nav-h", `${navEl.getBoundingClientRect().height}px`);
  }
  /**
   * 外观弹窗只走轻量预览、不重渲染整页；导航品牌/状态是文本轴，需要在这里就地同步。
   * 首次渲染时导航尚不存在，renderTopNavigation 会按同一份主题创建节点。
   */
  syncNavChrome(theme) {
    const nav = this.containerEl.querySelector(".workbench-nav");
    if (!nav)
      return;
    const tabs = nav.querySelector(".workbench-nav-tabs");
    const brandText = theme.navBrand.trim();
    let brand = nav.querySelector(".workbench-nav-brand");
    if (brandText) {
      if (!brand)
        brand = nav.createDiv("workbench-nav-brand");
      brand.textContent = brandText;
      if (tabs && brand.nextElementSibling !== tabs)
        nav.insertBefore(brand, tabs);
      else if (!tabs && nav.firstElementChild !== brand)
        nav.prepend(brand);
    } else {
      brand == null ? void 0 : brand.remove();
    }
    const metaText = theme.navMeta.trim();
    let meta = nav.querySelector(".workbench-nav-meta");
    if (metaText) {
      if (!meta)
        meta = nav.createDiv("workbench-nav-meta");
      meta.textContent = metaText;
      if (tabs && meta.previousElementSibling !== tabs)
        nav.insertBefore(meta, tabs.nextSibling);
      else if (!tabs && nav.lastElementChild !== meta)
        nav.append(meta);
    } else {
      meta == null ? void 0 : meta.remove();
    }
  }
  /**
   * 外框装饰层（frame='hud'）：左刻度轨 + 底部仪表带 + 右斜纹轨，参考 Figma 机框模板。
   * 只建一次；纯装饰、pointer-events: none，不参与布局。左右轨从导航下沿开始
   * （CSS 读 _doRender 写入的 --hud-nav-h）。切轴只切 display，不重建 DOM。
   */
  syncFrameLayer() {
    var _a, _b, _c;
    if (this._unloaded)
      return;
    const container = this.containerEl;
    const layer = (_a = container.querySelector(".workbench-frame")) != null ? _a : this.buildFrameLayer(container);
    const left = layer.querySelector(".workbench-frame-left");
    if (!left)
      return;
    if (this._frameLeftEl !== left) {
      this._frameLeftEl = left;
      (_b = this._frameResizeObserver) == null ? void 0 : _b.disconnect();
      this._frameResizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => this.rebuildFrameTicks());
      (_c = this._frameResizeObserver) == null ? void 0 : _c.observe(left);
    }
    this.rebuildFrameTicks();
  }
  /** 建一次外框层的 DOM：左刻度容器 / 底栏 / 右轨（含光点与斜纹高亮）。 */
  buildFrameLayer(container) {
    const layer = container.createDiv("workbench-frame");
    layer.createDiv("workbench-frame-left").createDiv("workbench-frame-scale");
    const row = layer.createDiv("workbench-frame-bottom").createDiv("workbench-frame-row");
    const line = (width, tone) => {
      const el = row.createSpan({ cls: "workbench-frame-line" });
      el.dataset.tone = tone;
      if (width === null)
        el.addClass("is-flex");
      else
        el.style.width = `${width}px`;
    };
    const triplet = () => {
      const group = row.createSpan({ cls: "workbench-frame-triplet" });
      for (const tone of ["accent", "accent-80", "accent-60"]) {
        const el = group.createSpan({ cls: "workbench-frame-line" });
        el.dataset.tone = tone;
        el.style.width = "4px";
      }
    };
    const cap = (alignEnd) => {
      const group = row.createSpan({ cls: "workbench-frame-cap" });
      if (alignEnd)
        group.addClass("is-end");
      const parts = [
        ["grey-666", 6, false],
        ["accent", 8, true],
        ["grey-ccc", 10, false]
      ];
      for (const [tone, width, thick] of parts) {
        const el = group.createSpan();
        el.dataset.tone = tone;
        el.style.width = `${width}px`;
        el.style.height = thick ? "2px" : "1px";
      }
    };
    cap(false);
    line(48, "white");
    line(48, "grey-666");
    triplet();
    line(48, "grey-666");
    triplet();
    line(160, "grey-666");
    line(4, "white");
    line(null, "grey-333");
    line(4, "white");
    line(null, "grey-333");
    line(4, "white");
    line(null, "grey-333");
    line(4, "white");
    line(160, "grey-666");
    triplet();
    line(48, "grey-666");
    triplet();
    line(48, "grey-666");
    line(48, "white");
    cap(true);
    const rail = layer.createDiv("workbench-frame-right").createDiv("workbench-frame-rail");
    rail.createSpan("workbench-frame-cap-mark");
    const upper = rail.createDiv("workbench-frame-stem is-upper");
    upper.createSpan("workbench-frame-drop is-upper");
    rail.createDiv("workbench-frame-dashes").createSpan("workbench-frame-glow");
    const lower = rail.createDiv("workbench-frame-stem is-lower");
    lower.createSpan("workbench-frame-drop is-lower");
    rail.createSpan("workbench-frame-cap-mark");
    return layer;
  }
  /**
   * 按左轨实际高度铺刻度：每 5px 一行，10 行一个周期（0=首条强调色，5=浅灰，其余灰）。
   * 行数不变就不重建，ResizeObserver 在 display:none → 显示时才会从 0 变成实际高度。
   */
  rebuildFrameTicks() {
    const left = this._frameLeftEl;
    if (!left || this._unloaded)
      return;
    const scale = left.querySelector(".workbench-frame-scale");
    if (!scale)
      return;
    const rows = Math.ceil(left.clientHeight / 5);
    if (rows <= 0 || rows === this._frameTickRows)
      return;
    scale.empty();
    for (let i = 0; i < rows; i++) {
      const mod = i % 10;
      const tick = scale.createSpan({ cls: "workbench-frame-tick" });
      tick.dataset.tone = mod === 0 ? "accent" : mod === 5 ? "grey-eaeaea" : "grey-d9d9d9";
      tick.style.top = `${i * 5}px`;
      tick.style.setProperty("--tick-row", String(i));
      tick.style.width = `${mod === 0 || mod === 5 ? 8 : 4}px`;
    }
    this._frameTickRows = rows;
  }
  /** 动效模式：只有遥测使用随机刻度节拍器；其余模式完全交给 CSS，避免常驻 JS。 */
  syncFrameMotion() {
    if (this._unloaded)
      return;
    const mode = this.containerEl.dataset.frameMotion || "off";
    if (mode !== this._frameMotionMode) {
      this._frameMotionMode = mode;
      this.resetFrameTickWidths();
    }
    const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const active = mode === "telemetry" && !reduced;
    if (active && this._frameTickTimer === null) {
      this._frameTickTimer = window.setInterval(() => this.jitterFrameTicks(), 350);
      this.jitterFrameTicks();
    } else if (!active && this._frameTickTimer !== null) {
      window.clearInterval(this._frameTickTimer);
      this._frameTickTimer = null;
    }
  }
  /** 把刻度恢复到 10 行一个周期的标准长度；离开遥测时清掉随机宽度。 */
  resetFrameTickWidths() {
    var _a;
    const scale = (_a = this._frameLeftEl) == null ? void 0 : _a.querySelector(".workbench-frame-scale");
    if (!scale)
      return;
    const ticks = scale.querySelectorAll(".workbench-frame-tick");
    ticks.forEach((tick, i) => {
      const mod = i % 10;
      tick.style.width = `${mod === 0 || mod === 5 ? 8 : 4}px`;
    });
  }
  /** 左侧刻度随机长短：每次动约 16%，宽度在 2–8px 之间，缓动交给 CSS。 */
  jitterFrameTicks() {
    var _a;
    const scale = (_a = this._frameLeftEl) == null ? void 0 : _a.querySelector(".workbench-frame-scale");
    if (!scale)
      return;
    const ticks = scale.querySelectorAll(".workbench-frame-tick");
    if (ticks.length === 0)
      return;
    const count = Math.max(1, Math.round(ticks.length * 0.16));
    for (let i = 0; i < count; i++) {
      const tick = ticks[Math.floor(Math.random() * ticks.length)];
      tick.style.width = `${2 + Math.floor(Math.random() * 7)}px`;
    }
  }
  /** 缓存 getIconIds()，避免每次同步都重建；用于校验未知图标 id。 */
  isKnownIcon(id) {
    if (!this._iconIdSet)
      this._iconIdSet = new Set((0, import_obsidian15.getIconIds)());
    return this._iconIdSet.has(id);
  }
  /**
   * 同步单个卡头的图标装饰：decor='icon' 且 id 已知时，在标题前放一个图标 span；
   * 其余情况移除图标 span。圆点/下划线由 CSS 负责，无需 DOM。未知/空 id 一律不渲染。
   * 装饰是**卡片自己的属性**（外观设置里没有这一项），所以这里只读卡片，不读外观。
   */
  syncHeaderDecor(header, decor, icon) {
    const hasTitle = !!header.querySelector(".workbench-block-title");
    const existing = Array.from(header.children).find(
      (child) => child.classList.contains("workbench-block-decor-icon")
    );
    const wantIcon = hasTitle && decor === "icon" && !!icon && this.isKnownIcon(icon);
    if (!wantIcon) {
      existing == null ? void 0 : existing.remove();
      return;
    }
    let span = existing;
    if (!span) {
      span = header.createDiv("workbench-block-decor-icon");
      header.insertBefore(span, header.firstChild);
    }
    if (span.dataset.icon !== icon) {
      span.empty();
      (0, import_obsidian15.setIcon)(span, icon);
      span.dataset.icon = icon;
    }
  }
  renderNavigation(container, navPosition) {
    if (navPosition === "left" || navPosition === "right") {
      this.renderSidebarNavigation(container);
    } else {
      this.renderTopNavigation(container);
    }
  }
  /**
   * 顶部导航模式：.workbench-nav（页签 + 添加 + 更多）在上，.workbench-main 在下。
   * 返回 / 前进 / 面包屑 / 更多 Options 那一行是 Obsidian 自己的 view header，插件不再复制一份。
   */
  renderTopNavigation(container) {
    var _a, _b, _c, _d, _e, _f;
    if (!this.configStore)
      return;
    const nav = container.createDiv("workbench-nav");
    const brandText = (_c = (_b = (_a = this._currentTheme) == null ? void 0 : _a.navBrand) == null ? void 0 : _b.trim()) != null ? _c : "";
    if (brandText)
      nav.createDiv("workbench-nav-brand").textContent = brandText;
    const tabs = nav.createDiv("workbench-nav-tabs");
    this.buildNavigationItems(tabs, { addButtonParent: tabs });
    const metaText = (_f = (_e = (_d = this._currentTheme) == null ? void 0 : _d.navMeta) == null ? void 0 : _e.trim()) != null ? _f : "";
    if (metaText)
      nav.createDiv("workbench-nav-meta").textContent = metaText;
  }
  openPluginSettings() {
    var _a;
    const setting = this.app.setting;
    const id = (_a = this.plugin.manifest.id) != null ? _a : "block-workbench";
    try {
      setting.open();
      setting.openTabById(id);
    } catch (e) {
      setting.open();
    }
  }
  /**
   * 导航项来源：「已隐藏导航」打开时连隐藏页一起给出（只在本次会话生效，不改文件里的 visible），
   * 否则只给可见页。渲染、栅格、reconcile 必须共用同一个来源，否则隐藏页切过去没有栅格。
   */
  navItemsForRender() {
    if (!this.configStore)
      return [];
    return this._showHiddenNav ? this.configStore.getNavItems() : this.configStore.getVisibleNavItems();
  }
  /**
   * 顶部/侧边导航共用的导航项构建：页签循环 + 点击/右键 + 拖拽排序 + 隐藏页菜单 + 添加按钮。
   * 「更多」菜单不在这里：它由视图头右侧的 layout-dashboard 按钮（Obsidian addAction）打开，
   * 主题/锁定/外观等全局入口只保留那一处。两处仅有的差异由参数传入：
   * 侧边页签的纵向内联样式，以及添加按钮挂载的父容器（顶部在 tabs、侧边在底部栏）。
   */
  buildNavigationItems(tabs, opts) {
    if (!this.configStore)
      return;
    const navItems = this.navItemsForRender();
    for (const item of navItems) {
      const tab = tabs.createDiv(`workbench-nav-tab${item.pageId === this.configStore.currentPageId ? " active" : ""}`);
      tab.textContent = item.name;
      if (!item.visible)
        tab.classList.add("is-hidden-page");
      if (opts.tabStyle)
        tab.style.cssText = opts.tabStyle;
      tab.dataset.pageId = item.pageId;
      tab.addEventListener("click", () => {
        var _a;
        if (item.pageId === ((_a = this.configStore) == null ? void 0 : _a.currentPageId))
          return;
        this.configStore.switchToPage(item.pageId);
        this.switchToCachedPage(item.pageId);
      });
      tab.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (!this.editing)
          return;
        this.showPageContextMenu(tab, item, { x: e.clientX, y: e.clientY });
      });
      if (this.editing) {
        tab.classList.add("has-page-menu");
        const pageMenuBtn = tab.createDiv("workbench-nav-tab-menu");
        (0, import_obsidian15.setIcon)(pageMenuBtn, "more-horizontal");
        pageMenuBtn.title = this.lang === "zh" ? "\u9875\u9762\u83DC\u5355" : "Page menu";
        pageMenuBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.showPageContextMenu(pageMenuBtn, item);
        });
      }
      if (this.editing) {
        tab.draggable = true;
        tab.addEventListener("dragstart", (e) => {
          var _a;
          (_a = e.dataTransfer) == null ? void 0 : _a.setData("drag-nav", item.pageId);
          tab.style.opacity = "0.4";
        });
        tab.addEventListener("dragend", () => {
          tab.style.opacity = "1";
        });
        tab.addEventListener("dragover", (e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
        });
        tab.addEventListener("drop", (e) => {
          var _a;
          e.preventDefault();
          const draggedId = (_a = e.dataTransfer) == null ? void 0 : _a.getData("drag-nav");
          if (!draggedId || draggedId === item.pageId)
            return;
          const allItems = this.configStore.getNavItems();
          const draggedIdx = allItems.findIndex((n) => n.pageId === draggedId);
          const targetIdx = allItems.findIndex((n) => n.pageId === item.pageId);
          if (draggedIdx === -1 || targetIdx === -1)
            return;
          this.configStore.reorderNav(draggedId, targetIdx);
          this.render();
        });
      }
    }
    tabs.addEventListener("contextmenu", (e) => {
      if (e.target.closest(".workbench-nav-tab"))
        return;
      e.preventDefault();
      if (!this.editing)
        return;
      this.showHiddenMenu(null, { x: e.clientX, y: e.clientY });
    });
    if (this.editing) {
      const addBtn = opts.addButtonParent.createDiv("workbench-nav-add");
      (0, import_obsidian15.setIcon)(addBtn, "plus");
      addBtn.title = this.t("addPage");
      addBtn.addEventListener("click", async () => {
        new RenamePageModal(this.app, "", (newName) => {
          if (newName.trim()) {
            const pageId = this.configStore.createPage(newName.trim());
            this.configStore.switchToPage(pageId);
            this.render();
          }
        }, this.lang).open();
      });
    }
  }
  renderSidebarNavigation(container) {
    if (!this.configStore)
      return;
    const nav = container.createDiv("workbench-nav");
    const tabs = nav.createDiv("workbench-nav-tabs");
    tabs.style.cssText = "display:flex;flex-direction:column;gap:2px;flex:1;overflow-y:auto;";
    const bottomBar = nav.createDiv("workbench-nav-bottom");
    bottomBar.style.cssText = "display:flex;gap:4px;padding:8px;border-top:1px solid var(--background-modifier-border);";
    this.buildNavigationItems(tabs, {
      addButtonParent: bottomBar,
      tabStyle: "width:100%;text-align:left;padding:6px 12px;"
    });
  }
  renderMain(container) {
    if (!this.configStore)
      return;
    const main = container.createDiv("workbench-main");
    const navItems = this.navItemsForRender();
    const currentId = this.configStore.currentPageId;
    if (navItems.length === 0) {
      main.createDiv("workbench-empty").textContent = this.t("noPages");
      return;
    }
    for (const item of navItems) {
      const page = this.configStore.getPageById(item.pageId);
      if (!page)
        continue;
      const grid = main.createDiv("workbench-grid");
      grid.style.position = "relative";
      grid.style.width = "100%";
      grid.dataset.pageId = item.pageId;
      this.applyGridLayout(page, grid);
      if (item.pageId !== currentId) {
        grid.style.display = "none";
      }
      this.pageGrids.set(item.pageId, { el: grid, fingerprint: "" });
      if (item.pageId === currentId) {
        this.renderPageGrid(page, grid);
      }
    }
  }
  /**
   * 页面背景：网页图片/视频 URL，或 vault 内媒体路径。
   * 支持 `[[attachments/bg.jpg]]` 写法（去掉方括号后按 vault 路径处理）；
   * 视频按扩展名识别。返回的 url 交给视图根上的背景层使用（铺满整个 workbench）。
   */
  resolvePageBackground(raw) {
    var _a, _b;
    const value = (raw || "").trim();
    if (!value)
      return null;
    const path = value.replace(/^!?\[\[([^\]|]+)(\|[^\]]*)?\]\]$/, "$1").trim();
    if (!path)
      return null;
    const url = /^(https?:|data:|app:|file:)/i.test(path) ? path : this.app.vault.adapter.getResourcePath(path);
    const clean = path.split(/[?#]/)[0];
    const ext = ((_b = (_a = clean.match(/\.([a-z0-9]+)$/i)) == null ? void 0 : _a[1]) != null ? _b : "").toLowerCase();
    const videoExts = ["mp4", "webm", "ogv", "ogg", "mov", "m4v"];
    return { kind: videoExts.includes(ext) ? "video" : "image", url };
  }
  /**
   * 编辑模式（= 锁定关闭）下的栅格辅助线。
   *
   * 覆盖层用与页面栅格**完全同构**的轨道序列：单元格轨道取同一个行轨道序列
   * （禁止滚动时 1fr、允许滚动时固定 rowHeight），间隔轨道取同一个
   * --workbench-grid-gap，所以虚线框与卡片所在格一一对齐，间隔本身也作为可见的条带画出来。
   * 单元格只画四周虚线（相邻格之间隔着间隔，不会重复画同一条线），间隔条带用强调色浅填充。
   */
  applyGridGuides(page, grid) {
    const cols = Math.max(1, page.columns);
    const rows = 12;
    const gap = "var(--workbench-grid-gap, 8px)";
    const rowTrack = page.scrollEnabled ? `${page.rowHeight}px` : "1fr";
    const columns = [];
    for (let j = 0; j < cols; j++) {
      if (j > 0)
        columns.push(gap);
      columns.push("1fr");
    }
    const rowsTracks = [];
    for (let i = 0; i < rows; i++) {
      if (i > 0)
        rowsTracks.push(gap);
      rowsTracks.push(rowTrack);
    }
    const overlay = grid.createDiv("workbench-grid-guides");
    overlay.style.gridTemplateColumns = columns.join(" ");
    overlay.style.gridTemplateRows = rowsTracks.join(" ");
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const cell = overlay.createDiv("workbench-grid-guide-cell");
        cell.style.gridRow = String(i * 2 + 1);
        cell.style.gridColumn = String(j * 2 + 1);
      }
    }
    for (let j = 0; j < cols - 1; j++) {
      const bar = overlay.createDiv("workbench-grid-guide-gap");
      bar.style.gridColumn = String(j * 2 + 2);
      bar.style.gridRow = `1 / ${rows * 2}`;
    }
    for (let i = 0; i < rows - 1; i++) {
      const bar = overlay.createDiv("workbench-grid-guide-gap");
      bar.style.gridRow = String(i * 2 + 2);
      bar.style.gridColumn = `1 / ${cols * 2}`;
    }
  }
  /**
   * 页面背景层挂在**视图根**上，铺满整个 workbench（导航区与内容区都在它上面），
   * 按当前页切换；同 source 时复用同一个 DOM（否则每次 render 都会重启视频）。
   */
  syncPageBackgroundLayer() {
    var _a, _b, _c;
    if (this._unloaded)
      return;
    const container = this.containerEl;
    const source = (((_b = (_a = this.configStore) == null ? void 0 : _a.currentPage) == null ? void 0 : _b.background) || "").trim();
    container.querySelectorAll(".workbench-page-media").forEach((el) => {
      if (el !== this._pageBgEl)
        el.remove();
    });
    if (this._pageBgSource !== source) {
      (_c = this._pageBgEl) == null ? void 0 : _c.remove();
      this._pageBgEl = null;
      this._pageBgSource = source;
      const media = this.resolvePageBackground(source);
      if (media) {
        const layer = container.createDiv("workbench-page-media");
        layer.dataset.kind = media.kind;
        if (media.kind === "video") {
          const video = layer.createEl("video");
          video.src = media.url;
          video.muted = true;
          video.loop = true;
          video.autoplay = true;
          video.setAttribute("playsinline", "true");
          video.setAttribute("preload", "metadata");
          video.addEventListener("loadedmetadata", () => this._schedulePageBackgroundSize());
        } else {
          const img = layer.createEl("img");
          img.src = media.url;
          img.alt = "";
          img.draggable = false;
          img.addEventListener("load", () => this._schedulePageBackgroundSize());
        }
        this._pageBgEl = layer;
      }
    }
    container.classList.toggle("has-page-bg", !!this._pageBgEl);
    if (this._pageBgEl && container.firstChild !== this._pageBgEl) {
      container.insertBefore(this._pageBgEl, container.firstChild);
    }
    this._schedulePageBackgroundSize();
  }
  /** 合并同一帧内的多次测量请求（渲染、切页、resize 常常连着来）。 */
  _schedulePageBackgroundSize() {
    if (this._unloaded || this._bgSizeRaf !== null)
      return;
    this._bgSizeRaf = window.requestAnimationFrame(() => {
      this._bgSizeRaf = null;
      this._sizePageBackground();
    });
  }
  /**
   * 把背景层与媒体元素都钉成视图根的像素尺寸。
   *
   * 为什么不能只靠 CSS 的 `position: absolute; inset: 0` + `height: 100%`：
   * 视图根的高度在某些 Obsidian 布局 / 主题下是 auto（inset:0 退化成内容高度），
   * 于是 `<img>` 的 `height:100%` 也解析成 auto，图片按自身的 16:9 宽度缩放、
   * 底部留一条空白——窗口越宽留得越多。写死像素宽高 + object-fit: cover 与祖先
   * 的高度链完全无关，缩放由 ResizeObserver / resize / 可见性事件重算。
   */
  _sizePageBackground() {
    if (this._unloaded)
      return;
    const layer = this._pageBgEl;
    if (!layer)
      return;
    const width = this.containerEl.clientWidth;
    const height = this.containerEl.clientHeight;
    if (width <= 0 || height <= 0)
      return;
    layer.style.width = `${width}px`;
    layer.style.height = `${height}px`;
    const media = layer.firstElementChild;
    if (media) {
      media.style.width = `${width}px`;
      media.style.height = `${height}px`;
      media.style.objectFit = "cover";
    }
  }
  /**
   * 页级栅格布局（列数 + 12 行轨道 + 栅格高度）。
   *
   * - 禁止滚动（默认）：12 行 1fr 均分视口，栅格撑满 .workbench-main，页面不滚动；
   * - 允许滚动：每行固定 rowHeight px，栅格按内容高度铺开（CSS 的 min-height: 100%
   *   仍然保证短内容也铺满一屏），由 .workbench-main 自己的 overflow:auto 滚动。
   *
   * 两个状态的 inline height 都显式写：grid 元素跨渲染复用，只改一边会留下上一个模式的高度。
   */
  applyGridLayout(page, grid) {
    grid.style.gridTemplateColumns = `repeat(${page.columns}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(12, ${page.scrollEnabled ? `${page.rowHeight}px` : "1fr"})`;
    grid.style.height = page.scrollEnabled ? "auto" : "100%";
    grid.classList.toggle("workbench-grid-scroll", page.scrollEnabled);
  }
  /**
   * 单行高度的视觉值（px，含行间距）：拖拽换行、双击空白处新建卡片都靠它把像素换成行号。
   * 滚动模式下行高固定，直接取模型 + 实际 row-gap；禁止滚动时仍按视口均分 12 行（旧公式）。
   */
  rowCellHeight(page, grid) {
    if (page.scrollEnabled) {
      const gap = parseFloat(getComputedStyle(grid).rowGap || "0");
      return page.rowHeight + (Number.isFinite(gap) ? gap : 0);
    }
    const main = grid.closest(".workbench-main");
    return Math.max(60, Math.floor((((main == null ? void 0 : main.clientHeight) || 600) - 32) / 12));
  }
  /**
   * 页级滚动设置变了：就地换轨道、换高度并按新轨道重画辅助线，然后盖上新指纹。
   * 不走整页重建——滚动设置与卡片内容无关，重建只会白白重启 url iframe 与日历浏览状态。
   */
  syncPageLayoutInPlace(page) {
    const entry = this.pageGrids.get(page.id);
    if (!entry)
      return;
    this.applyGridLayout(page, entry.el);
    entry.el.querySelectorAll(".workbench-grid-guides").forEach((el) => el.remove());
    if (this.editing)
      this.applyGridGuides(page, entry.el);
    entry.fingerprint = this.fingerprintPage(page);
  }
  renderPageGrid(page, grid) {
    if (this._unloaded)
      return;
    this.applyGridLayout(page, grid);
    if (this.editing)
      this.applyGridGuides(page, grid);
    if (page.blocks.length === 0 && this.editing) {
      const empty = grid.createDiv("workbench-empty");
      empty.textContent = this.t("noBlocks");
      empty.style.cssText = "grid-column:1/-1;grid-row:1/-1;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:14px;pointer-events:none;";
    }
    const sorted = [...page.blocks].sort((a, b) => {
      if (a.position.row !== b.position.row)
        return a.position.row - b.position.row;
      return a.position.col - b.position.col;
    });
    for (const block of sorted) {
      const blockEl = this.buildBlockElement(block, page);
      grid.appendChild(blockEl);
      this._scheduleRaf(() => {
        var _a;
        if (this._unloaded || !blockEl.isConnected)
          return;
        if (!this.isBlockOrphaned(block)) {
          (_a = this.blockManager) == null ? void 0 : _a.renderBlock(block, blockEl, this.editing);
        }
      });
    }
    if (grid.dataset.gridBound !== "true") {
      grid.dataset.gridBound = "true";
      grid.addEventListener("click", (e) => {
        if (Date.now() < this._suppressClickUntil) {
          this._suppressClickUntil = 0;
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const internalLink = e.target.closest('a.internal-link, a[href^="obsidian://"]');
        if (internalLink) {
          e.preventDefault();
          e.stopPropagation();
          const target = internalLink.getAttribute("data-href") || internalLink.getAttribute("href") || "";
          if (target) {
            this.app.workspace.openLinkText(target, this.filePath);
          }
          return;
        }
        const link = e.target.closest("a");
        if (!link || !link.href)
          return;
        const href = link.getAttribute("href");
        if (!href || href === "#")
          return;
        if (href.startsWith("http://") || href.startsWith("https://")) {
          e.preventDefault();
          e.stopPropagation();
          window.open(href, "_blank");
        }
      }, true);
      grid.addEventListener("dblclick", (e) => {
        var _a;
        if (!this.editing)
          return;
        if (e.target.closest(".workbench-block"))
          return;
        const freshPage = (_a = this.configStore) == null ? void 0 : _a.getPageById(grid.dataset.pageId || "");
        if (!freshPage)
          return;
        const gridRect = grid.getBoundingClientRect();
        const cellWidth = gridRect.width / freshPage.columns;
        const cellHeight = this.rowCellHeight(freshPage, grid);
        const col = Math.max(0, Math.min(freshPage.columns - 2, Math.floor((e.clientX - gridRect.left) / cellWidth)));
        const row = Math.max(0, Math.min(10, Math.floor((e.clientY - gridRect.top) / cellHeight)));
        const position = this.findFreeGridPosition(freshPage, col, row, 2, 2);
        if (!position) {
          new import_obsidian15.Notice(this.lang === "zh" ? "\u6CA1\u6709\u7A7A\u4F4D\u653E\u65B0\u5361\u7247" : "No free space for a new card");
          return;
        }
        const block = new Block({
          type: "note",
          position,
          size: { cols: 2, rows: 2 }
        });
        freshPage.addBlock(block);
        this.configStore.recordLayoutChange();
        this.configStore.save();
        this.render();
      });
    }
    const entry = this.pageGrids.get(page.id);
    if (entry)
      entry.fingerprint = this.fingerprintPage(page);
  }
  /**
   * 造一个 BlockManager 并把渲染层接回去：组件的 `wbc.refresh()` 要靠它重建卡片。
   * 两处构造点（首次初始化 / 整页重建）共用，避免漏接。
   */
  createBlockManager() {
    const manager = new BlockManager(this.app, this.configStore, this.plugin);
    manager.renderer = this;
    return manager;
  }
  /**
   * 只重建一张卡片的 DOM：卡片设置里改标题/类型/样式时不需要整页重建，
   * 否则背景里的笔记卡每改一个字都重新渲染一遍（卡多时肉眼可见地卡）。
   * 卡片换了页就退回整页 render()——那种情况本来就该重排。
   * 公开：组件运行时（ComponentHost → BlockManager）用它实现 `wbc.refresh()`。
   */
  refreshBlock(blockId) {
    var _a;
    if (!this.configStore || this._unloaded)
      return;
    const page = [...this.configStore.getAllPages().values()].find((item) => item.getBlockById(blockId));
    const block = page == null ? void 0 : page.getBlockById(blockId);
    if (!page || !block) {
      this.render();
      return;
    }
    let gridPageId = null;
    let oldEl = null;
    for (const [pageId, entry2] of this.pageGrids) {
      const el = entry2.el.querySelector(`.workbench-block[data-block-id="${blockId}"]`);
      if (!el)
        continue;
      gridPageId = pageId;
      oldEl = el;
      break;
    }
    if (!oldEl || gridPageId !== page.id) {
      this.render();
      return;
    }
    (_a = this.blockManager) == null ? void 0 : _a.destroyBlockRenderers(blockId);
    const fresh = this.buildBlockElement(block, page);
    oldEl.replaceWith(fresh);
    const entry = this.pageGrids.get(page.id);
    if (entry)
      entry.fingerprint = this.fingerprintPage(page);
    this._scheduleRaf(() => {
      var _a2;
      if (this._unloaded || !fresh.isConnected)
        return;
      (_a2 = this.blockManager) == null ? void 0 : _a2.renderBlock(block, fresh, this.editing);
    });
  }
  /**
   * 组件卡就地重新挂载：重新读 .js → 重新执行，不需要重载插件。
   * `onlyPath` 只刷引用这个组件文件的卡（文件监听用），留空 = 本看板所有组件卡。
   * 返回刷新了多少张卡，命令与日志都用得上。
   */
  reloadComponentBlocks(onlyPath) {
    var _a;
    if (!this.configStore || this._unloaded)
      return 0;
    const pages = [...this.configStore.getAllPages().values()];
    let count = 0;
    for (const page of pages) {
      for (const block of page.blocks) {
        if (block.type !== "component")
          continue;
        if (onlyPath) {
          const resolved = resolveComponentPath((_a = block.compPath) != null ? _a : "", this.componentsFolder);
          if (resolved !== onlyPath)
            continue;
        }
        this.refreshBlock(block.id);
        count++;
      }
    }
    return count;
  }
  renderSpecificBlocks(blockIds) {
    if (this._unloaded)
      return;
    if (this._rendering) {
      if (!this._pendingBlockRefresh)
        this._pendingBlockRefresh = /* @__PURE__ */ new Set();
      for (const id of blockIds)
        this._pendingBlockRefresh.add(id);
      return;
    }
    this._renderSpecificBlocksNow(blockIds);
  }
  _renderSpecificBlocksNow(blockIds) {
    const gen = this._renderGen;
    for (const [pageId, entry] of this.pageGrids) {
      const blockEls = entry.el.querySelectorAll(".workbench-block");
      blockEls.forEach((blockEl) => {
        var _a, _b, _c;
        const blockId = blockEl.dataset.blockId;
        if (!blockId || !blockIds.has(blockId))
          return;
        if (this._unloaded || gen !== this._renderGen || !blockEl.isConnected)
          return;
        const page = (_a = this.configStore) == null ? void 0 : _a.getPageById(pageId);
        if (!page)
          return;
        const block = page.getBlockById(blockId);
        if (!block)
          return;
        (_b = this.blockManager) == null ? void 0 : _b.destroyBlockRenderers(blockId);
        if (this.isBlockOrphaned(block)) {
          const contentEl = blockEl.querySelector(".workbench-block-content");
          if (contentEl) {
            contentEl.empty();
            contentEl.createDiv("workbench-block-orphaned").textContent = this.orphanedText(block);
          }
          return;
        }
        (_c = this.blockManager) == null ? void 0 : _c.renderBlock(block, blockEl, this.editing);
      });
    }
  }
  switchToCachedPage(pageId) {
    var _a;
    if (this._unloaded)
      return;
    this.containerEl.querySelectorAll(".workbench-nav-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.pageId === pageId);
    });
    this.syncPageBackgroundLayer();
    this.syncNavHeight();
    for (const [id, entry] of this.pageGrids) {
      if (id === pageId) {
        entry.el.style.display = "";
        const page = (_a = this.configStore) == null ? void 0 : _a.getPageById(pageId);
        if (page && (entry.el.children.length === 0 || entry.fingerprint !== this.fingerprintPage(page))) {
          this.destroyGridRenderers(entry.el);
          entry.el.empty();
          this.renderPageGrid(page, entry.el);
        }
      } else {
        entry.el.style.display = "none";
      }
    }
  }
  /**
   * 单页指纹：网格重建的唯一判据（renderPageGrid / renderCurrentPageGrid / invalidateStaleGrids
   * 与三处 sync* 都靠它）。原来直接 `JSON.stringify(page.toJSON())`——每页全量序列化，
   * 而 toJSON 还要深拷贝 actions / compConfig / cascadeNotes，一次 render 里被调用 6 遍。
   *
   * 这里改成廉价拼串：只拼**影响栅格 DOM 结构**的字段。必须覆盖全，漏一个就会出现
   * 「该重建却不重建」；反过来，纯内容字段（笔记正文）另有刷新通道（refreshBlock /
   * renderSpecificBlocks / 文件监听），不靠指纹。
   */
  fingerprintPage(page) {
    var _a, _b, _c;
    const rows = [
      String(page.columns),
      String(page.rowHeight),
      page.scrollEnabled ? "1" : "0",
      String(page.blocks.length)
    ];
    for (const b of page.blocks) {
      rows.push([
        b.id,
        b.type,
        (_a = b.subtype) != null ? _a : "",
        // 位置 / 尺寸：拖拽与缩放会就地改这两对数字，指纹变了说明 DOM 需要重建
        b.position.col,
        b.position.row,
        b.size.cols,
        b.size.rows,
        b.title,
        b.displayName,
        b.showTitle ? "1" : "0",
        b.showBackground ? "1" : "0",
        b.headerDecor,
        b.headerIcon,
        (_b = b.blockPadding) != null ? _b : "",
        // 内容来源：外部改了 .md（reload）后也靠这几位触发重建，
        // 否则卡片会停在外部的旧引用上
        b.notes.join(""),
        b.url,
        b.compPath,
        b.cascadeNotes.map((item) => {
          var _a2;
          return `${item.path}${(_a2 = item.label) != null ? _a2 : ""}`;
        }).join(""),
        String(b.activeCascadeIndex),
        (_c = b.cascadeNavWidth) != null ? _c : "",
        // 快捷操作卡的按钮 / 分组：只拼参与渲染的字段（extra 是原样写回的未知键，不影响显示）
        b.actions.map((a) => [
          a.id,
          a.kind,
          a.label,
          a.icon,
          a.run,
          a.target,
          a.folder,
          a.iconBg,
          a.iconColor
        ].join("")).join(""),
        // 组件配置：组件自己 saveConfig 后不重建栅格（见 BlockManager：绝不整页重渲染），
        // 这里保留它只为感知「外部改文件」带来的配置变化，代价只是每个组件卡一个小对象。
        b.compConfig ? JSON.stringify(b.compConfig) : ""
      ].join("\0"));
    }
    return rows.join("");
  }
  destroyGridRenderers(grid) {
    grid.querySelectorAll(".workbench-block").forEach((blockEl) => {
      var _a;
      const blockId = blockEl.dataset.blockId;
      if (blockId)
        (_a = this.blockManager) == null ? void 0 : _a.destroyBlockRenderers(blockId);
    });
  }
  reconcileGrids(mainEl) {
    var _a;
    if (!this.configStore)
      return;
    (_a = mainEl.querySelector(".workbench-empty")) == null ? void 0 : _a.remove();
    const items = this.navItemsForRender();
    const wanted = new Set(items.map((i) => i.pageId));
    for (const [pageId, entry] of [...this.pageGrids]) {
      if (!wanted.has(pageId)) {
        this.destroyGridRenderers(entry.el);
        entry.el.remove();
        this.pageGrids.delete(pageId);
      }
    }
    const currentId = this.configStore.currentPageId;
    for (const item of items) {
      if (this.pageGrids.has(item.pageId))
        continue;
      const page = this.configStore.getPageById(item.pageId);
      const grid = mainEl.createDiv("workbench-grid");
      grid.style.position = "relative";
      grid.style.width = "100%";
      grid.dataset.pageId = item.pageId;
      if (page)
        this.applyGridLayout(page, grid);
      else
        grid.style.height = "100%";
      if (item.pageId !== currentId)
        grid.style.display = "none";
      this.pageGrids.set(item.pageId, { el: grid, fingerprint: "" });
    }
    for (const [pageId, entry] of this.pageGrids) {
      entry.el.style.display = pageId === currentId ? "" : "none";
    }
  }
  renderCurrentPageGrid() {
    if (!this.configStore)
      return;
    const currentId = this.configStore.currentPageId;
    if (!currentId)
      return;
    const entry = this.pageGrids.get(currentId);
    if (!entry)
      return;
    const page = this.configStore.getPageById(currentId);
    if (!page)
      return;
    if (entry.el.children.length > 0 && entry.fingerprint === this.fingerprintPage(page))
      return;
    this.destroyGridRenderers(entry.el);
    entry.el.empty();
    this.renderPageGrid(page, entry.el);
  }
  /**
   * 把刚在 DOM 里应用过的改动认作「已同步」：重算并盖上当前页指纹，
   * 随后保存成功触发的 notifyListeners() 就不会把整页卡片重建。
   * 只用于「模型改了、DOM 也已就地改好」的路径；其它改动指纹不同，照常重建。
   */
  syncCurrentGridFingerprint() {
    if (this._unloaded || !this.configStore)
      return;
    const currentId = this.configStore.currentPageId;
    if (!currentId)
      return;
    const entry = this.pageGrids.get(currentId);
    if (!entry)
      return;
    const page = this.configStore.getPageById(currentId);
    if (!page)
      return;
    entry.fingerprint = this.fingerprintPage(page);
  }
  invalidateStaleGrids() {
    if (!this.configStore)
      return;
    const currentId = this.configStore.currentPageId;
    for (const [pageId, entry] of this.pageGrids) {
      if (pageId === currentId)
        continue;
      const page = this.configStore.getPageById(pageId);
      if (!page)
        continue;
      const fp = this.fingerprintPage(page);
      if (fp !== entry.fingerprint) {
        this.destroyGridRenderers(entry.el);
        entry.el.empty();
        entry.fingerprint = fp;
      }
    }
  }
  pruneUrlIframes() {
    if (!this.configStore || !this.blockManager)
      return;
    const keep = /* @__PURE__ */ new Set();
    for (const [, page] of this.configStore.getAllPages()) {
      for (const block of page.blocks)
        keep.add(block.id);
    }
    this.blockManager.pruneUrlIframes(keep);
  }
  /** `path.md#Heading` → 展开后的 `path.md`（动态引用按今天展开）；空/非字符串引用返回 ''。 */
  notePathFromRef(ref) {
    if (typeof ref !== "string" || !ref)
      return "";
    return resolveNoteRef(ref, (fmt) => (0, import_obsidian15.moment)().format(fmt)).path;
  }
  /** 「引用内容已删除或移动」的提示文案（渲染层多处复用），带上原引用，方便直接重新绑定。 */
  orphanedText(block) {
    var _a, _b;
    const ref = block.type === "cascade" ? ((_a = block.cascadeNotes) != null ? _a : []).map((item) => item.path).filter(Boolean).join(", ") : this.notePathFromRef((_b = block.notes) == null ? void 0 : _b[0]);
    const base = this.lang === "zh" ? "\u5F15\u7528\u7684\u6587\u4EF6\u5DF2\u5220\u9664\u6216\u79FB\u52A8" : "Referenced file deleted or moved";
    return ref ? `${base}: ${ref}` : base;
  }
  /**
   * 模型里的 orphaned 只在删除事件里打一次，不落盘、也不会自愈。
   * 渲染前先看引用现在还能不能解析：能解析就清掉标记照常渲染，
   * 否则一次重命名（外部删除+新建）就能把这张卡永久锁死在错误态，换任何文件都不渲染。
   */
  isBlockOrphaned(block) {
    var _a;
    if (!block.orphaned)
      return false;
    if ((_a = this.blockManager) == null ? void 0 : _a.blockReferencesResolve(block)) {
      block.orphaned = false;
      return false;
    }
    return true;
  }
  /**
   * 卡片可打开的源目标。note = 绑定的第一篇笔记（`url:` 非空时改为外部链接，
   * 与卡片渲染的优先级一致：url 优先于 notes）；cascade = 所有能解析到文件的条目，
   * 外加外部链接条目（`sourceOfRef` 判为 `'url'`，一个都不剩时返回 null）。
   * 解析不到目标的 note 卡、没有任何可解析条目的 cascade 卡返回 null——不渲染死按钮。
   */
  resolveBlockOpenTarget(block) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    if (block.type === "note" || block.type === "url") {
      if (noteSourceOf(block) === "url") {
        const url = (block.url || "").trim();
        return url ? { kind: "external", url } : null;
      }
      const path = this.notePathFromRef(block.notes[0]);
      if (!path)
        return null;
      const file = (_b = (_a = this.blockManager) == null ? void 0 : _a.resolvePathToFile(path)) != null ? _b : null;
      return file ? { kind: "note", file } : null;
    }
    if (block.type === "cascade") {
      const items = [];
      for (const entry of (_c = block.cascadeNotes) != null ? _c : []) {
        const ref = (typeof entry.path === "string" ? entry.path : "").trim();
        if (!ref)
          continue;
        const configured = typeof entry.label === "string" ? entry.label.trim() : "";
        if (sourceOfRef(ref) === "url") {
          const url = stripWikiLinkWrapper(ref);
          items.push({ kind: "url", url, label: configured || this.blockNameFromUrl(url) });
          continue;
        }
        const path = this.notePathFromRef(ref);
        if (!path)
          continue;
        const file = (_e = (_d = this.blockManager) == null ? void 0 : _d.resolvePathToFile(path)) != null ? _e : null;
        if (!file)
          continue;
        items.push({ kind: "file", file, label: configured || file.basename });
      }
      return items.length > 0 ? { kind: "cascade", items } : null;
    }
    if (block.type === "component") {
      const path = resolveComponentPath((_f = block.compPath) != null ? _f : "", this.componentsFolder);
      if (!path)
        return null;
      const file = (_h = (_g = this.blockManager) == null ? void 0 : _g.resolvePathToFile(path)) != null ? _h : null;
      return file ? { kind: "note", file } : null;
    }
    return null;
  }
  /** 组件目录（与 BlockManager 同一兜底）：`.js` 组件的默认查找目录。 */
  get componentsFolder() {
    const folder = this.plugin.settings.componentsFolder;
    return (typeof folder === "string" ? folder.trim() : "") || "workbench-components";
  }
  /** 在右侧新建标签页打开已解析的笔记（不信任原始引用串）。 */
  async openNoteInNewTab(file) {
    var _a;
    if (!/^(md|markdown)$/i.test(file.extension || "")) {
      await ((_a = this.blockManager) == null ? void 0 : _a.openFileExternally(file));
      return;
    }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({
      type: "markdown",
      state: { file: file.path },
      active: true
    });
  }
  buildBlockElement(block, page) {
    const el = document.createElement("div");
    el.className = "workbench-block";
    el.dataset.blockId = block.id;
    if (typeof block.blockPadding === "number") {
      el.style.setProperty("--workbench-block-pad", `${block.blockPadding}px`);
    }
    if (block.showBackground === false)
      el.classList.add("workbench-block-bg-hidden");
    el.dataset.headerDecor = block.headerDecor;
    const colSpan = Math.min(block.size.cols, page.columns);
    const rowSpan = block.size.rows;
    el.style.gridColumn = `${block.position.col + 1} / span ${colSpan}`;
    el.style.gridRow = `${block.position.row + 1} / span ${rowSpan}`;
    if (!this.editing) {
      el.style.cursor = "default";
    }
    const headerName = this.getBlockDisplayName(block);
    const wantTitle = block.showTitle === true && !!headerName;
    if (wantTitle) {
      el.classList.add("has-header");
      const headerEl = el.createDiv("workbench-block-header");
      const title = headerEl.createDiv("workbench-block-title");
      title.textContent = headerName;
      title.title = headerName;
      this.syncHeaderDecor(headerEl, block.headerDecor, block.headerIcon);
    }
    const content = el.createDiv("workbench-block-content");
    content.style.maxHeight = "100%";
    if (block.type === "cascade") {
      el.style.display = "flex";
      el.style.flexDirection = "column";
      content.style.flex = "1";
      content.style.minHeight = "0";
      content.style.maxHeight = "none";
      content.style.overflow = "hidden";
    }
    if (block.type === "action") {
      el.addClass("workbench-block-action");
      el.style.display = "flex";
      el.style.flexDirection = "column";
      content.style.flex = "1";
      content.style.minHeight = "0";
      content.style.maxHeight = "none";
      content.style.overflow = "auto";
    }
    if (block.type === "component") {
      el.addClass("workbench-block-component");
      el.style.display = "flex";
      el.style.flexDirection = "column";
      content.style.flex = "1";
      content.style.minHeight = "0";
      content.style.maxHeight = "none";
      content.style.cursor = "default";
    }
    if (this.isBlockOrphaned(block)) {
      content.createDiv("workbench-block-orphaned").textContent = this.orphanedText(block);
    }
    const actionsHotspot = el.createDiv("workbench-block-actions-hotspot");
    const actions = el.createDiv("workbench-block-actions");
    const openTarget = this.resolveBlockOpenTarget(block);
    if (openTarget)
      this.appendOpenSourceButton(actions, openTarget);
    if (!this.editing && !openTarget) {
      actions.remove();
      actionsHotspot.remove();
    }
    if (this.editing) {
      el.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        this.openBlockSettings(block, page);
      });
      const grip = el.createDiv("workbench-block-grip");
      (0, import_obsidian15.setIcon)(grip, "move");
      grip.title = this.lang === "zh" ? "\u62D6\u52A8\u5361\u7247" : "Drag block";
      const resizeHandle = el.createDiv("workbench-block-resize");
      resizeHandle.addEventListener("pointerdown", (e) => this.startResize(e, block, el, page));
      const copyBtn = actions.createEl("button", { cls: "workbench-block-copy" });
      (0, import_obsidian15.setIcon)(copyBtn, "copy");
      copyBtn.title = lookup(blockI18n, this.lang, "copy");
      copyBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      copyBtn.addEventListener("dblclick", (e) => e.stopPropagation());
      copyBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.duplicateBlock(block, page);
      });
      const gear = actions.createEl("button", { cls: "workbench-block-gear" });
      (0, import_obsidian15.setIcon)(gear, "settings");
      gear.title = lookup(blockI18n, this.lang, "blockSettings");
      gear.addEventListener("pointerdown", (e) => e.stopPropagation());
      gear.addEventListener("dblclick", (e) => e.stopPropagation());
      gear.addEventListener("click", (e) => {
        e.stopPropagation();
        this.openBlockSettings(block, page);
      });
      el.addEventListener("pointerdown", (e) => {
        const target = e.target;
        if (!target)
          return;
        if (target.closest(".workbench-block-resize, button"))
          return;
        if (e.pointerType === "touch" && !target.closest(".workbench-block-grip, .workbench-block-header"))
          return;
        this.startDrag(e, block, el, page);
      });
    }
    if (this.containerEl.classList.contains("has-glow")) {
      this.appendGlowRing(el);
      this.bindGlowSpotlight(el);
    }
    return el;
  }
  /**
   * 卡片外观动效的描边层：经典环绕使用 16 段叠加拖尾，其余方案只保留一个圆角矩形。
   * 模式切换时按 data-glow-mode 重建内容，避免旧预览留下不匹配的 rect 数量。
   * 层只在本轴打开时创建；关轴时 syncGlowRings 会整层摘掉，未开这个轴的工作台没有这个节点。
   */
  appendGlowRing(el, mode = this.containerEl.dataset.glowMotion || "off") {
    const existing = el.querySelector(".workbench-glow-ring");
    if ((existing == null ? void 0 : existing.dataset.glowMode) === mode)
      return;
    existing == null ? void 0 : existing.remove();
    const svg = el.createSvg("svg", { cls: "workbench-glow-ring" });
    svg.setAttribute("aria-hidden", "true");
    svg.dataset.glowMode = mode;
    if (mode !== "flow") {
      svg.createSvg("rect");
      return;
    }
    const SEGMENTS = 16;
    const HEAD = 6;
    const TAIL = 26;
    for (let k = 1; k <= SEGMENTS; k++) {
      const len = k === 1 ? HEAD : HEAD + (TAIL - HEAD) * (k - 2) / (SEGMENTS - 1);
      const alpha = k <= 2 ? 1 : 1 / (k - 1);
      const rect = svg.createSvg("rect", { attr: { pathLength: 100 } });
      const gap = (50 - len).toFixed(2);
      rect.style.strokeDasharray = `${len.toFixed(2)} ${gap} ${len.toFixed(2)} ${gap}`;
      rect.style.strokeOpacity = alpha.toFixed(4);
    }
  }
  /**
   * 聚光模式把指针位置写进卡片 CSS 变量；其他模式在事件入口直接返回，不量布局。
   * 触屏没有稳定悬停点，保留 CSS 的顶部静态光斑即可。
   */
  bindGlowSpotlight(el) {
    if (this._glowPointerBound.has(el))
      return;
    this._glowPointerBound.add(el);
    el.addEventListener("pointermove", (event) => {
      if (this.containerEl.dataset.glowMotion !== "spotlight")
        return;
      if (event.pointerType === "touch")
        return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0)
        return;
      el.style.setProperty("--workbench-glow-x", `${event.clientX - rect.left}px`);
      el.style.setProperty("--workbench-glow-y", `${event.clientY - rect.top}px`);
    });
  }
  /**
   * 轴开关变化时同步动效层：开 → 给已有卡片补建（外观弹窗的即时预览只切类，不重建卡片）；
   * 关 → 全部摘掉。新建卡片由 buildBlockElement 自己补。
   */
  syncGlowRings(on) {
    var _a;
    if (this._unloaded)
      return;
    const mode = this.containerEl.dataset.glowMotion || "off";
    for (const el of Array.from(this.containerEl.querySelectorAll(".workbench-block"))) {
      if (on) {
        this.appendGlowRing(el, mode);
        this.bindGlowSpotlight(el);
      } else {
        (_a = el.querySelector(".workbench-glow-ring")) == null ? void 0 : _a.remove();
      }
    }
  }
  /**
   * 「打开源笔记」按钮：编辑模式与查看（锁定）模式都挂。
   * 只有能解析到源笔记时才调用——note 卡解析绑定笔记；cascade 卡要求至少一个条目
   * 可解析或可打开（外部链接条目在菜单里直接交给系统浏览器）。
   * 按钮挂在 `.workbench-block-actions` 里（由 CSS 做成卡片最右上角的浮层；编辑与查看
   * 两种模式都随卡片悬停露出，触屏常显），
   * 所以无标题的卡片也能用；它拦住 pointerdown/dblclick/click，避免在编辑模式触发拖拽或设置弹窗。
   */
  appendOpenSourceButton(actions, openTarget) {
    const openBtn = actions.createEl("button", { cls: "workbench-block-open" });
    (0, import_obsidian15.setIcon)(openBtn, "external-link");
    const openLabel = lookup(blockI18n, this.lang, "openSourceNote");
    openBtn.title = openLabel;
    openBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    openBtn.addEventListener("dblclick", (e) => e.stopPropagation());
    openBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (openTarget.kind === "note") {
        void this.openNoteInNewTab(openTarget.file);
        return;
      }
      if (openTarget.kind === "external") {
        window.open(openTarget.url, "_blank");
        return;
      }
      const rect = openBtn.getBoundingClientRect();
      const menu = new import_obsidian15.Menu();
      for (const item of openTarget.items) {
        menu.addItem(
          (entry) => entry.setTitle(item.label).setIcon(item.kind === "url" ? "external-link" : "file-text").onClick(() => {
            if (item.kind === "url") {
              window.open(item.url, "_blank");
              return;
            }
            void this.openNoteInNewTab(item.file);
          })
        );
      }
      menu.showAtPosition({ x: rect.left, y: rect.bottom });
    });
  }
  openBlockSettings(block, page) {
    if (!this.configStore)
      return;
    if (this._blockSettingsModals.has(block.id))
      return;
    const store = this.configStore;
    const modal = new BlockSettingsModal(
      this.app,
      store,
      page,
      block,
      this.getDefaultBlockName(block),
      this.lang,
      // 保存：记一个撤销快照 → 落盘 → 只重建这一张卡。
      (blockId) => {
        store.recordLayoutChange();
        store.save();
        this.refreshBlock(blockId);
      },
      // 删除：弹窗已按 id 重新解析，这里拿到的是当前模型里的活页与活卡
      (page2, block2) => {
        page2.removeBlock(block2.id);
        store.recordLayoutChange();
        store.save();
        this.render();
      },
      // 预览：只把改动应用到活卡并重建这张卡，不落盘（关窗未保存会还原）
      (blockId) => this.refreshBlock(blockId),
      {
        // 卡片可搬去的文件：当前 vault 里所有 workbench 文件
        workbenchFiles: () => {
          const files = Array.from(this.plugin.getWorkbenchFiles().entries()).map(([path, label]) => ({ path, label: label || path }));
          if (!files.some((file) => file.path === this.filePath)) {
            files.unshift({ path: this.filePath, label: this.filePath });
          }
          return files.sort((a, b) => a.label.localeCompare(b.label));
        },
        // 文件列表兜底：metadataCache 还没解析完的文件读一次文件头再判定
        refreshFiles: () => this.plugin.ensureWorkbenchFileList(),
        // 别的文件的页：现加载那个 store（不渲染它，只要页列表）
        loadPages: async (filePath) => {
          const target = await this.plugin.getOrCreateConfigStore(filePath);
          return target.getNavItems().map((item) => ({ id: item.pageId, name: item.name }));
        },
        // 跨文件转移：源页移除 → 目标页加入 → 两个文件各存一次
        moveToFile: (fromPage, targetBlock, targetFilePath, targetPageId) => {
          void (async () => {
            var _a, _b, _c;
            const targetStore = await this.plugin.getOrCreateConfigStore(targetFilePath);
            const fallbackPageId = (_b = (_a = targetStore.getNavItems()[0]) == null ? void 0 : _a.pageId) != null ? _b : "";
            const targetPage = (_c = targetPageId ? targetStore.getPageById(targetPageId) : void 0) != null ? _c : targetStore.getPageById(fallbackPageId);
            if (!targetPage) {
              new import_obsidian15.Notice(this.lang === "zh" ? "\u76EE\u6807\u6587\u4EF6\u91CC\u6CA1\u6709\u53EF\u7528\u9875\u9762" : "The target file has no page");
              return;
            }
            fromPage.removeBlock(targetBlock.id);
            if (this.plugin.isBlockIdTaken(targetBlock.id)) {
              targetBlock.id = crypto.randomUUID();
              if (/^(?:card|block)-[0-9a-f]{8}$/i.test(targetBlock.title)) {
                targetBlock.title = `block-${targetBlock.id.substring(0, 8)}`;
              }
            }
            targetBlock.position = {
              col: Math.max(0, Math.min(targetBlock.position.col, Math.max(0, targetPage.columns - 1))),
              row: Math.max(0, Math.min(targetBlock.position.row, 11))
            };
            targetPage.addBlock(targetBlock);
            store.recordLayoutChange();
            store.save();
            targetStore.recordLayoutChange();
            targetStore.save();
            this.plugin.refreshOpenWorkbenches();
          })();
        }
      }
    );
    this._blockSettingsModals.set(block.id, modal);
    const originalOnClose = modal.onClose.bind(modal);
    modal.onClose = () => {
      this._blockSettingsModals.delete(block.id);
      originalOnClose();
    };
    modal.open();
  }
  /**
   * 每 workbench 外观设置。预览只写渲染器内存槽（存 setting），绝不触碰 ConfigStore；
   * 保存走唯一的 setWorkbenchThemeSetting → recordLayoutChange → save → render 链。
   */
  openWorkbenchThemeModal() {
    var _a;
    if (!this.configStore)
      return;
    if (this._themeModal)
      return;
    const modal = new WorkbenchThemeModal(this.app, this.lang, {
      mode: "workbench",
      setting: this.configStore.getWorkbenchThemeSetting(),
      userStyles: this.plugin.settings.userThemeStyles,
      hiddenStyleIds: this.plugin.settings.hiddenStyleIds,
      styleOrder: this.plugin.settings.styleOrder,
      initialStyleChoice: (_a = this.plugin.settings.themeStyleChoices[this.filePath]) != null ? _a : null,
      onStyleChoiceChange: (styleId) => {
        this.plugin.settings.themeStyleChoices[this.filePath] = styleId;
        void this.plugin.saveSettings();
      },
      fallbackStyleId: this.plugin.settings.activeThemeStyleId,
      // 「保存样式到」：按用户挑中的 id 写回 data.json（内置样式则复制成同 id 的用户样式来遮蔽它）。
      // 只动 data.json，不动这个看板的文件。
      onSaveAsStyle: async (def) => {
        const styles = this.plugin.settings.userThemeStyles;
        const idx = styles.findIndex((s) => s.id === def.id);
        if (idx >= 0)
          styles[idx] = { ...def };
        else
          styles.push(def);
        await this.plugin.saveSettings();
        this.plugin.refreshOpenWorkbenches();
      },
      // 即时预览：设置预览槽后只重写外观 DOM，不做整页 render()
      onPreview: (setting) => {
        this._themePreview = setting;
        this.applyWorkbenchAppearance(this.resolveTheme(setting));
      },
      // 保存：先清预览，再走唯一持久化链，避免预览被二次应用。
      // 外观改动立即 flush 落盘，不等 500ms 防抖——窗口期内任何 modify 事件触发的
      // reload() 都会 cancelPendingSave()，把这次外观设置静默吞掉。
      // 落盘后再核一次磁盘：被守卫跳过或被外部修改覆盖时用 persistThemeDirectly()
      // 只改注释行补写回去，绝不让用户看到「保存后又还原」。
      //
      // 契约（WorkbenchThemeModal 那一 lane）：onSave 抛错 = 保存失败，
      // 弹窗 await 后**保持打开**、自己给 Notice 并重推预览；只有正常 resolve 才关窗。
      // 所以这里「连 persistThemeDirectly 都没救回来」必须 throw，不能只 Notice 了事
      // ——那样弹窗会以为成功而关掉，用户输入全丢。
      onSave: async (setting) => {
        this._themePreview = void 0;
        const store = this.configStore;
        store.setWorkbenchThemeSetting(setting);
        const intended = store.getWorkbenchThemeSetting();
        store.recordLayoutChange();
        await store.flush(true);
        const persisted = await store.hasThemeOnDisk(intended);
        const kept = JSON.stringify(store.getWorkbenchThemeSetting()) === JSON.stringify(intended);
        if (!persisted || !kept) {
          const recovered = await store.persistThemeDirectly(intended);
          if (!recovered) {
            const reason = store.lastSaveSkipReason ? `: ${store.lastSaveSkipReason}` : "";
            throw new Error(`${this.t("themeSaveFailed")}${reason}`);
          }
        }
        this.render();
      },
      // 取消 / X / Esc：清预览并回到 ConfigStore 的实际 setting
      onCancel: () => {
        var _a2, _b;
        this._themePreview = void 0;
        this.applyWorkbenchAppearance(
          this.resolveTheme((_b = (_a2 = this.configStore) == null ? void 0 : _a2.getWorkbenchThemeSetting()) != null ? _b : null)
        );
      }
    });
    this._themeModal = modal;
    const originalOnClose = modal.onClose.bind(modal);
    modal.onClose = () => {
      if (this._themeModal === modal)
        this._themeModal = null;
      originalOnClose();
    };
    modal.open();
  }
  /** 未填写自定义名称时，从卡片引用的内容推断默认显示名 */
  getDefaultBlockName(block) {
    var _a;
    if (block.type === "cascade") {
      const items = block.cascadeNotes || [];
      const preferred = items[(_a = block.activeCascadeIndex) != null ? _a : 0];
      const ordered = preferred ? [preferred, ...items.filter((item) => item !== preferred)] : items;
      for (const item of ordered) {
        const label = (item.label || "").trim();
        if (label)
          return label;
        const ref = (typeof item.path === "string" ? item.path : "").trim();
        if (!ref)
          continue;
        return sourceOfRef(ref) === "url" ? this.blockNameFromUrl(ref) : this.blockNameFromPath(ref);
      }
    } else if (block.type === "note" || block.type === "url") {
      if (noteSourceOf(block) === "url")
        return this.blockNameFromUrl(block.url);
      if (block.notes[0])
        return this.blockNameFromPath(block.notes[0]);
    }
    const title = (block.title || "").trim();
    if (title)
      return title;
    return "";
  }
  /** 标题栏显示名：自定义名称优先，为空时回退默认名 */
  getBlockDisplayName(block) {
    const custom = (block.displayName || "").trim();
    return custom || this.getDefaultBlockName(block);
  }
  /** 路径取文件名并去掉扩展名（md / html / canvas / pdf 都只显示文件名）；动态引用先按今天展开。 */
  blockNameFromPath(path) {
    const expanded = applyDateTokens(path, (fmt) => (0, import_obsidian15.moment)().format(fmt));
    const base = expanded.split("/").pop() || expanded;
    return base.replace(/\.[^./]+$/i, "");
  }
  /**
   * 外部链接的默认名：域名（去掉 `www.`），域名拿不到时取路径最后一段。
   * 与原来 url 卡一致——没填名称时标题栏不会空着。解析不了就退回原串。
   */
  blockNameFromUrl(url) {
    const raw = (url || "").trim();
    if (!raw)
      return "";
    try {
      const parsed = new URL(raw);
      const host = parsed.hostname.replace(/^www\./i, "");
      if (host)
        return host;
      const segment = parsed.pathname.split("/").filter(Boolean).pop() || "";
      if (segment) {
        try {
          return decodeURIComponent(segment);
        } catch (e) {
          return segment;
        }
      }
      return raw;
    } catch (e) {
      return raw;
    }
  }
  _setDragSession(abort) {
    if (this._dragAbort && this._dragAbort !== abort)
      this._dragAbort();
    this._dragAbort = abort;
  }
  _abortDragSession() {
    const abort = this._dragAbort;
    this._dragAbort = null;
    if (abort)
      abort();
  }
  /**
   * 指针捕获：拖拽/缩放期间把后续 move/up 都定向到同一个元素。
   * 移动端尤其必需——手指一离开卡片的边界，没有捕获就再也收不到 up，
   * 会话会一直挂着（卡片停在半路、_dragAbort 指向死会话）。
   * 捕获失败不影响功能：document 上的监听仍在，只是拿不到窗口外的释放。
   */
  _capturePointer(el, pointerId) {
    try {
      el.setPointerCapture(pointerId);
    } catch (e) {
    }
  }
  _releasePointer(el, pointerId) {
    try {
      if (el.hasPointerCapture(pointerId))
        el.releasePointerCapture(pointerId);
    } catch (e) {
    }
  }
  /**
   * 单次拖拽会话（Pointer Events）。鼠标 / 触控笔 / 手指共用同一条路径：
   * 因此移动端与桌面端的行为是同一份代码，不存在「桌面能拖、触屏不能」的分叉。
   * - 指针捕获到卡片上：手指滑出卡片/窗口也能收到 move/up（否则一离开就丢 up）。
   * - pointercancel（系统接管手势、来电等）与 window blur 都走 abort，绝不留下悬挂的会话。
   * - 桌面行为保持不变：任意位置起拖、`_abortDragSession` 清理、blur 兜底。
   */
  startDrag(e, block, blockEl, page) {
    if (!this.editing || !this.configStore || this._unloaded)
      return;
    if (e.button !== 0)
      return;
    e.stopPropagation();
    const pointerId = e.pointerId;
    const startX = e.clientX;
    const startY = e.clientY;
    const grid = blockEl.closest(".workbench-grid");
    const gridRect = grid == null ? void 0 : grid.getBoundingClientRect();
    if (!gridRect)
      return;
    const cellHeight = this.rowCellHeight(page, grid);
    const cellWidth = gridRect.width / page.columns;
    const spanCols = Math.min(block.size.cols, page.columns);
    const spanRows = Math.min(block.size.rows, 12);
    const maxCol = Math.max(0, page.columns - spanCols);
    const maxRow = Math.max(0, 12 - spanRows);
    blockEl.style.zIndex = "100";
    blockEl.style.boxShadow = "0 4px 20px rgba(0,0,0,0.25)";
    blockEl.style.transition = "none";
    const ghost = document.createElement("div");
    ghost.className = "workbench-drag-ghost";
    ghost.style.cssText = "background:var(--interactive-accent);opacity:0.12;border-radius:8px;pointer-events:none;z-index:99;transition:none;";
    grid.appendChild(ghost);
    const computeTarget = (dx, dy) => {
      const colOffset = Math.round(dx / cellWidth);
      const rowOffset = Math.round(dy / cellHeight);
      return {
        col: Math.max(0, Math.min(maxCol, block.position.col + colOffset)),
        row: Math.max(0, Math.min(maxRow, block.position.row + rowOffset))
      };
    };
    const updateGhost = (col, row, invalid) => {
      ghost.style.gridColumn = `${col + 1} / span ${spanCols}`;
      ghost.style.gridRow = `${row + 1} / span ${spanRows}`;
      ghost.style.background = invalid ? "var(--text-error)" : "var(--interactive-accent)";
    };
    updateGhost(block.position.col, block.position.row, false);
    let aborted = false;
    let moved = false;
    const cleanup = () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("blur", onBlur);
      this._releasePointer(blockEl, pointerId);
      if (this._dragAbort === abort)
        this._dragAbort = null;
      ghost.remove();
      blockEl.style.zIndex = "";
      blockEl.style.boxShadow = "";
      blockEl.style.transform = "";
      blockEl.style.transition = "";
    };
    const abort = () => {
      if (aborted)
        return;
      aborted = true;
      cleanup();
    };
    const finish = (ev) => {
      if (aborted)
        return;
      aborted = true;
      cleanup();
      if (ev.pointerType === "touch" && moved)
        this._suppressClickUntil = Date.now() + 400;
      const { col: newCol, row: newRow } = computeTarget(ev.clientX - startX, ev.clientY - startY);
      if (this.overlaps(block.id, newCol, newRow, spanCols, spanRows, page)) {
        return;
      }
      if (newCol !== block.position.col || newRow !== block.position.row) {
        block.position.col = newCol;
        block.position.row = newRow;
        blockEl.style.gridColumn = `${newCol + 1} / span ${spanCols}`;
        blockEl.style.gridRow = `${newRow + 1} / span ${spanRows}`;
        this.configStore.recordLayoutChange();
        this.configStore.save();
        this.syncCurrentGridFingerprint();
      }
    };
    const onPointerMove = (ev) => {
      if (aborted)
        return;
      if (ev.pointerType !== "touch" && ev.buttons === 0) {
        abort();
        return;
      }
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3)
        moved = true;
      blockEl.style.transform = `translate(${dx}px, ${dy}px)`;
      const target = computeTarget(dx, dy);
      const invalid = this.overlaps(block.id, target.col, target.row, spanCols, spanRows, page);
      updateGhost(target.col, target.row, invalid);
    };
    const onPointerUp = (ev) => finish(ev);
    const onPointerCancel = () => abort();
    const onBlur = () => abort();
    this._setDragSession(abort);
    this._capturePointer(blockEl, pointerId);
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("blur", onBlur);
  }
  overlaps(excludeId, col, row, cols, rows, page) {
    var _a;
    const target = page != null ? page : (_a = this.configStore) == null ? void 0 : _a.currentPage;
    if (!target)
      return false;
    for (const c of target.blocks) {
      if (c.id === excludeId)
        continue;
      if (col < c.position.col + c.size.cols && col + cols > c.position.col && row < c.position.row + c.size.rows && row + rows > c.position.row) {
        return true;
      }
    }
    return false;
  }
  /** 双击建卡的落点：从点击格开始找最近的 2×2 空位，避免新卡压住已有卡。 */
  findFreeGridPosition(page, preferredCol, preferredRow, cols, rows) {
    const maxRow = Math.max(0, 12 - rows);
    const maxCol = Math.max(0, page.columns - cols);
    let best = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let row = 0; row <= maxRow; row++) {
      for (let col = 0; col <= maxCol; col++) {
        if (this.overlaps("", col, row, cols, rows, page))
          continue;
        const distance = Math.abs(col - preferredCol) + Math.abs(row - preferredRow);
        if (distance < bestDistance) {
          best = { row, col };
          bestDistance = distance;
        }
      }
    }
    return best;
  }
  /**
   * 单次缩放会话（Pointer Events）：与 startDrag 同一套约定——
   * 指针捕获、pointercancel/blur 走 abort 回滚到落盘尺寸、桌面鼠标行为不变。
   * 触屏的手势冲突靠 CSS 的 touch-action: none 只加在右下角把手上（见 styles.css）。
   */
  startResize(e, block, blockEl, page) {
    if (!this.editing || !this.configStore || this._unloaded)
      return;
    if (e.button !== 0)
      return;
    e.stopPropagation();
    e.preventDefault();
    const pointerId = e.pointerId;
    const startX = e.clientX;
    const startY = e.clientY;
    const startCols = block.size.cols;
    const startRows = block.size.rows;
    const columns = page.columns;
    const gridEl = blockEl.closest(".workbench-grid");
    const gridRect = gridEl == null ? void 0 : gridEl.getBoundingClientRect();
    if (!gridRect || gridRect.width === 0)
      return;
    const cellWidth = gridRect.width / columns;
    const cellHeight = blockEl.offsetHeight / Math.max(startRows, 1);
    const maxCols = Math.max(1, columns - block.position.col);
    const maxRows = Math.max(1, 12 - block.position.row);
    let currentCols = startCols;
    let currentRows = startRows;
    let aborted = false;
    let moved = false;
    const cleanup = () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("blur", onBlur);
      this._releasePointer(blockEl, pointerId);
      if (this._dragAbort === abort)
        this._dragAbort = null;
    };
    const abort = () => {
      if (aborted)
        return;
      aborted = true;
      cleanup();
      block.size.cols = startCols;
      block.size.rows = startRows;
      blockEl.style.gridColumn = `${block.position.col + 1} / span ${Math.min(startCols, columns)}`;
      blockEl.style.gridRow = `${block.position.row + 1} / span ${startRows}`;
    };
    const onPointerMove = (ev) => {
      if (aborted)
        return;
      if (ev.pointerType !== "touch" && ev.buttons === 0) {
        abort();
        return;
      }
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3)
        moved = true;
      const snap = this.plugin.settings.snapToGrid !== false;
      const round = snap ? Math.round : Math.floor;
      const rawCols = round((startCols * cellWidth + dx) / cellWidth);
      let newCols = Math.max(1, Math.min(maxCols, rawCols));
      const rawRows = round((startRows * cellHeight + dy) / cellHeight);
      let newRows = Math.max(1, Math.min(maxRows, rawRows));
      if (newCols > startCols || newRows > startRows) {
        while (newCols > startCols && this.overlaps(block.id, block.position.col, block.position.row, newCols, newRows, page)) {
          newCols--;
        }
        while (newRows > startRows && this.overlaps(block.id, block.position.col, block.position.row, newCols, newRows, page)) {
          newRows--;
        }
      }
      currentCols = newCols;
      currentRows = newRows;
      if (block.size.cols !== currentCols || block.size.rows !== currentRows) {
        block.size.cols = currentCols;
        block.size.rows = currentRows;
      }
      const colSpan = Math.min(currentCols, columns);
      blockEl.style.gridColumn = `${block.position.col + 1} / span ${colSpan}`;
      blockEl.style.gridRow = `${block.position.row + 1} / span ${currentRows}`;
    };
    const onPointerUp = (ev) => {
      if (aborted)
        return;
      aborted = true;
      cleanup();
      if (ev.pointerType === "touch" && moved)
        this._suppressClickUntil = Date.now() + 400;
      if (block.size.cols !== startCols || block.size.rows !== startRows) {
        this.configStore.recordLayoutChange();
        this.syncCurrentGridFingerprint();
      }
      this.configStore.save();
    };
    const onPointerCancel = () => abort();
    const onBlur = () => abort();
    this._setDragSession(abort);
    this._capturePointer(blockEl, pointerId);
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("blur", onBlur);
  }
  _closeActiveMenu() {
    if (this._menuTimeout !== null) {
      window.clearTimeout(this._menuTimeout);
      this._menuTimeout = null;
    }
    if (this._menuClickHandler) {
      document.removeEventListener("click", this._menuClickHandler);
      this._menuClickHandler = null;
    }
    if (this._activeMenu) {
      this._activeMenu.remove();
      this._activeMenu = null;
    }
  }
  _registerMenu(menu) {
    const fontUi = this._currentTheme ? normalizeFontStack(this._currentTheme.fontUi) : "";
    if (fontUi) {
      menu.style.setProperty(WORKBENCH_TOKENS.fontUi, fontUi);
      menu.classList.add("workbench-menu-font-ui");
    }
    this._closeActiveMenu();
    this._activeMenu = menu;
    document.body.appendChild(menu);
    this._menuTimeout = window.setTimeout(() => {
      this._menuTimeout = null;
      const handler = () => {
        if (this._activeMenu === menu) {
          menu.remove();
          this._activeMenu = null;
        }
        document.removeEventListener("click", handler);
        if (this._menuClickHandler === handler)
          this._menuClickHandler = null;
      };
      this._menuClickHandler = handler;
      document.addEventListener("click", handler);
    }, 0);
  }
  /**
   * 页签菜单（右键与触屏的 ⋯ 共用）：排序 → 重命名 / 隐藏 / 导航设置 / 删除。
   * `point` 有值 = 来自右键（用鼠标坐标）；否则锚在 `anchorEl`（页签或它的 ⋯ 按钮）下方。
   *
   * 排序为什么用「上移 / 下移」而不是给页签也上 Pointer Events 拖拽：
   * 页签条本身是 `overflow-x: auto` 的横向滚动容器，触摸拖拽必须与横向平移抢手势，
   * 还要额外做长按判定、插入位指示与自动滚动；显式菜单项是确定性的，而且键盘、
   * 屏幕阅读器都能用。桌面原有的 HTML5 拖拽排序完全保留（下面 buildNavigationItems）。
   */
  showPageContextMenu(anchorEl, item, point) {
    if (!this.configStore)
      return;
    const menu = document.createElement("div");
    menu.className = "workbench-context-menu";
    const ordered = this.configStore.getNavItems();
    const index = ordered.findIndex((n) => n.pageId === item.pageId);
    this.appendOrderMenuItem(
      menu,
      this.lang === "zh" ? "\u4E0A\u79FB" : "Move up",
      index > 0,
      () => {
        this.configStore.reorderNav(item.pageId, index - 1);
        this.render();
      }
    );
    this.appendOrderMenuItem(
      menu,
      this.lang === "zh" ? "\u4E0B\u79FB" : "Move down",
      index !== -1 && index < ordered.length - 1,
      () => {
        this.configStore.reorderNav(item.pageId, index + 1);
        this.render();
      }
    );
    menu.createDiv("workbench-context-menu-separator");
    const rename = menu.createDiv("workbench-context-menu-item");
    rename.textContent = this.t("rename");
    rename.addEventListener("click", async () => {
      this._closeActiveMenu();
      new RenamePageModal(this.app, item.name, (newName) => {
        if (newName.trim()) {
          this.configStore.renamePage(item.pageId, newName.trim());
          this.render();
        }
      }, this.lang).open();
    });
    const hide = menu.createDiv("workbench-context-menu-item");
    hide.textContent = item.visible ? this.t("hide") : this.t("show");
    hide.addEventListener("click", () => {
      this.configStore.togglePageVisibility(item.pageId, !item.visible);
      this.render();
      this._closeActiveMenu();
    });
    const navSettings = menu.createDiv("workbench-context-menu-item");
    navSettings.textContent = this.t("navSettings");
    navSettings.addEventListener("click", () => {
      this._closeActiveMenu();
      void this.openPageNavSettingsModal(item.pageId);
    });
    const del = menu.createDiv("workbench-context-menu-item danger");
    del.textContent = this.t("delete");
    del.addEventListener("click", () => {
      if (confirm(`Delete page "${item.name}"?`)) {
        this.configStore.deletePage(item.pageId);
        this.render();
      }
      this._closeActiveMenu();
    });
    this._registerMenu(menu);
    this.placeFloatingMenu(menu, anchorEl, { align: "left", point });
  }
  /**
   * 导航设置弹窗（按页签）：所属文件 / 背景 / 禁止滚动 / 行高。
   * 弹窗是异步的：提交时按 id 重新取活页面，外部改动把页删掉时直接丢弃这次提交。
   * 一次「确认」= 一次撤销快照 + 一次原子写入（updatePageNavSettings 内部只 save 一次）。
   * 所属文件要先补齐 workbench 文件清单（刚启动/刚同步的文件 metadataCache 可能还没解析完），
   * 因此这里是 async：await 之后必须重新按 id 取页。
   */
  async openPageNavSettingsModal(pageId) {
    if (!this.configStore)
      return;
    try {
      await this.plugin.ensureWorkbenchFileList();
    } catch (e) {
    }
    if (!this.configStore)
      return;
    const page = this.configStore.getPageById(pageId);
    if (!page)
      return;
    const files = Array.from(this.plugin.getWorkbenchFiles().entries()).map(([path, label]) => ({ path, label: label || path }));
    if (!files.some((file) => file.path === this.filePath)) {
      files.unshift({ path: this.filePath, label: this.filePath });
    }
    files.sort((a, b) => a.label.localeCompare(b.label));
    new PageNavSettingsModal(
      this.app,
      this.lang,
      {
        background: page.background,
        scrollEnabled: page.scrollEnabled,
        rowHeight: page.rowHeight,
        filePath: this.filePath
      },
      (patch) => {
        var _a, _b;
        if (patch.targetFilePath && patch.targetFilePath !== this.filePath) {
          (_a = this.configStore) == null ? void 0 : _a.updatePageNavSettings(pageId, patch);
          void this.movePageToFile(pageId, patch.targetFilePath);
          return;
        }
        const live = (_b = this.configStore) == null ? void 0 : _b.getPageById(pageId);
        if (!live)
          return;
        this.configStore.recordLayoutChange();
        this.configStore.updatePageNavSettings(pageId, patch);
        this.syncPageLayoutInPlace(live);
        this.render();
      },
      files,
      // 只剩一页时禁止移出：搬走会把源文件搬成零页
      this.configStore.getNavItems().length > 1
    ).open();
  }
  /**
   * 把一整页（页名 / 背景 / 滚动设置 / 全部卡片）搬到另一个 workbench 文件。
   * 页在 md 里本来就是一段正文，搬移只动两个 store 的内存再各存一次，不涉及格式转换。
   * 顺序：目标 store 就绪 → 两边各记撤销快照 → 源摘页 → 卡片 id 查重 → 目标收页 → 通知。
   */
  async movePageToFile(pageId, targetFilePath) {
    var _a, _b;
    const store = this.configStore;
    if (!store)
      return;
    if (targetFilePath === this.filePath)
      return;
    if (store.getNavItems().length <= 1) {
      new import_obsidian15.Notice(this.lang === "zh" ? "\u5F53\u524D\u6587\u4EF6\u53EA\u5269\u8FD9\u4E00\u9875\uFF0C\u4E0D\u80FD\u79FB\u51FA\u3002" : "This is the only page in the file and cannot be moved out.");
      return;
    }
    const targetLabel = this.plugin.getWorkbenchFiles().get(targetFilePath) || targetFilePath;
    let targetStore;
    try {
      targetStore = await this.plugin.getOrCreateConfigStore(targetFilePath);
    } catch (err) {
      console.error("[Workbench] failed to load target workbench:", err);
      new import_obsidian15.Notice(this.lang === "zh" ? "\u76EE\u6807\u6587\u4EF6\u8F7D\u5165\u5931\u8D25\uFF0C\u8FD9\u4E00\u9875\u6CA1\u6709\u79FB\u52A8\u3002" : "Could not load the target file; the page was not moved.");
      return;
    }
    if (this.configStore !== store)
      return;
    const visible = (_b = (_a = store.getNavItems().find((item) => item.pageId === pageId)) == null ? void 0 : _a.visible) != null ? _b : true;
    if (!store.getPageById(pageId))
      return;
    store.recordLayoutChange();
    targetStore.recordLayoutChange();
    const page = store.takePageOut(pageId);
    if (!page)
      return;
    for (const block of page.blocks) {
      if (!this.plugin.isBlockIdTaken(block.id))
        continue;
      block.id = crypto.randomUUID();
      if (/^(?:card|block)-[0-9a-f]{8}$/i.test(block.title)) {
        block.title = `block-${block.id.substring(0, 8)}`;
      }
    }
    const adopted = targetStore.adoptPage(page, { visible });
    new import_obsidian15.Notice(this.lang === "zh" ? `\u5DF2\u628A\u300C${adopted.name}\u300D\u79FB\u52A8\u5230 ${targetLabel}` : `Moved \u201C${adopted.name}\u201D to ${targetLabel}`);
    this.plugin.refreshOpenWorkbenches();
    this.render();
  }
  /** 菜单里的排序项：不可用时置灰（与撤销/重做一致的 is-disabled 语义）。 */
  appendOrderMenuItem(menu, label, enabled, run) {
    const item = menu.createDiv(`workbench-context-menu-item${enabled ? "" : " is-disabled"}`);
    item.textContent = label;
    if (!enabled)
      return;
    item.addEventListener("click", () => {
      this._closeActiveMenu();
      run();
    });
  }
  showHiddenMenu(anchorEl, point) {
    if (!this.configStore)
      return;
    const hiddenItems = this.configStore.getNavItems().filter((n) => !n.visible);
    if (hiddenItems.length === 0)
      return;
    const menu = document.createElement("div");
    menu.className = "workbench-context-menu";
    menu.style.minWidth = "160px";
    const header = menu.createDiv("workbench-context-menu-item");
    header.textContent = this.t("hiddenPages");
    header.style.cssText = "font-weight:600;cursor:default;color:var(--text-muted);";
    for (const item of hiddenItems) {
      const el = menu.createDiv("workbench-context-menu-item");
      el.textContent = `\u21BB ${item.name}`;
      el.addEventListener("click", () => {
        this.configStore.togglePageVisibility(item.pageId, true);
        this.render();
        this._closeActiveMenu();
      });
    }
    this._registerMenu(menu);
    this.placeFloatingMenu(menu, anchorEl, { align: "left", point });
  }
  /** 「更多」菜单里的撤销 / 重做两项：栈空时置灰，点击不产生副作用。 */
  appendUndoMenuItems(menu) {
    const entries = [
      { key: "undo", enabled: this.canUndoLayout(), run: () => this.undoLayout() },
      { key: "redo", enabled: this.canRedoLayout(), run: () => this.redoLayout() }
    ];
    for (const entry of entries) {
      const item = menu.createDiv(`workbench-context-menu-item${entry.enabled ? "" : " is-disabled"}`);
      item.textContent = this.t(entry.key);
      if (!entry.enabled)
        continue;
      item.addEventListener("click", () => {
        this._closeActiveMenu();
        entry.run();
      });
    }
  }
  /**
   * 打开 Workbench 自己的「更多」菜单（撤销/重做/锁定/已隐藏导航/外观设置/插件设置）。
   * 锚点由调用方给出——导航栏的 ⌄ 或标签页里的「⋯」都走这里，定位与开关行为保持一致。
   * 菜单已打开时再点一次即关闭，不重建。
   */
  showMoreMenu(anchorEl) {
    if (!this.configStore)
      return;
    if (this._activeMenu) {
      this._closeActiveMenu();
      return;
    }
    const menu = document.createElement("div");
    menu.className = "workbench-context-menu";
    menu.style.minWidth = "160px";
    this.appendUndoMenuItems(menu);
    menu.createDiv("workbench-context-menu-separator");
    this.appendSwitchItem(menu, this.t("lock"), !this.editing, () => {
      this.toggleEditing();
      return !this.editing;
    });
    this.appendSwitchItem(menu, this.t("hiddenNav"), this._showHiddenNav, () => {
      this._showHiddenNav = !this._showHiddenNav;
      if (!this._showHiddenNav && this.configStore) {
        const cur = this.configStore.currentPageId;
        const hidden = this.configStore.getNavItems().find((n) => n.pageId === cur && !n.visible);
        const firstVisible = this.configStore.getVisibleNavItems()[0];
        if (hidden && firstVisible)
          this.configStore.switchToPage(firstVisible.pageId);
      }
      this.render();
      return this._showHiddenNav;
    });
    menu.createDiv("workbench-context-menu-separator");
    const appearanceItem = menu.createDiv("workbench-context-menu-item");
    appearanceItem.textContent = this.t("appearance");
    appearanceItem.addEventListener("click", () => {
      this._closeActiveMenu();
      this.openWorkbenchThemeModal();
    });
    const pluginSettingsItem = menu.createDiv("workbench-context-menu-item");
    pluginSettingsItem.textContent = this.t("pluginSettings");
    pluginSettingsItem.addEventListener("click", () => {
      this._closeActiveMenu();
      this.openPluginSettings();
    });
    this._registerMenu(menu);
    this.placeFloatingMenu(menu, anchorEl, { align: "right" });
  }
  /**
   * 浮动菜单的健壮定位（所有 workbench 菜单共用）。
   *
   * 为什么不能继续按像素算：移动端视图头按钮 / 尚未布局的容器给出的
   * getBoundingClientRect() 可能是全 0，`right - 160` 会把菜单丢到视口左上角之外；
   * 窄屏上“贴锚点右下”也很容易越界。这里统一：锚点可用 → 贴锚点；锚点不可用 →
   * 回落到视图根右上角（触屏改为水平居中），最后做左右/上下翻转，保证整块可见。
   *
   * 必须在 `_registerMenu()`（已挂到 body）之后调用：要先有真实尺寸才能翻转。
   */
  placeFloatingMenu(menu, anchorEl, opts = {}) {
    const margin = 8;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const menuRect = menu.getBoundingClientRect();
    const w = menuRect.width || menu.offsetWidth || 160;
    const h = menuRect.height || menu.offsetHeight || 0;
    const anchorRect = anchorEl ? anchorEl.getBoundingClientRect() : null;
    const anchorVisible = !!anchorRect && anchorRect.width > 0 && anchorRect.height > 0 && anchorRect.bottom > 0 && anchorRect.top < vh && anchorRect.right > 0 && anchorRect.left < vw;
    let left;
    let top;
    if (opts.point) {
      left = opts.point.x;
      top = opts.point.y;
    } else if (anchorRect && anchorVisible) {
      left = opts.align === "right" ? anchorRect.right - w : anchorRect.left;
      top = anchorRect.bottom + 4;
    } else {
      const viewRect = this.containerEl.getBoundingClientRect();
      const baseTop = viewRect.height > 0 ? viewRect.top : 0;
      const baseRight = viewRect.width > 0 ? viewRect.right : vw;
      left = baseRight - w - margin;
      top = baseTop + margin;
      if (this.isTouchUi())
        left = (vw - w) / 2;
    }
    if (left + w > vw - margin)
      left = vw - w - margin;
    if (left < margin)
      left = margin;
    if (top + h > vh - margin) {
      const above = (anchorRect && anchorVisible ? anchorRect.top : vh) - h - 4;
      top = above >= margin ? above : Math.max(margin, vh - h - margin);
    }
    if (top < margin)
      top = margin;
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.style.right = "auto";
    menu.style.bottom = "auto";
  }
  /** 触屏判定：与 CSS 的 `@media (hover: none)` 用同一个判据，DOM 与样式不会各说一套。 */
  isTouchUi() {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(hover: none)").matches;
  }
  /**
   * 菜单里的开关行：整行可点，点完即时切换并原地更新开关外观，菜单保持打开。
   * stopPropagation 是必需的——_registerMenu 注册的 document click 会把菜单关掉。
   */
  appendSwitchItem(menu, label, checked, onToggle) {
    const row = menu.createDiv("workbench-context-menu-item workbench-menu-switch");
    row.createSpan("workbench-menu-switch-label").textContent = label;
    const toggle = row.createDiv("checkbox-container");
    const input = toggle.createEl("input", { attr: { type: "checkbox" } });
    input.checked = checked;
    toggle.classList.toggle("is-enabled", checked);
    row.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = onToggle();
      input.checked = next;
      toggle.classList.toggle("is-enabled", next);
    });
  }
  duplicateBlock(block, page) {
    const cloned = block.clone();
    cloned.id = crypto.randomUUID();
    const spanCols = Math.min(cloned.size.cols, page.columns);
    const spanRows = Math.min(cloned.size.rows, 12);
    const maxCol = Math.max(0, page.columns - spanCols);
    const maxRow = Math.max(0, 12 - spanRows);
    let placed = null;
    const firstCol = Math.max(0, Math.min(block.position.col + spanCols, maxCol));
    const firstRow = Math.max(0, Math.min(block.position.row, maxRow));
    if (!this.overlaps(cloned.id, firstCol, firstRow, spanCols, spanRows, page)) {
      placed = { col: firstCol, row: firstRow };
    } else {
      outer:
        for (let row = 0; row <= maxRow; row++) {
          for (let col = 0; col <= maxCol; col++) {
            if (!this.overlaps(cloned.id, col, row, spanCols, spanRows, page)) {
              placed = { col, row };
              break outer;
            }
          }
        }
    }
    if (!placed) {
      new import_obsidian15.Notice(this.lang === "zh" ? "\u9875\u9762\u6CA1\u6709\u7A7A\u4F4D\uFF0C\u65E0\u6CD5\u590D\u5236\u5361\u7247" : "No free space to duplicate the block");
      return;
    }
    cloned.position = placed;
    page.addBlock(cloned);
    this.configStore.recordLayoutChange();
    this.configStore.save();
    this.render();
  }
  /** Track rAF ids so unload() can cancel every frame this renderer scheduled. */
  _scheduleRaf(callback) {
    const id = window.requestAnimationFrame(() => {
      this._pendingRafs.delete(id);
      callback();
    });
    this._pendingRafs.add(id);
  }
  async switchToMarkdown() {
    var _a, _b;
    if (!this.filePath)
      return;
    await ((_a = this.configStore) == null ? void 0 : _a.save());
    this.plugin.suppressAutoSwitchForPath(this.filePath);
    this.plugin.markMarkdownMode(this.filePath, this);
    const isOverlay = this.containerEl.classList.contains("workbench-overlay");
    if (isOverlay) {
      await this.unload();
      this.plugin.unregisterOverlayRenderer(this.filePath, this);
      this.containerEl.empty();
      this.containerEl.remove();
      return;
    }
    const leaves = this.app.workspace.getLeavesOfType("workbench-view");
    for (const leaf of leaves) {
      const state = leaf.getViewState();
      if ((state == null ? void 0 : state.file) === this.filePath || ((_b = state == null ? void 0 : state.state) == null ? void 0 : _b.file) === this.filePath) {
        await leaf.setViewState({
          type: "markdown",
          state: { file: this.filePath },
          active: true
        });
        return;
      }
    }
  }
};
function tn(lang, key) {
  return lookup(navI18n, lang, key);
}

// src/views/WorkbenchView.ts
var VIEW_TYPE_WORKBENCH = "workbench-view";
var WorkbenchView = class extends import_obsidian16.ItemView {
  constructor(leaf, plugin) {
    var _a;
    super(leaf);
    this.renderer = null;
    /** 视图头右侧由 addAction 注入的 Workbench「更多」按钮 */
    this.headerActionEl = null;
    this.filePath = "";
    this.plugin = plugin;
    try {
      const vs = leaf.getViewState();
      if ((_a = vs == null ? void 0 : vs.state) == null ? void 0 : _a.file) {
        this.filePath = vs.state.file;
      }
    } catch (e) {
    }
  }
  getViewType() {
    return VIEW_TYPE_WORKBENCH;
  }
  /** 插件需要把撤销/重做命令派给当前活动的渲染器，专用视图从这里暴露（不开放写权限） */
  getActiveRenderer() {
    return this.renderer;
  }
  getDisplayText() {
    if (!this.filePath)
      return "Workbench";
    const lastSlash = this.filePath.lastIndexOf("/");
    const name = lastSlash >= 0 ? this.filePath.substring(lastSlash + 1) : this.filePath;
    return name.replace(/\.md$/i, "");
  }
  getIcon() {
    return "layout";
  }
  onPaneMenu(menu, source) {
    super.onPaneMenu(menu, source);
    if (source === "more-options" || source === "tab-header") {
      menu.addSeparator();
      menu.addItem((item) => {
        const lang = pickLang(this.plugin.settings.language);
        const label = lookup(navI18n, lang, "openAsMarkdown");
        item.setTitle(label).setIcon("file-text").onClick(async () => {
          var _a, _b;
          await ((_b = (_a = this.renderer) == null ? void 0 : _a.configStore) == null ? void 0 : _b.save());
          this.plugin.suppressAutoSwitchForPath(this.filePath);
          this.plugin.markMarkdownMode(this.filePath, this.leaf);
          await this.leaf.setViewState({
            type: "markdown",
            state: { file: this.filePath },
            active: true
          });
        });
      });
    }
  }
  getState() {
    return { file: this.filePath };
  }
  async setState(state, _result) {
    if (state.file) {
      this.filePath = state.file;
      if (this.renderer) {
        await this.renderer.unload();
      }
      this.renderer = new WorkbenchRenderer(this.app, this.plugin, this.contentEl, this.filePath);
      await this.renderer.initialize();
    }
  }
  async onOpen() {
    this.contentEl.addClass("workbench-view");
    this.ensureHeaderAction();
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      var _a;
      if (oldPath !== this.filePath)
        return;
      this.filePath = file.path;
      const leaf = this.leaf;
      (_a = leaf.updateHeader) == null ? void 0 : _a.call(leaf);
    }));
  }
  /**
   * 视图头右侧的 Workbench「更多」：用 Obsidian 的 addAction 生成，和相邻按钮同样式、同样 tooltip，
   * 点击打开与导航栏 ⌄ 相同的菜单。onOpen 只跑一次，isConnected 守卫保证不会叠加两个按钮。
   */
  ensureHeaderAction() {
    var _a;
    if ((_a = this.headerActionEl) == null ? void 0 : _a.isConnected)
      return;
    const label = lookup(navI18n, pickLang(this.plugin.settings.language), "more");
    const btn = this.addAction("layout-dashboard", label, () => {
      var _a2;
      (_a2 = this.getActiveRenderer()) == null ? void 0 : _a2.showMoreMenu(btn);
    });
    this.headerActionEl = btn;
  }
  async onClose() {
    var _a;
    (_a = this.headerActionEl) == null ? void 0 : _a.remove();
    this.headerActionEl = null;
    if (this.renderer) {
      await this.renderer.unload();
      this.renderer = null;
    }
  }
};

// src/settings/WorkbenchSettingsTab.ts
var import_obsidian17 = require("obsidian");
function getLang(plugin) {
  return pickLang(plugin.settings.language);
}
function t(key, plugin) {
  return lookup(settingsI18n, plugin ? getLang(plugin) : "zh", key);
}
var DEFAULT_COMPONENTS_FOLDER = "workbench-components";
var MAX_UNDO_LIMIT = 100;
var MIN_UNDO_LIMIT = 1;
var DEFAULT_UNDO_STEPS = 50;
function normalizeComponentsFolder(raw) {
  const trimmed = raw.trim().replace(/^\.\//, "").replace(/\/+$/, "");
  if (!trimmed)
    return { value: DEFAULT_COMPONENTS_FOLDER };
  if (/^[\\/]/.test(trimmed) || /^[A-Za-z]:[\\/]/.test(trimmed))
    return { error: "absolute" };
  if (trimmed.split(/[\\/]/).some((seg) => seg === ".."))
    return { error: "traversal" };
  return { value: trimmed };
}
function clampUndoSteps(raw) {
  if (raw === null || raw === void 0)
    return DEFAULT_UNDO_STEPS;
  if (typeof raw === "string" && raw.trim() === "")
    return DEFAULT_UNDO_STEPS;
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n))
    return DEFAULT_UNDO_STEPS;
  return Math.min(MAX_UNDO_LIMIT, Math.max(MIN_UNDO_LIMIT, Math.round(n)));
}
var DeleteStyleConfirmModal = class extends import_obsidian17.Modal {
  constructor(app, message, isEn, resolveAnswer) {
    super(app);
    this.message = message;
    this.isEn = isEn;
    this.resolveAnswer = resolveAnswer;
    this.answered = false;
  }
  onOpen() {
    this.contentEl.createEl("p", { text: this.message });
    const btnDiv = this.contentEl.createDiv({ cls: "modal-button-container" });
    btnDiv.createEl("button", { text: this.isEn ? "Cancel" : "\u53D6\u6D88" }).addEventListener("click", () => this.answer(false));
    btnDiv.createEl("button", { text: this.isEn ? "Delete" : "\u5220\u9664", cls: "mod-warning" }).addEventListener("click", () => this.answer(true));
  }
  answer(ok) {
    if (this.answered)
      return;
    this.answered = true;
    this.resolveAnswer(ok);
    this.close();
  }
  onClose() {
    this.contentEl.empty();
    if (!this.answered)
      this.resolveAnswer(false);
  }
};
var WorkbenchSettingsTab = class extends import_obsidian17.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    /** 组件目录输入框：blur / Enter 之外，设置页关闭时也要从它读一次当前值 */
    this.componentsFolderInputEl = null;
  }
  /**
   * 设置页关闭时补一次落盘：组件目录原先只在 blur / Enter 提交，改完直接按 Esc
   * 或点关闭时 blur 不一定来，输入值就丢了。
   * 当前 obsidian.d.ts 的生命周期名是 hide()；minAppVersion 还是 1.4.10，
   * 旧版运行时调的是 hidden()，两个都接。落盘是幂等的（值没变直接返回），重复触发无副作用。
   */
  hide() {
    super.hide();
    this.commitComponentsFolder();
  }
  /** 旧版 Obsidian 的 PluginSettingTab 生命周期（当前 d.ts 已改名为 hide()） */
  hidden() {
    this.commitComponentsFolder();
  }
  /** 从输入框当前值落盘；输入框不在页面上（例如 display 还没跑）时什么都不做 */
  commitComponentsFolder() {
    const el = this.componentsFolderInputEl;
    if (!el)
      return;
    void this.applyComponentsFolder(el.value);
  }
  async applyComponentsFolder(raw) {
    const prev = this.plugin.settings.componentsFolder;
    const parsed = normalizeComponentsFolder(raw);
    if (parsed.error) {
      const isEn = getLang(this.plugin) === "en";
      new import_obsidian17.Notice(parsed.error === "absolute" ? isEn ? "Use a vault-relative folder, not an absolute path." : "\u7EC4\u4EF6\u76EE\u5F55\u8981\u7528 vault \u76F8\u5BF9\u8DEF\u5F84\uFF0C\u4E0D\u80FD\u662F\u7EDD\u5BF9\u8DEF\u5F84\u3002" : isEn ? 'Components folder cannot contain "..".' : '\u7EC4\u4EF6\u76EE\u5F55\u4E0D\u80FD\u5305\u542B ".."\u3002');
      if (this.componentsFolderInputEl)
        this.componentsFolderInputEl.value = prev;
      return;
    }
    const next = parsed.value;
    if (this.componentsFolderInputEl)
      this.componentsFolderInputEl.value = next;
    if (next === prev)
      return;
    this.plugin.settings.componentsFolder = next;
    await this.plugin.saveSettings();
    this.plugin.refreshOpenWorkbenches();
    this.plugin.refreshComponentBlocks();
  }
  /** 打开中的看板文件路径：覆盖模式走 markdown leaf，专用视图走 workbench-view leaf。 */
  openWorkbenchPaths() {
    var _a;
    const known = this.plugin.getWorkbenchFiles();
    const paths = /* @__PURE__ */ new Set();
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const p = (_a = leaf.view.file) == null ? void 0 : _a.path;
      if (p && known.has(p))
        paths.add(p);
    }
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_WORKBENCH)) {
      const p = leaf.view.filePath;
      if (p && known.has(p))
        paths.add(p);
    }
    return [...paths];
  }
  /**
   * 打开中的看板里，文件显式引用该样式的路径（自带 custom 外观的不算）。
   * 已打开的看板在注入渲染器时 store 就建好了，这里取的是同一份；只有用户手动切到
   * markdown 模式、没挂渲染器的文件会顺手载入一次，只为读它的外观设置。
   */
  async styleReferencingPaths(styleId) {
    const hits = [];
    for (const path of this.openWorkbenchPaths()) {
      const store = await this.plugin.getOrCreateConfigStore(path);
      const setting = store.workbenchThemeSetting;
      if (setting && setting.kind === "style" && setting.style === styleId)
        hits.push(path);
    }
    return hits;
  }
  /** 二次确认：返回 true = 用户点了删除。 */
  confirmDeleteStyle(message) {
    const isEn = getLang(this.plugin) === "en";
    return new Promise((resolve) => {
      new DeleteStyleConfirmModal(this.app, message, isEn, resolve).open();
    });
  }
  /** 样式库上下移动：把两个 id 在 styleOrder 里换位后落盘重绘。 */
  async moveStyle(ordered, index, delta) {
    const target = index + delta;
    if (target < 0 || target >= ordered.length)
      return;
    const ids = ordered.map((s) => s.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    this.plugin.settings.styleOrder = ids;
    await this.plugin.saveSettings();
    this.display();
  }
  display() {
    var _a, _b;
    const { containerEl } = this;
    containerEl.empty();
    this.componentsFolderInputEl = null;
    containerEl.createEl("h2", { text: t("title", this.plugin) });
    const langSetting = new import_obsidian17.Setting(containerEl).setName("Language / \u8BED\u8A00").setDesc("Switch display language");
    langSetting.addDropdown(
      (dd) => dd.addOption("zh", "\u4E2D\u6587").addOption("en", "English").setValue(getLang(this.plugin)).onChange(async (v) => {
        this.plugin.settings.language = v;
        await this.plugin.saveSettings();
        this.plugin.refreshOpenWorkbenches();
        this.display();
      })
    );
    containerEl.createEl("h3", { text: t("nav", this.plugin) });
    new import_obsidian17.Setting(containerEl).setName(t("navPos", this.plugin)).setDesc(t("navPosDesc", this.plugin)).addDropdown(
      (dd) => dd.addOption("top", t("top", this.plugin)).addOption("left", t("left", this.plugin)).addOption("right", t("right", this.plugin)).addOption("bottom", t("bottom", this.plugin)).setValue(this.plugin.settings.navPosition).onChange(async (v) => {
        this.plugin.settings.navPosition = v;
        await this.plugin.saveSettings();
        this.plugin.refreshOpenWorkbenches();
      })
    );
    new import_obsidian17.Setting(containerEl).setName(t("snapGrid", this.plugin)).setDesc(t("snapGridDesc", this.plugin)).addToggle(
      (tg) => tg.setValue(this.plugin.settings.snapToGrid).onChange(async (v) => {
        this.plugin.settings.snapToGrid = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian17.Setting(containerEl).setName(t("rememberPage", this.plugin)).setDesc(t("rememberPageDesc", this.plugin)).addToggle(
      (tg) => tg.setValue(this.plugin.settings.rememberLastPage).onChange(async (v) => {
        this.plugin.settings.rememberLastPage = v;
        await this.plugin.saveSettings();
      })
    );
    const isEn = getLang(this.plugin) === "en";
    new import_obsidian17.Setting(containerEl).setName(isEn ? "Components folder" : "\u7EC4\u4EF6\u5B58\u653E\u76EE\u5F55").setDesc(isEn ? 'Vault-relative folder that holds component .js files. Empty falls back to "workbench-components".' : '\u7EC4\u4EF6 js \u6240\u5728\u7684 vault \u76EE\u5F55\uFF08\u76F8\u5BF9\u8DEF\u5F84\uFF09\uFF1B\u7559\u7A7A\u56DE\u843D "workbench-components"\u3002').addText((text) => {
      text.setPlaceholder(DEFAULT_COMPONENTS_FOLDER).setValue(this.plugin.settings.componentsFolder);
      this.componentsFolderInputEl = text.inputEl;
      text.inputEl.addEventListener("blur", () => {
        void this.applyComponentsFolder(text.inputEl.value);
      });
      text.inputEl.addEventListener("keydown", (e) => {
        if (e.key !== "Enter")
          return;
        e.preventDefault();
        text.inputEl.blur();
      });
    });
    new import_obsidian17.Setting(containerEl).setName(isEn ? "Confirm before first run" : "\u7EC4\u4EF6\u9996\u6B21\u8FD0\u884C\u786E\u8BA4").setDesc(isEn ? "Ask before a component path runs for the first time in this session." : "\u6BCF\u4E2A\u7EC4\u4EF6\u5728\u8FD9\u6B21\u4F1A\u8BDD\u7B2C\u4E00\u6B21\u8FD0\u884C\u524D\u5148\u5F39\u786E\u8BA4\u3002").addToggle(
      (tg) => tg.setValue(this.plugin.settings.componentsConfirmRun).onChange(async (v) => {
        this.plugin.settings.componentsConfirmRun = v;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: t("theme", this.plugin) });
    const activeStyleId = this.plugin.settings.activeThemeStyleId;
    const ordered = listThemeStyles(
      this.plugin.settings.userThemeStyles,
      this.plugin.settings.hiddenStyleIds,
      this.plugin.settings.styleOrder
    );
    const pinnedStyle = (_a = ordered.find((s) => s.id === "default")) != null ? _a : null;
    const movable = ordered.filter((s) => s.id !== "default");
    const activeStyle = (_b = ordered.find((s) => s.id === activeStyleId)) != null ? _b : null;
    const listEl = containerEl.createDiv("workbench-style-list");
    const selectStyle = async (styleId) => {
      this.plugin.settings.activeThemeStyleId = styleId;
      await this.plugin.saveSettings();
      this.plugin.refreshOpenWorkbenches();
      this.display();
    };
    const addStyleRow = (def, label, moveIndex) => {
      const row = listEl.createDiv("workbench-style-row");
      if (moveIndex === null)
        row.addClass("is-pinned");
      if (def.id === activeStyleId)
        row.addClass("is-active");
      const name = row.createSpan({ cls: "workbench-style-name", text: label });
      name.setAttribute("title", label);
      row.addEventListener("click", () => {
        void selectStyle(def.id);
      });
      if (moveIndex === null)
        return;
      const up = row.createSpan({ cls: "workbench-style-move", text: "\u25B2" });
      up.setAttribute("aria-label", t("styleMoveUp", this.plugin));
      up.toggleClass("is-disabled", moveIndex === 0);
      up.addEventListener("click", (e) => {
        e.stopPropagation();
        void this.moveStyle(movable, moveIndex, -1);
      });
      const down = row.createSpan({ cls: "workbench-style-move", text: "\u25BC" });
      down.setAttribute("aria-label", t("styleMoveDown", this.plugin));
      down.toggleClass("is-disabled", moveIndex === movable.length - 1);
      down.addEventListener("click", (e) => {
        e.stopPropagation();
        void this.moveStyle(movable, moveIndex, 1);
      });
    };
    if (pinnedStyle)
      addStyleRow(pinnedStyle, t("styleDefaultLabel", this.plugin), null);
    for (let i = 0; i < movable.length; i++)
      addStyleRow(movable[i], movable[i].name, i);
    const librarySetting = new import_obsidian17.Setting(containerEl).setName(t("styleLabel", this.plugin));
    librarySetting.addButton(
      (btn) => btn.setButtonText(t("styleAdd", this.plugin)).onClick(() => {
        new RenamePageModal(this.app, "", async (name) => {
          const trimmed = name.trim();
          if (!trimmed)
            return;
          const def = { id: crypto.randomUUID(), name: trimmed, ...DEFAULT_WORKBENCH_THEME };
          this.plugin.settings.userThemeStyles.push(def);
          this.plugin.settings.styleOrder = [
            ...ordered.map((s) => s.id),
            def.id
          ];
          this.plugin.settings.activeThemeStyleId = def.id;
          await this.plugin.saveSettings();
          this.plugin.refreshOpenWorkbenches();
          this.display();
        }, getLang(this.plugin), t("styleNameTitle", this.plugin)).open();
      })
    );
    librarySetting.addButton(
      (btn) => btn.setButtonText(t("styleEdit", this.plugin)).setDisabled(!activeStyle || activeStyle.id === "default").onClick(() => {
        const style = activeStyle;
        if (!style || style.id === "default")
          return;
        new RenamePageModal(this.app, style.name, async (name) => {
          const trimmed = name.trim();
          if (!trimmed)
            return;
          const idx = this.plugin.settings.userThemeStyles.findIndex((s) => s.id === style.id);
          if (idx >= 0) {
            this.plugin.settings.userThemeStyles[idx] = { ...this.plugin.settings.userThemeStyles[idx], name: trimmed };
          } else {
            this.plugin.settings.userThemeStyles.push({ ...themeStyleConfig(style), id: style.id, name: trimmed });
          }
          await this.plugin.saveSettings();
          this.plugin.refreshOpenWorkbenches();
          this.display();
        }, getLang(this.plugin), t("styleNameTitle", this.plugin)).open();
      })
    );
    librarySetting.addButton(
      (btn) => btn.setButtonText(t("styleDelete", this.plugin)).setDisabled(!activeStyle || activeStyle.id === "default").onClick(async () => {
        var _a2, _b2;
        const style = activeStyle;
        if (!style || style.id === "default")
          return;
        const users = await this.styleReferencingPaths(style.id);
        let message = t("styleDeleteConfirm", this.plugin);
        if (users.length > 0) {
          message = getLang(this.plugin) === "en" ? `${users.length} open workbench(s) reference this style. They will fall back to the default appearance and the reference cannot be restored.` : `${users.length} \u4E2A\u6253\u5F00\u4E2D\u7684\u770B\u677F\u6B63\u5728\u4F7F\u7528\u8BE5\u6837\u5F0F\uFF0C\u5220\u9664\u540E\u4F1A\u56DE\u843D\u5230\u9ED8\u8BA4\u5916\u89C2\uFF0C\u4E14\u6837\u5F0F\u5F15\u7528\u65E0\u6CD5\u6062\u590D\u3002`;
          new import_obsidian17.Notice(message, 1e4);
        }
        if (!await this.confirmDeleteStyle(message))
          return;
        const isUserStyle = this.plugin.settings.userThemeStyles.some((s) => s.id === style.id);
        if (isUserStyle) {
          this.plugin.settings.userThemeStyles = this.plugin.settings.userThemeStyles.filter(
            (s) => s.id !== style.id
          );
        } else if (!this.plugin.settings.hiddenStyleIds.includes(style.id)) {
          this.plugin.settings.hiddenStyleIds.push(style.id);
        }
        this.plugin.settings.styleOrder = this.plugin.settings.styleOrder.filter((id) => id !== style.id);
        if (this.plugin.settings.activeThemeStyleId === style.id) {
          const rest = listThemeStyles(
            this.plugin.settings.userThemeStyles,
            this.plugin.settings.hiddenStyleIds,
            this.plugin.settings.styleOrder
          );
          this.plugin.settings.activeThemeStyleId = (_b2 = (_a2 = rest[0]) == null ? void 0 : _a2.id) != null ? _b2 : "default";
        }
        await this.plugin.saveSettings();
        this.plugin.refreshOpenWorkbenches();
        this.display();
      })
    );
    containerEl.createEl("h3", { text: t("advanced", this.plugin) });
    const initialUndoSteps = clampUndoSteps(this.plugin.settings.maxUndoSteps);
    new import_obsidian17.Setting(containerEl).setName(t("maxUndo", this.plugin)).setDesc(t("maxUndoDesc", this.plugin)).addSlider(
      (s) => s.setLimits(10, MAX_UNDO_LIMIT, 1).setValue(initialUndoSteps).setDynamicTooltip().onChange(async (v) => {
        const next = clampUndoSteps(v);
        this.plugin.settings.maxUndoSteps = next;
        await this.plugin.saveSettings();
        this.plugin.applyMaxUndoSteps(next);
      })
    );
  }
};

// src/models/ConfigStore.ts
var import_obsidian18 = require("obsidian");

// src/models/Page.ts
var Page = class {
  constructor(id, data) {
    var _a;
    this.id = id;
    this.name = (data == null ? void 0 : data.name) || "New Page";
    this.originalName = (data == null ? void 0 : data.originalName) || this.name;
    this.columns = (data == null ? void 0 : data.columns) || 12;
    this.background = (data == null ? void 0 : data.background) || "";
    this.scrollEnabled = (data == null ? void 0 : data.scrollEnabled) === true;
    this.rowHeight = clampRowHeight((_a = data == null ? void 0 : data.rowHeight) != null ? _a : DEFAULT_ROW_HEIGHT);
    this.lastModified = (data == null ? void 0 : data.lastModified) || Date.now();
    this.blocks = ((data == null ? void 0 : data.blocks) || []).map((c) => Block.fromJSON(c));
  }
  addBlock(block) {
    this.blocks.push(block);
    this.lastModified = Date.now();
  }
  removeBlock(blockId) {
    this.blocks = this.blocks.filter((c) => c.id !== blockId);
    this.lastModified = Date.now();
  }
  updateBlock(blockId, updates) {
    const idx = this.blocks.findIndex((c) => c.id === blockId);
    if (idx !== -1) {
      Object.assign(this.blocks[idx], updates);
      if (updates.notes || updates.cascadeNotes)
        this.blocks[idx].orphaned = false;
      this.lastModified = Date.now();
    }
  }
  getBlockById(id) {
    return this.blocks.find((c) => c.id === id);
  }
  toJSON() {
    return {
      name: this.name,
      columns: this.columns,
      lastModified: this.lastModified,
      blocks: this.blocks.map((c) => c.toJSON()),
      background: this.background || void 0,
      // 与 background 同样的约定：默认值不出现。scrollEnabled 默认 false，只在允许滚动时写；
      // rowHeight 默认 120，只在偏离默认时写（栅格指纹据此判断要不要重建）。
      scrollEnabled: this.scrollEnabled ? true : void 0,
      rowHeight: this.rowHeight !== DEFAULT_ROW_HEIGHT ? this.rowHeight : void 0
    };
  }
  static fromJSON(id, json) {
    const page = new Page(id, json);
    return page;
  }
};
var NavItem = class {
  constructor(data) {
    var _a, _b;
    this.pageId = data.pageId || "";
    this.name = data.name || "";
    this.order = (_a = data.order) != null ? _a : 0;
    this.visible = (_b = data.visible) != null ? _b : true;
  }
  toJSON() {
    return { ...this };
  }
  static fromJSON(json) {
    return new NavItem(json);
  }
};

// src/models/blockMdMapping.ts
function toMdBlockData(block, originalName) {
  var _a, _b, _c, _d;
  const data = {
    // id 总是写盘：它是跨文件转移与复制时保持身份的唯一依据
    id: block.id,
    title: block.title || `block-${block.id.substring(0, 8)}`,
    originalName: originalName || void 0,
    type: block.type,
    cols: block.size.cols,
    rows: block.size.rows,
    notes: block.type === "cascade" ? block.cascadeNotes.map((c) => c.path) : block.notes,
    url: block.url || void 0,
    position: block.position,
    showTitle: block.showTitle || void 0,
    showBackground: block.showBackground === false ? false : void 0,
    displayName: block.displayName || void 0,
    blockPadding: (_a = block.blockPadding) != null ? _a : null,
    // 标题装饰与图标属于卡片本身（`decor:` / `icon:` 行）：漏了这里，
    // 弹窗里改完能预览，重载后却回到 `none`——文件里根本没写。
    headerDecor: block.headerDecor,
    headerIcon: block.headerIcon || void 0,
    // 快捷操作卡：按钮/文件夹整表落盘（`act:` 行）
    actions: block.type === "action" ? normalizeActionList(block.actions) : void 0,
    // 组件卡：组件路径与配置（`comp:` / `comp-config:` 行）。漏了这里，
    // 设置弹窗里选好的组件重启后就是空卡。
    comp: block.type === "component" ? (_b = block.compPath) != null ? _b : void 0 : void 0,
    compConfig: block.type === "component" ? (_c = block.compConfig) != null ? _c : void 0 : void 0
  };
  if (block.type === "cascade") {
    data.noteLabels = block.cascadeNotes.map((c) => c.label);
    data.activeIndex = block.activeCascadeIndex;
    data.cascadeNavWidth = (_d = block.cascadeNavWidth) != null ? _d : null;
  }
  return data;
}

// src/services/MdConfigParser.ts
var THEME_KNOWN_KEYS = /* @__PURE__ */ new Set([
  ...Object.keys(DEFAULT_WORKBENCH_THEME),
  "style",
  "preset",
  "numerals",
  // 已从外观轴移除、改为每张卡片自己拥有；保留在白名单里，老文件的注释不算 malformed，
  // 读取时用它们做一次性迁移，保存时自然被 normalize 丢掉。
  "headerDecor",
  "headerIcon",
  // 旧的皮肤包开关：现已并入普通样式参数，老文件仍按合法主题解析。
  "skin",
  // 已移除的「显示导航底色」开关：旧文件读取时迁移成 navFill: 0，保存时丢弃。
  "navBgShow"
]);
var parserDebugEnabled = () => globalThis.__BW_PARSER_DEBUG__ === true;
var debugLog = (...args) => {
  if (parserDebugEnabled())
    console.log("[Workbench] parse:", ...args);
};
var MdConfigParser = class {
  constructor() {
    /**
     * 原文主 EOL（`\r\n` 优先判定）。parse 每次更新，serialize 读最近一次：
     * ConfigStore 总是「先 parse 再 serialize」，所以这里就是当前文件的值。
     * 没 parse 过的实例默认 LF——纯 LF 文件的输出与以前逐字节相同。
     */
    this.eol = "\n";
  }
  parse(filePath, content) {
    var _a, _b, _c;
    try {
      const eol = this.detectEol(content);
      this.eol = eol;
      debugLog(`content length=${content.length}, eol=${JSON.stringify(eol)}`);
      const text = content.replace(/\r\n?/g, "\n");
      const lines = text.split("\n");
      debugLog(`${lines.length} lines`);
      const { frontmatterLines, bodyStart, unterminated } = this.extractFrontmatter(lines);
      debugLog(`frontmatter lines=${frontmatterLines.length}, bodyStart=${bodyStart}`);
      const aliases = this.parseAliases(frontmatterLines);
      const legacyThemeInfo = this.parseWorkbenchTheme(frontmatterLines);
      const legacyTheme = (_a = legacyThemeInfo == null ? void 0 : legacyThemeInfo.setting) != null ? _a : null;
      const bodyLines = lines.slice(bodyStart);
      debugLog(`body lines=${bodyLines.length}`);
      const bodyLineOffset = bodyStart;
      const bodyTheme = this.scanBodyComments(bodyLines);
      const workbenchTheme = bodyTheme.firstValid !== null ? bodyTheme.firstValid.setting : legacyTheme;
      const themeRaw = bodyTheme.firstValid ? (_b = bodyTheme.firstValid.raw) != null ? _b : null : (_c = legacyThemeInfo == null ? void 0 : legacyThemeInfo.raw) != null ? _c : null;
      const legacyDecorRaw = themeRaw ? themeRaw.headerDecor : void 0;
      const legacyHeaderDecor = typeof legacyDecorRaw === "string" ? normalizeBlockHeaderDecor(legacyDecorRaw) : void 0;
      const legacyHeaderIcon = themeRaw ? normalizeBlockHeaderIcon(themeRaw.headerIcon) : "";
      const { pages: rawPages } = this.extractRawPages(bodyTheme.lines, bodyLineOffset);
      debugLog(`extractRawPages returned ${rawPages.length} pages`);
      const blankBodyCleanupNeeded = rawPages.some(
        (rp) => this.hasRedundantBlankOnlySegment(rp.preBlockContent) || rp.blocks.some((rc) => this.hasRedundantBlankOnlySegment(rc.extraLines)) || this.hasRedundantBlankOnlySegment(rp.postBlockContent)
      );
      const pages = rawPages.map((rp) => ({
        name: rp.name,
        columns: rp.columns,
        visible: rp.visible,
        background: rp.background,
        scrollEnabled: rp.scrollEnabled,
        rowHeight: rp.rowHeight,
        blocks: rp.blocks.map((rc) => {
          var _a2, _b2;
          return {
            title: rc.title,
            type: rc.type,
            cols: rc.cols,
            rows: rc.rows,
            notes: rc.notes,
            url: rc.url,
            position: rc.position,
            noteLabels: rc.noteLabels,
            activeIndex: rc.activeIndex,
            cascadeNavWidth: rc.cascadeNavWidth,
            blockPadding: rc.blockPadding,
            showTitle: rc.showTitle,
            showBackground: rc.showBackground,
            headerDecor: rc.headerDecor,
            headerIcon: rc.headerIcon,
            displayName: rc.displayName,
            actions: rc.actions,
            comp: rc.compPath || void 0,
            compConfig: (_a2 = rc.compConfig) != null ? _a2 : void 0,
            id: (_b2 = rc.id) != null ? _b2 : void 0
          };
        })
      }));
      const result = {
        filePath,
        aliases,
        workbenchTheme,
        pages,
        frontmatterUnterminated: unterminated,
        legacyHeaderDecor,
        legacyHeaderIcon: legacyHeaderDecor === "icon" && legacyHeaderIcon ? legacyHeaderIcon : void 0
      };
      if (bodyTheme.pageName)
        result.lastPageName = bodyTheme.pageName;
      if (blankBodyCleanupNeeded)
        result.blankBodyCleanupNeeded = true;
      return result;
    } catch (err) {
      console.error("[Workbench] Parser error, returning empty workbench:", err);
      return { filePath, aliases: [], workbenchTheme: null, pages: [] };
    }
  }
  /**
   * 判定原文主 EOL：只要出现一次 `\r\n` 就当作 CRLF 文件（Windows / 同步工具产物）。
   * 孤立 `\r`（老式 Mac）没有可信的目标形态，按 LF 处理——它本来也会被 normalize 成 LF。
   */
  detectEol(content) {
    return content.includes("\r\n") ? "\r\n" : "\n";
  }
  /**
   * 两侧标题是否完全一致（多重集：同名标题分别计数）。
   *
   * 位置兜底只在完全一致时才有意义：没有增删标题时，按位置配对补的是「同一张卡改了名」；
   * 一旦有标题被删/加，按位置配对就会把被删页/卡的正文（extraLines、pre/postBlockContent）
   * 挂到另一张卡下面——那是用户从没写过的东西，比丢一行更难解释。
   */
  sameTitleMultiset(a, b) {
    var _a, _b;
    if (a.length !== b.length)
      return false;
    const counts = /* @__PURE__ */ new Map();
    for (const title of a)
      counts.set(title, ((_a = counts.get(title)) != null ? _a : 0) + 1);
    for (const title of b) {
      const left = (_b = counts.get(title)) != null ? _b : 0;
      if (left === 0)
        return false;
      counts.set(title, left - 1);
    }
    return true;
  }
  /**
   * 元数据游程收敛后留下的相邻空行：只把游程之后**开头**的连续空行收成一行。
   *
   * 只在确实有元数据行被收敛掉（旧文件里的行数 > 这次写出的行数，例如重复的
   * `background:`、等价默认值的 `columns: 12`）时调用。没有收敛时一行都不动——
   * 用户正文里的连续空行必须原样保留，这是「保存不改写没碰过的内容」的一部分。
   */
  collapseMetaRunBlanks(lines, converged) {
    if (!converged)
      return lines;
    let first = 0;
    while (first < lines.length && lines[first] === "")
      first++;
    if (first <= 1)
      return lines;
    return ["", ...lines.slice(first)];
  }
  /**
   * 整段都是空行且超过一行：这段只是结构排版残留，没有任何正文内容可保留。
   * 常见于旧版本/批量生成的工作台文件，每个 `## block-...` 的正文都是成串空行。
   */
  hasRedundantBlankOnlySegment(lines) {
    return lines.length > 1 && lines.every((l) => l.trim() === "");
  }
  /**
   * 纯空行正文段收敛成一行。段落里只要有一个非空行，就原样返回：
   * 用户正文里的连续空行必须保留，这是「保存不改写没碰过的内容」的一部分。
   */
  collapseBlankOnlySegment(lines) {
    return this.hasRedundantBlankOnlySegment(lines) ? [""] : lines;
  }
  extractFrontmatter(lines) {
    try {
      if (lines.length > 0 && lines[0].trim() === "---") {
        const endIdx = lines.findIndex((l, i) => i > 0 && l.trim() === "---");
        if (endIdx !== -1) {
          return {
            frontmatterLines: lines.slice(1, endIdx),
            bodyStart: endIdx + 1,
            unterminated: false
          };
        }
        return { frontmatterLines: [], bodyStart: 0, unterminated: true };
      }
    } catch (e) {
    }
    return { frontmatterLines: [], bodyStart: 0, unterminated: false };
  }
  parseAliases(frontmatterLines) {
    try {
      for (const line of frontmatterLines) {
        const m = line.match(/^aliases:\s*(.+)$/i);
        if (m) {
          return m[1].split(",").map((s) => s.trim()).filter(Boolean);
        }
      }
    } catch (e) {
    }
    return [];
  }
  /**
   * 扫描正文里的配置注释：`<!-- workbench-theme: {...} -->` 与 `<!-- workbench-page: NAME -->`。
   * 只认行首（第 0 列）的单行形式，且跳过围栏代码块——缩进 4 格的代码块里的同名行不是配置。
   * 合法注释（含等价默认）从正文摘除，保存时由 serialize 统一写回顶部；
   * malformed 注释无法忠实搬运，原样留在正文里，绝不静默丢弃。
   * `firstValid` 是第一个合法主题注释，用于「首个主题胜出」；malformed 不参与优先级。
   * 后续合法重复注释在「首个胜出」语义下始终不生效，保存时会与首个一起收敛为一行。
   * `pageName` 同理取第一个合法 `workbench-page` 注释（空名称 = malformed，原样保留）。
   */
  scanBodyComments(bodyLines) {
    var _a, _b;
    const kept = [];
    let firstValid = null;
    let pageName;
    let inFence = false;
    let fenceChar = "";
    let fenceLen = 0;
    for (const line of bodyLines) {
      const fence = this.matchFence(line);
      if (inFence) {
        if (fence && fence.char === fenceChar && fence.length >= fenceLen)
          inFence = false;
        kept.push(line);
        continue;
      }
      if (fence) {
        inFence = true;
        fenceChar = fence.char;
        fenceLen = fence.length;
        kept.push(line);
        continue;
      }
      const m = line.match(/^<!--\s*workbench-theme\s*:\s*(.*?)\s*-->\s*$/i);
      if (!m) {
        const pm = line.match(/^<!--\s*workbench-page\s*:\s*(.*?)\s*-->\s*$/i);
        if (!pm) {
          kept.push(line);
          continue;
        }
        const name = ((_a = pm[1]) != null ? _a : "").trim();
        if (!name) {
          kept.push(line);
          continue;
        }
        if (pageName === void 0)
          pageName = name;
        continue;
      }
      const info = this.parseThemeInline(((_b = m[1]) != null ? _b : "").trim());
      if (info.malformed) {
        kept.push(line);
        continue;
      }
      if (firstValid === null)
        firstValid = { setting: info.setting, raw: info.raw };
    }
    return { lines: kept, firstValid, pageName };
  }
  parseThemeInline(raw) {
    if (!raw)
      return { setting: null, malformed: true };
    try {
      const parsed = JSON.parse(raw);
      return this.validateThemeSetting(parsed, raw);
    } catch (e) {
      console.warn("[workbench] \u65E0\u6CD5\u89E3\u6790 workbench-theme \u6CE8\u91CA\uFF0C\u5DF2\u539F\u6837\u4FDD\u7559\uFF1A", raw);
      return { setting: null, malformed: true };
    }
  }
  /**
   * 旧版位置：frontmatter `workbench-theme`。仅用于读取迁移前的文件。
   * 两种形式都支持：单行 JSON（只支持 JSON，YAML flow mapping 不受支持）与
   * YAML block mapping（Obsidian 的 processFrontMatter 重写后的形式）。
   * 合法值会在下次保存时迁移到正文注释并从 frontmatter 删除；
   * 非法/无法忠实往返的值解析为 null，保存时原文逐字节保留，绝不吞掉用户手写内容。
   */
  parseWorkbenchTheme(frontmatterLines) {
    try {
      for (let i = 0; i < frontmatterLines.length; i++) {
        if (!/^workbench-theme\s*:/i.test(frontmatterLines[i]))
          continue;
        const info = this.readThemeValue(frontmatterLines, i);
        i = info.endIndex;
        return { setting: info.setting, raw: info.raw };
      }
    } catch (e) {
    }
    return null;
  }
  /**
   * 读取从 `lines[index]` 开始的 workbench-theme 值（调用方保证该行匹配 `workbench-theme:`）：
   * - 内联余量非空 → 按单行 JSON 解析，`endIndex === index`；
   * - 内联余量为空 → 按 YAML block mapping 解析：消费紧随其后、以空白开头且非空的行，
   *   遇到空行、非缩进行或数组末尾即停止，`endIndex` 为最后一个被消费行的下标。
   *
   * 两种形式最终共用 `validateThemeSetting` 的验收规则（白名单键、style/轴互斥、style 必须为字符串），
   * 因此 block 输入与 JSON 输入的接受/拒绝行为完全一致。malformed 时调用方必须逐字节保留原文。
   */
  readThemeValue(lines, index) {
    var _a, _b, _c;
    const m = (_a = lines[index]) == null ? void 0 : _a.match(/^workbench-theme\s*:\s*(.*)$/i);
    if (!m)
      return { setting: null, malformed: true, endIndex: index };
    const inline = ((_b = m[1]) != null ? _b : "").trim();
    if (inline) {
      try {
        const parsed = JSON.parse(inline);
        return { ...this.validateThemeSetting(parsed, inline), endIndex: index };
      } catch (e) {
        console.warn("[workbench] \u65E0\u6CD5\u89E3\u6790 workbench-theme \u884C\uFF0C\u5DF2\u539F\u6837\u4FDD\u7559\uFF1A", inline);
        return { setting: null, malformed: true, endIndex: index };
      }
    }
    const obj = {};
    let allFlatPairs = true;
    let endIndex = index;
    for (let i = index + 1; i < lines.length; i++) {
      const line = lines[i];
      if (line.trim() === "" || !/^\s/.test(line))
        break;
      endIndex = i;
      const kv = line.match(/^\s+([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
      if (!kv) {
        allFlatPairs = false;
        continue;
      }
      obj[kv[1]] = this.coerceThemeBlockScalar((_c = kv[2]) != null ? _c : "");
    }
    if (endIndex === index || !allFlatPairs) {
      console.warn("[workbench] \u65E0\u6CD5\u89E3\u6790 workbench-theme \u884C\uFF0C\u5DF2\u539F\u6837\u4FDD\u7559\uFF1Ablock \u5F62\u5F0F\u4E0D\u662F\u6241\u5E73\u7684 key: value \u6620\u5C04");
      return { setting: null, malformed: true, endIndex };
    }
    return { ...this.validateThemeSetting(obj, "(block)"), endIndex };
  }
  /**
   * 两种形式共用的验收规则：必须是普通对象、键必须在白名单内、`style` 与轴不能混写、
   * `style` 必须是字符串。通过则走 normalizeWorkbenchThemeSetting（默认等价 → null）。
   * 非法值必须逐字节保留，调用方据此决定「原样写回」还是「替换/删除」。
   */
  validateThemeSetting(parsed, rawForWarn) {
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      console.warn("[workbench] \u65E0\u6CD5\u89E3\u6790 workbench-theme \u884C\uFF0C\u5DF2\u539F\u6837\u4FDD\u7559\uFF1A", rawForWarn);
      return { setting: null, malformed: true };
    }
    const obj = parsed;
    const keys = Object.keys(obj);
    const hasStyle = "style" in obj;
    const hasAxis = keys.some((k) => k !== "style");
    const hasUnknownKey = keys.some((k) => !THEME_KNOWN_KEYS.has(k));
    if (hasUnknownKey || hasStyle && hasAxis || hasStyle && typeof obj.style !== "string") {
      return { setting: null, malformed: true };
    }
    return { setting: normalizeWorkbenchThemeSetting(parsed), malformed: false, raw: obj };
  }
  /**
   * YAML block 标量的保守还原：去空白；成对的单/双引号剥一层；
   * 单引号内按 YAML 规则把 `''` 还原为 `'`；空余量即空串。
   * 不做类型推断（数字/布尔等一律按字符串处理，normalize 层会兜底）。
   */
  coerceThemeBlockScalar(rawValue) {
    const v = rawValue.trim();
    if (v.length >= 2 && v.startsWith("'") && v.endsWith("'")) {
      return v.slice(1, -1).replace(/''/g, "'");
    }
    if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
      return v.slice(1, -1);
    }
    return v;
  }
  /**
   * 序列化用：引用型只写 `{"style":"<id>"}`；自定义型经 normalize 得到固定键序
   * （与 DEFAULT_WORKBENCH_THEME 一致）。归一后为 null（默认/空引用）时不写注释。
   */
  buildThemeComment(setting) {
    return this.buildWorkbenchThemeComment(setting);
  }
  buildWorkbenchThemeComment(setting) {
    const normalized = setting.kind === "style" ? normalizeWorkbenchThemeSetting({ style: setting.style }) : normalizeWorkbenchThemeSetting(setting.config);
    if (!normalized)
      return null;
    const json = normalized.kind === "style" ? JSON.stringify({ style: normalized.style }) : JSON.stringify(normalized.config);
    return `<!-- workbench-theme: ${json} -->`;
  }
  /**
   * 页记忆注释：`<!-- workbench-page: NAME -->`，NAME 是导航页名（不是 id）。
   * 写盘前必须净化——注释里不能出现 `-->`（会提前闭合把后面整段变成正文），
   * 换行会拆成多行、破坏「单行、行首」的识别规则。净化后为空就整行不写。
   */
  buildWorkbenchPageComment(rawName) {
    const name = (rawName != null ? rawName : "").replace(/-->/g, "").replace(/[\r\n]+/g, " ").trim();
    return name ? `<!-- workbench-page: ${name} -->` : null;
  }
  extractRawPages(bodyLines, lineOffset) {
    var _a, _b, _c;
    try {
      const pages = [];
      const preambleLines = [];
      let currentPage = null;
      let currentBlock = null;
      let inNotesBlock = false;
      let blockHasContent = false;
      let inFence = false;
      let fenceChar = "";
      let fenceLen = 0;
      let pendingBlankLines = [];
      const commitPendingBlanks = () => {
        if (pendingBlankLines.length === 0)
          return;
        if (currentBlock) {
          for (const blank of pendingBlankLines)
            currentBlock.extraLines.push(blank);
        }
        pendingBlankLines = [];
      };
      const closeNotesBlock = () => {
        if (!inNotesBlock && pendingBlankLines.length === 0)
          return;
        inNotesBlock = false;
        commitPendingBlanks();
      };
      const flushBlock = () => {
        if (currentBlock && currentPage) {
          closeNotesBlock();
          this.parseBlockMeta(currentBlock);
          currentPage.blocks.push(currentBlock);
          currentBlock = null;
        }
        pendingBlankLines = [];
        inNotesBlock = false;
        blockHasContent = false;
      };
      const closePage = (page, endIdx) => {
        page.endLine = endIdx;
        if (page.blocks.length > 0) {
          const lastBlockEnd = page.blocks[page.blocks.length - 1].endLine - lineOffset + 1;
          page.postBlockContent = bodyLines.slice(lastBlockEnd, endIdx - lineOffset + 1);
        } else {
          page.postBlockContent = [];
        }
        pages.push(page);
      };
      const pushContent = (l, abs) => {
        if (currentBlock) {
          currentBlock.extraLines.push(l);
          currentBlock.endLine = abs;
          if (l.trim() !== "")
            blockHasContent = true;
        } else if (currentPage) {
          currentPage.preBlockContent.push(l);
          currentPage.endLine = abs;
        } else {
          preambleLines.push(l);
        }
      };
      const claimBlockMeta = (l) => {
        var _a2;
        if (!currentBlock)
          return;
        currentBlock.metaLines.push(l);
        const kind = (_a2 = this.matchBlockMeta(l)) == null ? void 0 : _a2.kind;
        if (kind === "notes-block" || kind === "notes-item")
          inNotesBlock = true;
      };
      for (let i = 0; i < bodyLines.length; i++) {
        const line = (_a = bodyLines[i]) != null ? _a : "";
        const absLine = i + lineOffset;
        const fence = this.matchFence(line);
        if (inFence) {
          if (fence && fence.char === fenceChar && fence.length >= fenceLen) {
            inFence = false;
          }
          pushContent(line, absLine);
          continue;
        }
        if (fence) {
          inFence = true;
          fenceChar = fence.char;
          fenceLen = fence.length;
          closeNotesBlock();
          pushContent(line, absLine);
          continue;
        }
        const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
        if (headingMatch) {
          const level = headingMatch[1].length;
          const title = (_c = (_b = headingMatch[2]) == null ? void 0 : _b.trim()) != null ? _c : "";
          if (level === 1) {
            flushBlock();
            if (currentPage)
              closePage(currentPage, absLine - 1);
            currentPage = {
              name: title,
              columns: 12,
              visible: true,
              scrollEnabled: false,
              rowHeight: DEFAULT_ROW_HEIGHT,
              headingLine: line,
              metaLines: [],
              preBlockContent: [],
              postBlockContent: [],
              blocks: [],
              lines: [],
              startLine: absLine,
              endLine: absLine
            };
            continue;
          }
          if (level === 2 && currentPage) {
            flushBlock();
            blockHasContent = false;
            currentBlock = {
              title,
              id: null,
              type: "note",
              cols: 6,
              rows: 4,
              notes: [],
              headingLine: line,
              metaLines: [],
              extraLines: [],
              noteLabels: [],
              activeIndex: 0,
              cascadeNavWidth: null,
              blockPadding: null,
              showTitle: false,
              showBackground: true,
              headerIcon: "",
              displayName: "",
              actions: [],
              compPath: "",
              compConfig: null,
              lines: [],
              startLine: absLine,
              endLine: absLine
            };
            continue;
          }
          closeNotesBlock();
          pushContent(line, absLine);
          continue;
        }
        if (currentBlock) {
          const meta = this.matchBlockMeta(line);
          if (inNotesBlock) {
            if (line.trim() === "") {
              pendingBlankLines.push(line);
            } else if ((meta == null ? void 0 : meta.kind) === "notes-item") {
              pendingBlankLines = [];
              currentBlock.metaLines.push(line);
            } else {
              closeNotesBlock();
              if (meta && !(meta.kind === "name" && blockHasContent)) {
                claimBlockMeta(line);
              } else {
                currentBlock.extraLines.push(line);
                if (line.trim() !== "")
                  blockHasContent = true;
              }
            }
          } else {
            const orphanNoteItem = (meta == null ? void 0 : meta.kind) === "notes-item" && !blockHasContent && /^[ \t]+-\s+/.test(line);
            if (meta && (meta.kind !== "notes-item" || orphanNoteItem) && !(meta.kind === "name" && blockHasContent)) {
              claimBlockMeta(line);
            } else {
              currentBlock.extraLines.push(line);
              if (line.trim() !== "")
                blockHasContent = true;
            }
          }
          currentBlock.endLine = absLine;
        } else if (currentPage) {
          if (currentPage.blocks.length === 0 && this.matchPageMeta(line)) {
            currentPage.metaLines.push(line);
          } else {
            currentPage.preBlockContent.push(line);
          }
          currentPage.endLine = absLine;
        } else {
          preambleLines.push(line);
        }
      }
      flushBlock();
      if (currentPage)
        closePage(currentPage, bodyLines.length - 1 + lineOffset);
      for (const page of pages) {
        this.parsePageMeta(page);
      }
      return { pages, preambleLines };
    } catch (err) {
      console.error("[Workbench] Failed to parse pages:", err);
      return { pages: [], preambleLines: [] };
    }
  }
  // Single source of truth for fenced code block delimiters (used by scan and dedupe pass)
  matchFence(line) {
    const m = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    return m ? { char: m[1][0], length: m[1].length } : null;
  }
  // Single source of truth for page metadata: only fully-matched strict forms are claimed
  matchPageMeta(line) {
    const t2 = line.trim();
    const colsM = t2.match(/^columns\s*:\s*(\d+)\s*$/i);
    if (colsM)
      return { kind: "columns", value: parseInt(colsM[1], 10) };
    const visibleM = t2.match(/^visible\s*:\s*(on|off)\s*$/i);
    if (visibleM)
      return { kind: "visible", value: visibleM[1].toLowerCase() === "on" };
    const bgM = t2.match(/^background\s*:\s*(\S.*)$/i);
    if (bgM)
      return { kind: "background", value: bgM[1].trim() };
    const scrollM = t2.match(/^scroll\s*:\s*(on|off)\s*$/i);
    if (scrollM)
      return { kind: "scroll", value: scrollM[1].toLowerCase() === "on" };
    const rowHeightM = t2.match(/^row-height\s*:\s*(\d+)\s*$/i);
    if (rowHeightM)
      return { kind: "row-height", value: parseInt(rowHeightM[1], 10) };
    return null;
  }
  // Single source of truth for block metadata: the same matcher drives both the "is this a
  // metadata line?" claim decision and the value extraction, so they cannot diverge.
  matchBlockMeta(line) {
    const t2 = line.trim();
    const typeM = t2.match(/^type\s*:\s*([A-Za-z-]+)\s*$/i);
    if (typeM)
      return { kind: "type", value: typeM[1].toLowerCase() };
    const colsM = t2.match(/^cols\s*:\s*(\d+)\s*$/i);
    if (colsM)
      return { kind: "cols", value: colsM[1] };
    const rowsM = t2.match(/^rows\s*:\s*(\d+)\s*$/i);
    if (rowsM)
      return { kind: "rows", value: rowsM[1] };
    const posM = t2.match(/^position\s*:\s*(\d+)\s*,\s*(\d+)\s*$/i);
    if (posM)
      return { kind: "position", value: `${posM[1]},${posM[2]}` };
    const activeIdxM = t2.match(/^active-index\s*:\s*(\d+)\s*$/i);
    if (activeIdxM)
      return { kind: "active-index", value: activeIdxM[1] };
    const navWidthM = t2.match(/^cascade-nav-width\s*:\s*(\d+)\s*$/i);
    if (navWidthM)
      return { kind: "cascade-nav-width", value: navWidthM[1] };
    const titleShowM = t2.match(/^title-show\s*:\s*(on|off)\s*$/i);
    if (titleShowM)
      return { kind: "title-show", value: titleShowM[1] };
    const backgroundM = t2.match(/^background\s*:\s*(on|off)\s*$/i);
    if (backgroundM)
      return { kind: "background", value: backgroundM[1] };
    const decorM = t2.match(/^decor\s*:\s*(none|dot|underline|icon)\s*$/i);
    if (decorM)
      return { kind: "decor", value: decorM[1] };
    const iconM = t2.match(/^icon\s*:\s*(\S+)\s*$/i);
    if (iconM)
      return { kind: "icon", value: iconM[1] };
    const paddingM = t2.match(/^padding\s*:\s*(\d+)\s*$/i);
    if (paddingM)
      return { kind: "padding", value: paddingM[1] };
    const nameM = t2.match(/^name\s*:\s*(.+)$/i);
    if (nameM)
      return { kind: "name", value: nameM[1].trim() };
    if (/^notes\s*:\s*$/i.test(t2))
      return { kind: "notes-block" };
    const notesInline = t2.match(/^notes\s*:\s*(.+)$/i);
    if (notesInline)
      return { kind: "notes-inline", value: notesInline[1].trim() };
    const urlM = t2.match(/^url\s*:\s*(.+)$/i);
    if (urlM)
      return { kind: "url", value: urlM[1].trim() };
    const idM = t2.match(/^id\s*:\s*([A-Za-z0-9_-]{1,64})$/);
    if (idM)
      return { kind: "id", value: idM[1] };
    const actM = t2.match(/^act\s*:\s*(.+)$/i);
    if (actM)
      return { kind: "act", value: actM[1].trim() };
    const compConfigM = t2.match(/^comp-config\s*:\s*(.+)$/i);
    if (compConfigM)
      return { kind: "comp-config", value: compConfigM[1].trim() };
    const compM = t2.match(/^comp\s*:\s*(.+)$/i);
    if (compM)
      return { kind: "comp", value: compM[1].trim() };
    const notesItem = t2.match(/^-\s+(\S.*)$/);
    if (notesItem)
      return { kind: "notes-item", value: notesItem[1].trim() };
    return null;
  }
  parsePageMeta(page) {
    try {
      for (const line of page.metaLines) {
        const meta = this.matchPageMeta(line);
        if (!meta)
          continue;
        if (meta.kind === "columns")
          page.columns = meta.value;
        else if (meta.kind === "visible")
          page.visible = meta.value;
        else if (meta.kind === "background")
          page.background = meta.value;
        else if (meta.kind === "scroll")
          page.scrollEnabled = meta.value;
        else if (meta.kind === "row-height") {
          page.rowHeight = clampRowHeight(meta.value);
        }
      }
      if (!page.scrollEnabled)
        page.rowHeight = DEFAULT_ROW_HEIGHT;
    } catch (e) {
    }
  }
  parseBlockMeta(block) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p;
    try {
      let effectiveType = block.type;
      for (const line of block.metaLines) {
        const meta = this.matchBlockMeta(line);
        if ((meta == null ? void 0 : meta.kind) === "type") {
          effectiveType = normalizeBlockType(meta.value);
          break;
        }
      }
      const activeIndexLines = [];
      const navWidthLines = [];
      const paddingLines = [];
      const parsedActions = [];
      const actLines = [];
      const compLines = [];
      const compConfigLines = [];
      for (const line of block.metaLines) {
        try {
          const meta = this.matchBlockMeta(line);
          if (!meta)
            continue;
          switch (meta.kind) {
            case "type":
              block.type = normalizeBlockType(meta.value);
              break;
            case "id":
              block.id = (_a = meta.value) != null ? _a : null;
              break;
            case "act": {
              const parsed = this.parseActionLine((_b = meta.value) != null ? _b : "");
              if (parsed) {
                parsedActions.push(parsed);
                actLines.push(line);
              } else {
                block.extraLines.push(line);
              }
              break;
            }
            case "comp": {
              block.compPath = normalizeComponentPath((_c = meta.value) != null ? _c : "");
              compLines.push(line);
              break;
            }
            case "comp-config": {
              const parsed = this.parseCompConfigLine((_d = meta.value) != null ? _d : "");
              if (parsed) {
                block.compConfig = parsed;
                compConfigLines.push(line);
              } else {
                block.extraLines.push(line);
              }
              break;
            }
            case "cols":
              block.cols = parseInt((_e = meta.value) != null ? _e : "", 10);
              break;
            case "rows":
              block.rows = parseInt((_f = meta.value) != null ? _f : "", 10);
              break;
            case "position": {
              const [col, row] = ((_g = meta.value) != null ? _g : "").split(",").map((v) => parseInt(v, 10));
              block.position = { col, row };
              break;
            }
            case "active-index":
              block.activeIndex = parseInt((_h = meta.value) != null ? _h : "", 10);
              activeIndexLines.push(line);
              break;
            case "cascade-nav-width":
              block.cascadeNavWidth = parseInt((_i = meta.value) != null ? _i : "", 10);
              navWidthLines.push(line);
              break;
            case "title-show":
              block.showTitle = ((_j = meta.value) != null ? _j : "").toLowerCase() === "on";
              break;
            case "background":
              block.showBackground = ((_k = meta.value) != null ? _k : "").toLowerCase() !== "off";
              break;
            case "padding":
              block.blockPadding = parseInt((_l = meta.value) != null ? _l : "", 10);
              paddingLines.push(line);
              break;
            case "decor":
              block.headerDecor = normalizeBlockHeaderDecor(meta.value);
              break;
            case "icon":
              block.headerIcon = normalizeBlockHeaderIcon(meta.value);
              break;
            case "name":
              block.displayName = ((_m = meta.value) != null ? _m : "").trim();
              break;
            case "notes-inline":
            case "notes-item":
              this.pushBlockNote(block, effectiveType, (_n = meta.value) != null ? _n : "");
              break;
            case "url":
              block.url = (_o = meta.value) != null ? _o : "";
              break;
            case "notes-block":
              break;
          }
        } catch (e) {
        }
      }
      if (block.type === "action") {
        block.actions = normalizeActionList(parsedActions);
      } else {
        for (const line of actLines)
          block.extraLines.push(line);
      }
      if (block.type !== "component") {
        block.compPath = "";
        block.compConfig = null;
        const kept = [...compLines, ...compConfigLines];
        for (const line of block.metaLines) {
          const idx = kept.indexOf(line);
          if (idx === -1)
            continue;
          kept.splice(idx, 1);
          block.extraLines.push(line);
        }
      }
      if (block.type !== "cascade" && activeIndexLines.length > 0) {
        block.activeIndex = 0;
        for (const line of activeIndexLines) {
          block.extraLines.push(line);
        }
      }
      if (block.type !== "cascade" || ((_p = block.cascadeNavWidth) != null ? _p : 0) <= 0) {
        block.cascadeNavWidth = null;
        for (const line of navWidthLines) {
          block.extraLines.push(line);
        }
      }
      if (block.blockPadding === null || !Number.isFinite(block.blockPadding) || block.blockPadding < 0 || block.blockPadding > 48) {
        block.blockPadding = null;
        for (const line of paddingLines) {
          block.extraLines.push(line);
        }
      }
    } catch (e) {
    }
  }
  /**
   * 一行 `act:` 的 JSON → 按钮配置。JSON 坏掉或不是对象时返回 null，
   * 调用方把原始行退回正文——用户手写的那行内容不会凭空消失。
   */
  parseActionLine(raw) {
    if (!raw)
      return null;
    try {
      const parsed = JSON.parse(raw);
      return normalizeActionConfig(parsed);
    } catch (e) {
      console.warn("[workbench] \u65E0\u6CD5\u89E3\u6790 act \u884C\uFF0C\u5DF2\u539F\u6837\u4FDD\u7559\uFF1A", raw);
      return null;
    }
  }
  /**
   * 一行 `comp-config:` 的 JSON → 组件配置。JSON 坏掉、不是普通对象或空对象时返回 null，
   * 调用方把原始行退回正文——用户手写的那行内容不会凭空消失。
   */
  parseCompConfigLine(raw) {
    if (!raw)
      return null;
    try {
      const parsed = JSON.parse(raw);
      return normalizeCompConfig(parsed);
    } catch (e) {
      console.warn("[workbench] \u65E0\u6CD5\u89E3\u6790 comp-config \u884C\uFF0C\u5DF2\u539F\u6837\u4FDD\u7559\uFF1A", raw);
      return null;
    }
  }
  pushBlockNote(block, effectiveType, value) {
    if (!value)
      return;
    if (effectiveType === "cascade") {
      const parts = this.splitCascadeNoteLabel(value);
      block.notes.push(parts.path);
      block.noteLabels.push(parts.label);
    } else {
      block.notes.push(value);
    }
  }
  splitCascadeNoteLabel(raw) {
    const pipeIdx = raw.lastIndexOf(" | ");
    if (pipeIdx !== -1) {
      return {
        path: raw.substring(0, pipeIdx).trim(),
        label: raw.substring(pipeIdx + 3).trim()
      };
    }
    return { path: raw, label: "" };
  }
  serialize(_filePath, originalContent, pages, aliases, workbenchTheme, lastPageName) {
    var _a, _b, _c, _d;
    const text = originalContent.replace(/\r\n?/g, "\n");
    const lines = text.split("\n");
    const { frontmatterLines, bodyStart } = this.extractFrontmatter(lines);
    const bodyLines = lines.slice(bodyStart);
    const bodyLineOffset = bodyStart;
    const bodyComments = this.scanBodyComments(bodyLines);
    const { pages: oldRawPages, preambleLines } = this.extractRawPages(bodyComments.lines, bodyLineOffset);
    const newFrontmatter = this.rebuildFrontmatter(frontmatterLines, aliases);
    const newBodyLines = [];
    const pushSeparator = () => {
      if (newBodyLines.length === 0)
        return;
      if (newBodyLines[newBodyLines.length - 1] === "")
        return;
      newBodyLines.push("");
    };
    const themeComment = workbenchTheme ? this.buildWorkbenchThemeComment(workbenchTheme) : null;
    const pageComment = this.buildWorkbenchPageComment(lastPageName);
    if (themeComment)
      newBodyLines.push(themeComment);
    if (pageComment)
      newBodyLines.push(pageComment);
    if (themeComment || pageComment) {
      while (preambleLines.length > 0 && preambleLines[0] === "")
        preambleLines.shift();
      newBodyLines.push("");
    } else if ((bodyComments.firstValid || bodyComments.pageName !== void 0) && preambleLines[0] !== void 0 && preambleLines[0].trim() === "") {
      preambleLines.shift();
    }
    newBodyLines.push(...preambleLines);
    const consumedPages = new Array(oldRawPages.length).fill(false);
    const matchedOldPages = new Array(pages.length).fill(null);
    for (let pi = 0; pi < pages.length; pi++) {
      const page = pages[pi];
      const matchName = page.originalName || page.name;
      for (let oi = 0; oi < oldRawPages.length; oi++) {
        if (!consumedPages[oi] && oldRawPages[oi].name === matchName) {
          matchedOldPages[pi] = oldRawPages[oi];
          consumedPages[oi] = true;
          break;
        }
      }
    }
    if (oldRawPages.length === pages.length) {
      for (let pi = 0; pi < pages.length; pi++) {
        if (matchedOldPages[pi])
          continue;
        for (let oi = 0; oi < oldRawPages.length; oi++) {
          if (!consumedPages[oi]) {
            matchedOldPages[pi] = oldRawPages[oi];
            consumedPages[oi] = true;
            break;
          }
        }
      }
    }
    for (let pi = 0; pi < pages.length; pi++) {
      const page = pages[pi];
      const oldRawPage = matchedOldPages[pi];
      if (pi > 0)
        pushSeparator();
      newBodyLines.push(`# ${page.name}`);
      const pageMetaStart = newBodyLines.length;
      if (page.columns !== 12) {
        newBodyLines.push(`columns: ${page.columns}`);
      }
      if (page.visible === false) {
        newBodyLines.push("visible: off");
      }
      if (page.background) {
        newBodyLines.push(`background: ${page.background}`);
      }
      if (page.scrollEnabled) {
        newBodyLines.push("scroll: on");
        const rowHeight = typeof page.rowHeight === "number" ? clampRowHeight(page.rowHeight) : DEFAULT_ROW_HEIGHT;
        if (rowHeight !== DEFAULT_ROW_HEIGHT) {
          newBodyLines.push(`row-height: ${rowHeight}`);
        }
      }
      if (oldRawPage) {
        const pageMetaConverged = oldRawPage.metaLines.length > newBodyLines.length - pageMetaStart;
        const pagePreContent = this.collapseBlankOnlySegment(
          this.collapseMetaRunBlanks(oldRawPage.preBlockContent, pageMetaConverged)
        );
        for (const l of pagePreContent) {
          newBodyLines.push(l);
        }
      }
      const consumedBlocks = oldRawPage ? new Array(oldRawPage.blocks.length).fill(false) : [];
      const matchedOldBlocks = new Array(page.blocks.length).fill(null);
      if (oldRawPage) {
        for (let ci = 0; ci < page.blocks.length; ci++) {
          const block = page.blocks[ci];
          const matchTitle = block.originalName || block.title;
          for (let oi = 0; oi < oldRawPage.blocks.length; oi++) {
            if (!consumedBlocks[oi] && oldRawPage.blocks[oi].title === matchTitle) {
              matchedOldBlocks[ci] = oldRawPage.blocks[oi];
              consumedBlocks[oi] = true;
              break;
            }
          }
        }
        for (let ci = 0; ci < page.blocks.length; ci++) {
          if (matchedOldBlocks[ci])
            continue;
          const newId = page.blocks[ci].id;
          if (!newId)
            continue;
          for (let oi = 0; oi < oldRawPage.blocks.length; oi++) {
            if (consumedBlocks[oi] || oldRawPage.blocks[oi].id !== newId)
              continue;
            matchedOldBlocks[ci] = oldRawPage.blocks[oi];
            consumedBlocks[oi] = true;
            break;
          }
        }
        if (this.sameTitleMultiset(
          oldRawPage.blocks.map((b) => b.title),
          page.blocks.map((b) => b.originalName || b.title)
        )) {
          for (let ci = 0; ci < page.blocks.length; ci++) {
            if (matchedOldBlocks[ci])
              continue;
            for (let oi = 0; oi < oldRawPage.blocks.length; oi++) {
              if (!consumedBlocks[oi]) {
                matchedOldBlocks[ci] = oldRawPage.blocks[oi];
                consumedBlocks[oi] = true;
                break;
              }
            }
          }
        }
      }
      for (let ci = 0; ci < page.blocks.length; ci++) {
        const block = page.blocks[ci];
        const oldRawBlock = matchedOldBlocks[ci];
        if (ci > 0 || newBodyLines.length > 0)
          pushSeparator();
        newBodyLines.push(`## ${block.title}`);
        const blockMetaStart = newBodyLines.length;
        if (block.id)
          newBodyLines.push(`id: ${block.id}`);
        newBodyLines.push(`type: ${block.type}`);
        if (block.type === "component") {
          if (block.comp)
            newBodyLines.push(`comp: ${block.comp}`);
          const compConfig = normalizeCompConfig(block.compConfig);
          if (compConfig)
            newBodyLines.push(`comp-config: ${JSON.stringify(compConfig)}`);
        }
        if (block.cols !== 6)
          newBodyLines.push(`cols: ${block.cols}`);
        if (block.rows !== 4)
          newBodyLines.push(`rows: ${block.rows}`);
        if (block.position)
          newBodyLines.push(`position: ${block.position.col}, ${block.position.row}`);
        if (block.showTitle)
          newBodyLines.push("title-show: on");
        else if (oldRawBlock == null ? void 0 : oldRawBlock.metaLines.some((l) => /^title-show\s*:\s*off\s*$/i.test(l.trim())))
          newBodyLines.push("title-show: off");
        if (block.showBackground === false)
          newBodyLines.push("background: off");
        else if (oldRawBlock == null ? void 0 : oldRawBlock.metaLines.some((l) => /^background\s*:\s*on\s*$/i.test(l.trim())))
          newBodyLines.push("background: on");
        if (block.displayName && block.displayName.trim())
          newBodyLines.push(`name: ${block.displayName.trim()}`);
        if (typeof block.blockPadding === "number")
          newBodyLines.push(`padding: ${block.blockPadding}`);
        if (block.headerDecor && block.headerDecor !== "dot")
          newBodyLines.push(`decor: ${block.headerDecor}`);
        if (block.headerIcon)
          newBodyLines.push(`icon: ${block.headerIcon}`);
        if (block.notes.length > 0) {
          if (block.notes.length === 1) {
            const n = block.notes[0];
            const label = ((_a = block.noteLabels) == null ? void 0 : _a[0]) || "";
            if (block.type === "cascade" && label) {
              newBodyLines.push(`notes: ${n} | ${label}`);
            } else {
              newBodyLines.push(`notes: ${n}`);
            }
          } else {
            newBodyLines.push("notes:");
            for (let ni = 0; ni < block.notes.length; ni++) {
              const n = block.notes[ni];
              const label = ((_b = block.noteLabels) == null ? void 0 : _b[ni]) || "";
              if (block.type === "cascade" && label) {
                newBodyLines.push(`  - ${n} | ${label}`);
              } else {
                newBodyLines.push(`  - ${n}`);
              }
            }
          }
        }
        if (block.type === "cascade" && ((_c = block.activeIndex) != null ? _c : 0) !== 0) {
          newBodyLines.push(`active-index: ${block.activeIndex}`);
        }
        if (block.type === "cascade" && typeof block.cascadeNavWidth === "number" && block.cascadeNavWidth > 0) {
          newBodyLines.push(`cascade-nav-width: ${block.cascadeNavWidth}`);
        }
        if (block.url) {
          newBodyLines.push(`url: ${block.url}`);
        }
        if (block.type === "action") {
          for (const action of normalizeActionList((_d = block.actions) != null ? _d : [])) {
            newBodyLines.push(`act: ${JSON.stringify(actionToJSON(action))}`);
          }
        }
        if (oldRawBlock) {
          const blockMetaConverged = oldRawBlock.metaLines.length > newBodyLines.length - blockMetaStart;
          const blockExtra = this.collapseBlankOnlySegment(
            this.collapseMetaRunBlanks(oldRawBlock.extraLines, blockMetaConverged)
          );
          for (const l of blockExtra) {
            newBodyLines.push(l);
          }
        }
      }
      if (oldRawPage) {
        for (const l of this.collapseBlankOnlySegment(oldRawPage.postBlockContent)) {
          newBodyLines.push(l);
        }
      }
    }
    const result = newFrontmatter + newBodyLines.join("\n");
    const body = result || `---
workbench-plugin: on
---
`;
    return this.eol === "\n" ? body : body.replace(/\n/g, "\r\n");
  }
  /**
   * 重写 frontmatter。主题已迁到正文注释，这里不再写出 `workbench-theme`：
   * 合法旧行（含 block continuation）删除以完成迁移，malformed 旧行逐字节保留。
   * 已废弃的 workbench-status 不再建模，其存量行走末尾 else 逐字节保留，避免保存时静默改用户文件。
   */
  rebuildFrontmatter(originalLines, aliases) {
    try {
      const parts = [];
      const preserveLegacyTheme = this.hasMalformedLegacyTheme(originalLines);
      if (originalLines.length === 0) {
        parts.push("---");
        if (aliases.length > 0)
          parts.push(`aliases: ${aliases.join(", ")}`);
        parts.push("workbench-plugin: on");
        parts.push("---");
        parts.push("");
        return parts.join("\n");
      }
      let foundAliases = false;
      let foundPlugin = false;
      for (let i = 0; i < originalLines.length; i++) {
        const line = originalLines[i];
        if (/^aliases:\s*/i.test(line)) {
          parts.push(aliases.length > 0 ? `aliases: ${aliases.join(", ")}` : line);
          foundAliases = true;
        } else if (/^workbench-plugin\s*:/i.test(line)) {
          const markerValue = line.replace(/^workbench-plugin\s*:\s*/i, "").trim();
          parts.push(markerValue ? line : "workbench-plugin: on");
          foundPlugin = true;
        } else if (/^workbench-theme\s*:/i.test(line)) {
          const info = this.readThemeValue(originalLines, i);
          if (preserveLegacyTheme) {
            parts.push(line);
            for (let j = i + 1; j <= info.endIndex; j++)
              parts.push(originalLines[j]);
          }
          i = info.endIndex;
        } else {
          parts.push(line);
        }
      }
      if (!foundAliases && aliases.length > 0)
        parts.push(`aliases: ${aliases.join(", ")}`);
      if (!foundPlugin)
        parts.push("workbench-plugin: on");
      return "---\n" + parts.join("\n") + "\n---\n";
    } catch (e) {
      return "---\nworkbench-plugin: on\n---\n";
    }
  }
  /** 扫描旧版 frontmatter 主题组：是否存在无法解析（malformed）的行。 */
  hasMalformedLegacyTheme(originalLines) {
    for (let i = 0; i < originalLines.length; i++) {
      if (!/^workbench-theme\s*:/i.test(originalLines[i]))
        continue;
      const info = this.readThemeValue(originalLines, i);
      if (info.malformed)
        return true;
      i = info.endIndex;
    }
    return false;
  }
};

// src/models/ConfigStore.ts
var SKIP_REASON_EXTERNAL_MODIFIED = "file was modified outside the Workbench";
var DEBUG_LOG = false;
function debugLog2(...args) {
  if (DEBUG_LOG)
    console.log("[Workbench]", ...args);
}
var SYNTHETIC_TITLE_RE = /^(?:card|block)-([0-9a-f]{8})$/i;
var SYNTHETIC_TITLE_PREFIX = "block";
function syntheticTitleKey(title) {
  const match = SYNTHETIC_TITLE_RE.exec(title || "");
  return match ? match[1].toLowerCase() : null;
}
var ConfigStore = class {
  constructor(app, filePath) {
    this.parser = new MdConfigParser();
    this._currentPageId = null;
    this.navItems = /* @__PURE__ */ new Map();
    this.pages = /* @__PURE__ */ new Map();
    /** 本文件载入时的卡片标题（blockId → 文件里的 `## 标题`）；保存成功后同步为当前标题。 */
    this.originalBlockTitles = /* @__PURE__ */ new Map();
    this.aliases = [];
    /** 该 workbench 的外观（正文注释 `<!-- workbench-theme: … -->`，旧版 frontmatter 兜底）：引用库样式或自带配置；null = 未设置/非法 */
    this.workbenchThemeSetting = null;
    /**
     * 「本看板没有自己的外观时」实际生效的配置（插件默认样式解析结果）。
     * 外观要不要写进文件，必须以它为基准而不是内置默认值：
     * 插件默认样式（例如 Cloud，强调色 #7aa2f7）与内置默认并不相同，
     * 若拿内置默认当基准，「强调色改成跟随 Obsidian」会被折叠成 null，
     * 再继承插件默认样式，表现为「保存后又还原」。由 WorkbenchPlugin 在取用 store 时写入。
     */
    this.fallbackThemeConfig = DEFAULT_WORKBENCH_THEME;
    /**
     * 是否记住最近打开的导航页（插件设置 rememberLastPage）。用回调而不是布尔值：
     * 设置页改了开关立刻生效，不必重建 store。
     */
    this.shouldRememberLastPage = () => false;
    /** 文件里记住的页名（`<!-- workbench-page: NAME -->`）；'' = 没有注释 */
    this._lastPageName = "";
    /**
     * 撤销/重做栈：快照是**整份文件内容**，所以按文件（整个 store）一份，不按页拆——
     * 按页拆会让「在 A 页撤销」把 B 页之后的改动一起回退，语义与用户预期相反。
     */
    this.undoStack = { past: [], future: [] };
    this.listeners = /* @__PURE__ */ new Set();
    this.blockRefreshListeners = /* @__PURE__ */ new Set();
    this.saveTimer = null;
    this.pendingSave = null;
    this.resolvePendingSave = null;
    /** 写入串行链：同一 store 的写盘依次执行，绝不允许两个 vault.modify 并发 */
    this._writeChain = Promise.resolve();
    /** onunload 的 close() 之后为 true：save()/flush() 只返回已 resolve 的 Promise，不排定时器、不写盘、不 Notice */
    this._closed = false;
    this._originalContent = "";
    this._workbenchFile = null;
    this._isSaving = false;
    /** 最近一次写盘结果。调用方（外观保存）据此判断设置是否真的进了文件，而不是静默丢弃。 */
    this.lastSaveResult = null;
    /** lastSaveResult 为 'skipped' / 'failed' 时的具体原因，用于提示用户 */
    this.lastSaveSkipReason = null;
    this.maxUndoSteps = 50;
    this._parseHadPages = false;
    /** 本次解析把旧版 `block-<id8>` 占位标题改写成了 `block-<id8>`：需要落盘一次。 */
    this._syntheticTitleMigrated = false;
    /** 本次解析发现卡片正文/页面前后正文只有成串空行：需要落盘一次，自动收敛成一行。 */
    this._blankBodyCleanupMigrated = false;
    /** 旧版外观轴的标题装饰（已移除的轴）：作为一次性迁移源，落到没有 `decor:` 行的卡片上。
     *  null = 这份文件从来没有过该轴（不做迁移）；卡片缺省装饰是 'dot'。 */
    this._legacyHeaderDecor = null;
    this._legacyHeaderIcon = "";
    this._headerDecorMigrated = false;
    /** 最近一次解析（load/reloadFromOriginal）报告的 frontmatter 未闭合 */
    this._frontmatterUnterminated = false;
    /**
     * 最近一次「确认过的磁盘 mtime」（载入 / 自己写盘后记录）。
     * isDiskInSync 用它与 file.stat.mtime 做廉价短路：相同就不用整文件读，
     * 晚到的自家 modify 事件也就不会被当成外部修改。
     */
    this._diskMtime = null;
    /**
     * 撤销/重做置位：这一次写盘即使「序列化结果 == _originalContent」也必须真写。
     * 因为 undo/redo 把 _originalContent 换成了历史快照，它不再是磁盘内容的镜像，
     * 「内容与已知内容一致就省略写入」那条捷径会误判成无事可做，
     * 结果是内存回退/前进了而文件没跟着变。
     */
    this._forceNextWrite = false;
    /**
     * 强制写那次「磁盘上应该是什么内容」：undo/redo 之后 _originalContent 是历史快照，
     * 拿它跟磁盘比会把每一次撤销都误判成外部修改，所以另行记住写盘前的那个镜像。
     * 连续 undo 只记第一次（那才是真正的磁盘内容），写盘进门时消费一次。
     */
    this._forcedWriteExpectedDisk = null;
    this.app = app;
    this.filePath = filePath;
  }
  get currentPageId() {
    return this._currentPageId;
  }
  set currentPageId(id) {
    this._currentPageId = id;
  }
  get currentPage() {
    return this._currentPageId ? this.pages.get(this._currentPageId) || null : null;
  }
  /** 文件里记住的导航页名（渲染器载入时据此恢复上次停留的页）；'' = 文件里没有该注释 */
  get lastPageName() {
    return this._lastPageName;
  }
  getNavItems() {
    return Array.from(this.navItems.values()).sort((a, b) => a.order - b.order);
  }
  getVisibleNavItems() {
    return this.getNavItems().filter((n) => n.visible);
  }
  getPageById(id) {
    return this.pages.get(id);
  }
  getAllPages() {
    return new Map(this.pages);
  }
  async load() {
    var _a, _b, _c, _d;
    try {
      const file = this.app.vault.getAbstractFileByPath(this.filePath);
      if (!file || !(file instanceof import_obsidian18.TFile)) {
        console.warn(`[Workbench] load: File not found: ${this.filePath}`);
        return;
      }
      this._workbenchFile = file;
      this._originalContent = await this.app.vault.read(file);
      this._diskMtime = file.stat.mtime;
      debugLog2(`load: ${this.filePath}, content length=${this._originalContent.length}`);
      const data = this.parser.parse(this.filePath, this._originalContent);
      debugLog2(`load: parse result: ${data.pages.length} pages, aliases=${data.aliases.length}`);
      for (const p of data.pages) {
        debugLog2(`load:   page "${p.name}", blocks=${p.blocks.length}`);
      }
      this._parseHadPages = data.pages.length > 0;
      this._frontmatterUnterminated = data.frontmatterUnterminated === true;
      this._blankBodyCleanupMigrated = data.blankBodyCleanupNeeded === true;
      this.aliases = data.aliases;
      this._lastPageName = (_a = data.lastPageName) != null ? _a : "";
      this.workbenchThemeSetting = (_b = data.workbenchTheme) != null ? _b : null;
      this._legacyHeaderDecor = (_c = data.legacyHeaderDecor) != null ? _c : null;
      this._legacyHeaderIcon = (_d = data.legacyHeaderIcon) != null ? _d : "";
      this.buildFromMdData(data.pages);
      debugLog2(`load: after buildFromMdData: navItems=${this.navItems.size}, pages=${this.pages.size}, currentPageId=${this._currentPageId}`);
    } catch (err) {
      console.error(`[Workbench] Failed to load workbench: ${this.filePath}`, err);
    }
  }
  buildFromMdData(pages) {
    var _a, _b;
    const oldPages = new Map(this.pages);
    const usedOldIds = /* @__PURE__ */ new Set();
    this.navItems.clear();
    this.pages.clear();
    this.originalBlockTitles = /* @__PURE__ */ new Map();
    let firstId = null;
    for (let i = 0; i < pages.length; i++) {
      const mdPage = pages[i];
      mdPage.originalName = mdPage.name;
      let pageId = null;
      for (const [oldId, oldPage] of oldPages) {
        if (oldPage.name === mdPage.name && !usedOldIds.has(oldId)) {
          pageId = oldId;
          usedOldIds.add(oldId);
          break;
        }
      }
      if (!pageId) {
        pageId = this.slugify(mdPage.name) + "-" + crypto.randomUUID().substring(0, 8);
      }
      if (firstId === null)
        firstId = pageId;
      const previousPage = (_a = oldPages.get(pageId)) != null ? _a : null;
      const reusedBlockIds = /* @__PURE__ */ new Set();
      const reuseBlockId = (title) => {
        if (!previousPage)
          return void 0;
        const key = syntheticTitleKey(title);
        const match = previousPage.blocks.find((c) => {
          if (reusedBlockIds.has(c.id))
            return false;
          return key ? syntheticTitleKey(c.title) === key : c.title === title;
        });
        if (!match)
          return void 0;
        reusedBlockIds.add(match.id);
        return match.id;
      };
      const usedBlockIds = /* @__PURE__ */ new Set();
      const resolveBlockId = (stored, title) => {
        const storedId = typeof stored === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(stored) ? stored : null;
        if (storedId && !usedBlockIds.has(storedId)) {
          usedBlockIds.add(storedId);
          return storedId;
        }
        let id = reuseBlockId(title);
        if (!id || usedBlockIds.has(id))
          id = crypto.randomUUID();
        usedBlockIds.add(id);
        return id;
      };
      const page = new Page(pageId, {
        name: mdPage.name,
        originalName: mdPage.originalName || mdPage.name,
        columns: mdPage.columns,
        background: mdPage.background,
        // 页级滚动设置：缺省 = 禁止滚动 + 行高 120（两者都不写盘）
        scrollEnabled: mdPage.scrollEnabled === true,
        rowHeight: (_b = mdPage.rowHeight) != null ? _b : DEFAULT_ROW_HEIGHT,
        blocks: (() => {
          let cursorCol = 0;
          let cursorRow = 0;
          return mdPage.blocks.map((mc) => {
            var _a2, _b2, _c, _d, _e, _f;
            const pos = mc.position || { row: cursorRow, col: cursorCol };
            const syntheticKey = syntheticTitleKey(mc.title || "");
            const migratedTitle = syntheticKey ? `${SYNTHETIC_TITLE_PREFIX}-${syntheticKey}` : null;
            if (migratedTitle && migratedTitle !== mc.title)
              this._syntheticTitleMigrated = true;
            if (!mc.position) {
              cursorCol += mc.cols;
              if (cursorCol >= (mdPage.columns || 12)) {
                cursorCol = 0;
                cursorRow += mc.rows;
              }
            }
            const explicitDecor = mc.headerDecor;
            const inheritedDecor = !explicitDecor && this._legacyHeaderDecor !== null;
            if (inheritedDecor)
              this._headerDecorMigrated = true;
            const ownDecor = explicitDecor != null ? explicitDecor : "dot";
            const blockData = {
              id: resolveBlockId(mc.id, mc.title),
              title: migratedTitle != null ? migratedTitle : mc.title,
              type: migrateLegacyBlockType(mc.type),
              subtype: null,
              position: pos,
              size: { cols: mc.cols, rows: mc.rows },
              notes: mc.notes,
              url: mc.url || "",
              showTitle: mc.showTitle || false,
              // 背景默认显示：显式 false 才隐藏
              showBackground: mc.showBackground !== false,
              headerDecor: inheritedDecor ? this._legacyHeaderDecor : ownDecor,
              headerIcon: mc.headerIcon || (inheritedDecor ? this._legacyHeaderIcon : ""),
              displayName: mc.displayName || "",
              blockPadding: (_a2 = mc.blockPadding) != null ? _a2 : null,
              // 快捷操作卡：act 行就是按钮；其它类型不带（解析阶段已丢弃）
              actions: mc.type === "action" ? (_b2 = mc.actions) != null ? _b2 : [] : [],
              // 组件卡：comp / comp-config 行；其它类型不带（解析阶段已退回正文）。
              compPath: mc.type === "component" ? (_c = mc.comp) != null ? _c : "" : "",
              compConfig: mc.type === "component" ? (_d = mc.compConfig) != null ? _d : null : null
            };
            if (mc.type === "cascade") {
              blockData.cascadeNotes = mc.notes.map((path, idx) => {
                var _a3;
                return {
                  path,
                  label: ((_a3 = mc.noteLabels) == null ? void 0 : _a3[idx]) || ""
                };
              });
              blockData.activeCascadeIndex = (_e = mc.activeIndex) != null ? _e : 0;
              blockData.cascadeNavWidth = (_f = mc.cascadeNavWidth) != null ? _f : null;
            }
            const block = new Block(blockData);
            this.originalBlockTitles.set(block.id, mc.title || block.title);
            return block;
          });
        })()
      });
      this.pages.set(pageId, page);
      this.navItems.set(pageId, new NavItem({
        pageId,
        name: mdPage.name,
        order: i,
        // 页签可见性来自页级元数据行 `visible: off`（写在 `# 页名` 下面）；缺省即显示
        visible: mdPage.visible !== false
      }));
    }
    if (this._currentPageId && !this.pages.has(this._currentPageId)) {
      this._currentPageId = firstId;
    }
    if (!this._currentPageId && this.navItems.size > 0) {
      this._currentPageId = firstId;
    }
  }
  /**
   * 收敛 setting：引用型走 normalize；自定义配置只在「与本看板实际生效的默认配置等价」时折叠成 null，
   * 这样「显式跟随 Obsidian」这类配置不会被误判成"没有设置"。
   */
  normalizeSetting(setting) {
    if (!setting)
      return null;
    if (setting.kind === "style")
      return normalizeWorkbenchThemeSetting({ style: setting.style });
    const config = normalizeWorkbenchTheme(setting.config);
    return workbenchThemesEqual(config, this.fallbackThemeConfig) ? null : { kind: "custom", config };
  }
  slugify(name) {
    return name.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-").replace(/^-|-$/g, "") || "page";
  }
  /**
   * 本次解析是否发生了需要落盘的一次性迁移（占位标题 `card-`→`block-`、旧外观轴的标题装饰
   * 落到卡片上、纯空行正文自动收敛）；返回后清除标记。
   * 落盘不能放在 load() 里：那时插件还没写 fallbackThemeConfig，外观折叠会以
   * 内置默认值为基准，可能把「显式跟随 Obsidian」写成 null。调用方须在
   * fallbackThemeConfig 就位后再 save()。
   */
  consumePendingMigrations() {
    const migrated = this._syntheticTitleMigrated || this._headerDecorMigrated || this._blankBodyCleanupMigrated;
    this._syntheticTitleMigrated = false;
    this._headerDecorMigrated = false;
    this._blankBodyCleanupMigrated = false;
    return migrated;
  }
  async save() {
    if (this._closed)
      return Promise.resolve();
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    if (!this.pendingSave) {
      this.pendingSave = new Promise((resolve) => {
        this.resolvePendingSave = resolve;
      });
    }
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      void this.performSave();
    }, 500);
    return this.pendingSave;
  }
  /**
   * 立即落盘。是否执行写盘尝试的精确条件：`force === true`，或存在待执行定时器，
   * 或存在共享的待写 Promise；三者皆无时为 no-op（无事可写，不产生空写与 Notice）。
   * force 只跳过这个“有无待写”判断，内容与磁盘一致时的写入省略仍然生效。永不向外 reject。
   */
  async flush(force = false) {
    if (this._closed)
      return;
    if (!force && this.saveTimer === null && this.pendingSave === null)
      return;
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    await this.performSave();
  }
  /** 插件卸载时调用：之后的 save()/flush() 都是 no-op（不排定时器、不写盘、不 Notice） */
  close() {
    this._closed = true;
    this.cancelPendingSave();
  }
  /** 是否有待写内容（防抖定时器或共享的待写 Promise） */
  hasPendingWrite() {
    return this.saveTimer !== null || this.pendingSave !== null;
  }
  /**
   * 取消待执行的防抖写入，并结束共享的待写 Promise（reload/close 前调用，避免旧模型覆盖新内容）。
   * 传 reason 表示「本来要写但丢掉了」：除了结束共享 Promise，
   * 还要把原因记进 lastSaveSkipReason 并弹 Notice——旧实现静默 resolve，
   * 调用方和用户都以为已经保存，实际改动凭空消失。
   */
  cancelPendingSave(reason) {
    const hadPending = this.hasPendingWrite();
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    const resolve = this.resolvePendingSave;
    this.pendingSave = null;
    this.resolvePendingSave = null;
    resolve == null ? void 0 : resolve();
    if (hadPending && reason) {
      this.lastSaveResult = "skipped";
      this.lastSaveSkipReason = reason;
      new import_obsidian18.Notice(`Workbench: ${reason}`, 8e3);
    }
  }
  /** 写盘请求入口：串行排队，后一个请求在链上等待前一个完成，不会并发调用 vault.modify */
  performSave() {
    const run = this._writeChain.then(() => this.runPerformSave());
    const safe = run.catch((err) => {
      console.error("[Workbench] Failed to save:", err);
    });
    this._writeChain = safe;
    return safe;
  }
  /** 取走并结束共享的待写 Promise，任何失败都只经 Notice 呈现 */
  async runPerformSave() {
    const resolve = this.resolvePendingSave;
    this.pendingSave = null;
    this.resolvePendingSave = null;
    try {
      if (this._closed) {
        this.lastSaveResult = "skipped";
        this.lastSaveSkipReason = "store closed";
        return;
      }
      this.lastSaveResult = await this.writeToDisk();
    } catch (err) {
      console.error("[Workbench] Failed to save:", err);
      new import_obsidian18.Notice("Failed to save Workbench changes");
    } finally {
      resolve == null ? void 0 : resolve();
    }
  }
  async writeToDisk() {
    var _a;
    this.lastSaveSkipReason = null;
    const forceWrite = this._forceNextWrite;
    this._forceNextWrite = false;
    const expectedDisk = forceWrite ? (_a = this._forcedWriteExpectedDisk) != null ? _a : this._originalContent : this._originalContent;
    this._forcedWriteExpectedDisk = null;
    const file = this._workbenchFile;
    if (!file) {
      console.warn("[Workbench] No workbench file to save to");
      new import_obsidian18.Notice("Failed to save Workbench changes: workbench file not found");
      this.lastSaveSkipReason = "workbench file not found";
      return "failed";
    }
    const fm = this.inspectFrontmatter(this._originalContent);
    if (this._frontmatterUnterminated || fm.hasBlock && !fm.closed) {
      console.warn("[Workbench] save skipped: unterminated frontmatter");
      new import_obsidian18.Notice('Workbench not saved: the file frontmatter is malformed (missing closing "---").');
      this.lastSaveSkipReason = "frontmatter is not closed";
      return "skipped";
    }
    if (!fm.hasWorkbenchMarker) {
      console.warn("[Workbench] save skipped: workbench marker not enabled");
      new import_obsidian18.Notice(fm.markerDisabled ? "Workbench not saved: `workbench-plugin` is turned off in this file." : "Workbench not saved: no `workbench-plugin: on` in this file's frontmatter.");
      this.lastSaveSkipReason = fm.markerDisabled ? "workbench-plugin is turned off" : "frontmatter has no workbench-plugin: on";
      return "skipped";
    }
    const originalHeadingCount = (this._originalContent.match(/^# /gm) || []).length;
    if (originalHeadingCount > 0 && !this._parseHadPages) {
      let freshPageCount = 0;
      try {
        freshPageCount = this.parser.parse(this.filePath, this._originalContent).pages.length;
      } catch (err) {
        console.warn("[Workbench] save guard: re-parse failed", err);
      }
      if (freshPageCount === 0) {
        console.warn("[Workbench] save guarded: original file has headings but parser returned none");
        new import_obsidian18.Notice("Workbench not saved: the file could not be parsed into pages.");
        this.lastSaveSkipReason = "file has headings but parsed to no pages";
        return "skipped";
      }
      this._parseHadPages = true;
    }
    const mdPages = this.buildMdPages();
    let newContent;
    try {
      newContent = this.parser.serialize(
        this.filePath,
        this._originalContent,
        mdPages,
        this.aliases,
        this.workbenchThemeSetting,
        this._lastPageName
      );
    } catch (err) {
      console.error("[Workbench] serialize failed:", err);
      new import_obsidian18.Notice("Failed to save Workbench changes");
      this.lastSaveSkipReason = "serialize failed";
      return "failed";
    }
    if (!newContent.trim()) {
      console.warn("[Workbench] save skipped: empty new content");
      new import_obsidian18.Notice("Workbench not saved: generated content was empty.");
      this.lastSaveSkipReason = "serialized content is empty";
      return "skipped";
    }
    const themeSetting = this.normalizeSetting(this.workbenchThemeSetting);
    if (themeSetting && !/^<!--\s*workbench-theme\s*:/im.test(newContent)) {
      console.error("[Workbench] serialize dropped the workbench-theme comment, refusing to write");
      new import_obsidian18.Notice("Workbench not saved: the appearance setting was lost while saving.");
      this.lastSaveSkipReason = "appearance missing from serialized content";
      return "failed";
    }
    if (!forceWrite && newContent === this._originalContent) {
      this.syncOriginalNames();
      return "saved";
    }
    let externalConflict = false;
    let wrote = false;
    const decide = (diskContent) => {
      if (diskContent !== expectedDisk) {
        externalConflict = true;
        return diskContent;
      }
      wrote = true;
      return newContent;
    };
    const vault = this.app.vault;
    this._isSaving = true;
    try {
      if (typeof vault.process === "function") {
        await vault.process(file, decide);
      } else {
        const diskContent = await this.app.vault.read(file);
        const next = decide(diskContent);
        if (!externalConflict)
          await this.app.vault.modify(file, next);
      }
    } finally {
      this._isSaving = false;
    }
    if (externalConflict) {
      console.warn("[Workbench] save skipped: external modification detected");
      new import_obsidian18.Notice("Workbench not saved: the file changed outside the Workbench. Reloading.");
      this.lastSaveSkipReason = SKIP_REASON_EXTERNAL_MODIFIED;
      await this.reload({ flushPending: false, discardHistory: true });
      if (themeSetting && JSON.stringify(themeSetting) !== JSON.stringify(this.normalizeSetting(this.workbenchThemeSetting))) {
        this.workbenchThemeSetting = themeSetting;
        this._forceNextWrite = true;
        this.notifyListeners();
        this.save();
      }
      return "skipped";
    }
    if (!wrote)
      return "saved";
    if (this._forceNextWrite && this._forcedWriteExpectedDisk !== null) {
      this._forcedWriteExpectedDisk = newContent;
    }
    this._originalContent = newContent;
    this.syncOriginalNames();
    this._parseHadPages = mdPages.length > 0;
    this._diskMtime = file.stat.mtime;
    debugLog2(`saved to ${this.filePath}`);
    this.notifyListeners();
    return "saved";
  }
  /** serialize 成功后，文件里的标题就是模型里的标题；下一次改名从这组名字重新配对。 */
  syncOriginalNames() {
    const blockTitles = /* @__PURE__ */ new Map();
    for (const page of this.pages.values()) {
      page.originalName = page.name;
      for (const block of page.blocks)
        blockTitles.set(block.id, block.title);
    }
    this.originalBlockTitles = blockTitles;
  }
  /**
   * 解析 frontmatter 块：是否存在/闭合，以及块内是否写了**启用**的 workbench-plugin 标记。
   * 只认块内、行首（允许缩进）的 `workbench-plugin:`，值必须是 on/true/yes：
   * 旧实现用 `includes('workbench-plugin:')` 判断，`workbench-plugin: off`、甚至被 `#`
   * 注释掉的行都能过守卫，用户显式停用会被 save 路径的 rebuildFrontmatter 改回 `on`。
   */
  inspectFrontmatter(content) {
    var _a;
    const lines = content.split(/\r\n?|\n/);
    if (((_a = lines[0]) != null ? _a : "").trim() !== "---") {
      return { hasBlock: false, closed: false, hasWorkbenchMarker: false, markerDisabled: false };
    }
    let end = -1;
    for (let i = 1; i < lines.length; i++) {
      const t2 = lines[i].trim();
      if (t2 === "---" || t2 === "...") {
        end = i;
        break;
      }
    }
    if (end === -1) {
      return { hasBlock: true, closed: false, hasWorkbenchMarker: false, markerDisabled: false };
    }
    let markerDisabled = false;
    for (let i = 1; i < end; i++) {
      const m = lines[i].match(/^\s*workbench-plugin\s*:\s*(.*)$/i);
      if (!m)
        continue;
      const token = m[1].trim().replace(/^["']|["']$/g, "").split(/\s+/)[0].toLowerCase();
      if (token === "on" || token === "true" || token === "yes") {
        return { hasBlock: true, closed: true, hasWorkbenchMarker: true, markerDisabled: false };
      }
      markerDisabled = true;
    }
    return { hasBlock: true, closed: true, hasWorkbenchMarker: false, markerDisabled };
  }
  buildMdPages() {
    const items = this.getNavItems();
    const mdPages = [];
    for (const item of items) {
      const page = this.pages.get(item.pageId);
      if (!page)
        continue;
      mdPages.push({
        name: page.name,
        originalName: page.originalName,
        columns: page.columns,
        visible: item.visible,
        background: page.background || void 0,
        // 只有允许滚动时才带上滚动参数；禁止滚动是默认状态，序列化时不写行
        scrollEnabled: page.scrollEnabled ? true : void 0,
        rowHeight: page.scrollEnabled ? page.rowHeight : void 0,
        // 模型 → 文件行只有这一个映射函数（见 blockMdMapping.ts）：
        // 卡片上新增可落盘字段时必须改那里，否则保存会静默丢掉它。
        blocks: page.blocks.map((block) => toMdBlockData(block, this.originalBlockTitles.get(block.id)))
      });
    }
    return mdPages;
  }
  /** 本文件里是否已存在这张卡（跨文件转移 / 合并时用来查重 id）。 */
  hasBlockId(id) {
    if (!id)
      return false;
    for (const page of this.pages.values()) {
      if (page.getBlockById(id))
        return true;
    }
    return false;
  }
  /**
   * 按 id 更新活卡（只改内存；调用方负责 save）。
   * 日历卡片参数走这里：渲染器切视图时只改这一张卡，不重建整页。
   * 找不到卡片返回 false（外部 reload 换掉了对象时调用方应放弃本次写入）。
   */
  updateBlock(blockId, updates) {
    for (const page of this.pages.values()) {
      if (!page.getBlockById(blockId))
        continue;
      page.updateBlock(blockId, updates);
      return true;
    }
    return false;
  }
  createPage(name) {
    const id = crypto.randomUUID();
    const page = new Page(id, {
      name,
      columns: 12,
      // 新页与旧行为一致：禁止滚动（12 行均分视口），行高取默认 120
      scrollEnabled: false,
      rowHeight: DEFAULT_ROW_HEIGHT
    });
    this.pages.set(id, page);
    const maxOrder = this.navItems.size > 0 ? Math.max(...Array.from(this.navItems.values()).map((n) => n.order)) : -1;
    const navItem = new NavItem({ pageId: id, name, order: maxOrder + 1, visible: true });
    this.navItems.set(id, navItem);
    this.save();
    return id;
  }
  /**
   * 把一页从本文件**摘下来**交给别的 store（跨文件移动页用）：
   * 与 deletePage 的区别是它不销毁 Page 对象，调用方拿到后交给目标文件的 adoptPage。
   * 只改内存 + save()；撤销快照由调用方先 recordLayoutChange() 记录（同一页要被两个
   * store 各自记一次，本方法不碰撤销栈）。
   */
  takePageOut(pageId) {
    var _a;
    const page = this.pages.get(pageId);
    if (!page)
      return null;
    const name = page.name;
    this.pages.delete(pageId);
    this.navItems.delete(pageId);
    if (this._currentPageId === pageId) {
      const remaining = this.getNavItems();
      this._currentPageId = remaining.length > 0 ? remaining[0].pageId : null;
    }
    if (this._lastPageName === name) {
      this._lastPageName = this._currentPageId ? ((_a = this.pages.get(this._currentPageId)) == null ? void 0 : _a.name) || "" : "";
    }
    this.save();
    return page;
  }
  /**
   * 收下一整个外来的页（takePageOut 的另一半）。
   * 页 id 只在内存里有效（文件里没有 id 行，buildFromMdData 每次载入都会重建），
   * 所以这里直接换新 id，不会和目标文件里的页撞。重名页自动加 ` (2)` 后缀——
   * 页名是落盘的唯一身份，重名会让下一次载入分不清哪个是哪个。
   */
  adoptPage(page, opts) {
    var _a;
    const id = crypto.randomUUID();
    const taken = new Set(this.getNavItems().map((n) => n.name));
    const base = (page.name || "").trim() || "New Page";
    let name = base;
    let suffix = 2;
    while (taken.has(name)) {
      name = `${base} (${suffix})`;
      suffix++;
    }
    page.id = id;
    page.name = name;
    page.lastModified = Date.now();
    this.pages.set(id, page);
    const maxOrder = this.navItems.size > 0 ? Math.max(...Array.from(this.navItems.values()).map((n) => n.order)) : -1;
    this.navItems.set(id, new NavItem({
      pageId: id,
      name,
      order: maxOrder + 1,
      visible: (_a = opts == null ? void 0 : opts.visible) != null ? _a : true
    }));
    if (!this._currentPageId)
      this._currentPageId = id;
    this.save();
    return { id, name };
  }
  deletePage(pageId) {
    var _a, _b;
    const deletedName = ((_a = this.pages.get(pageId)) == null ? void 0 : _a.name) || "";
    const deletedPage = this.pages.delete(pageId);
    const deletedNav = this.navItems.delete(pageId);
    if (!deletedPage && !deletedNav)
      return;
    if (this._currentPageId === pageId) {
      const remaining = this.getNavItems();
      this._currentPageId = remaining.length > 0 ? remaining[0].pageId : null;
    }
    if (deletedName && this._lastPageName === deletedName) {
      this._lastPageName = this._currentPageId ? ((_b = this.pages.get(this._currentPageId)) == null ? void 0 : _b.name) || "" : "";
    }
    this.save();
  }
  renamePage(pageId, newName) {
    const page = this.pages.get(pageId);
    if (page) {
      const oldName = page.name;
      page.name = newName;
      const navItem = this.navItems.get(pageId);
      if (navItem)
        navItem.name = newName;
      if (this._lastPageName === oldName)
        this._lastPageName = newName;
      this.save();
    }
  }
  togglePageVisibility(pageId, visible) {
    var _a, _b;
    const navItem = this.navItems.get(pageId);
    if (navItem) {
      navItem.visible = visible;
      if (!visible && this._currentPageId === pageId) {
        this._currentPageId = (_b = (_a = this.getNavItems().find((item) => item.visible)) == null ? void 0 : _a.pageId) != null ? _b : null;
      }
      this.save();
    }
  }
  switchToPage(pageId) {
    this._currentPageId = pageId;
    if (!this.shouldRememberLastPage())
      return;
    const page = this.pages.get(pageId);
    if (!page)
      return;
    if (page.name === this._lastPageName)
      return;
    this._lastPageName = page.name;
    void this.save();
  }
  /**
   * 回到上一次记录的整份文件状态。
   * 成功与否都只动内存 + 通知监听者：写盘走常规防抖，快照与磁盘一致时会省略写入，
   * 所以这里必须自己 notifyListeners()，否则界面不会跟着回退。
   */
  undo() {
    if (this.undoStack.past.length === 0)
      return false;
    if (this._forcedWriteExpectedDisk === null)
      this._forcedWriteExpectedDisk = this._originalContent;
    this.undoStack.future.push(this._originalContent);
    this._originalContent = this.undoStack.past.pop();
    this._forceNextWrite = true;
    this.reloadFromOriginal();
    this.notifyListeners();
    this.save();
    return true;
  }
  redo() {
    if (this.undoStack.future.length === 0)
      return false;
    if (this._forcedWriteExpectedDisk === null)
      this._forcedWriteExpectedDisk = this._originalContent;
    this.undoStack.past.push(this._originalContent);
    this._originalContent = this.undoStack.future.pop();
    this._forceNextWrite = true;
    this.reloadFromOriginal();
    this.notifyListeners();
    this.save();
    return true;
  }
  canUndo() {
    return this.undoStack.past.length > 0;
  }
  canRedo() {
    return this.undoStack.future.length > 0;
  }
  reloadFromOriginal() {
    var _a;
    try {
      const data = this.parser.parse(this.filePath, this._originalContent);
      this.aliases = data.aliases;
      this.workbenchThemeSetting = (_a = data.workbenchTheme) != null ? _a : null;
      this._parseHadPages = data.pages.length > 0;
      this._frontmatterUnterminated = data.frontmatterUnterminated === true;
      this.buildFromMdData(data.pages);
    } catch (err) {
      console.error("[Workbench] Failed to reload from original content:", err);
    }
  }
  /** 记录一次「可撤销的布局/内容改动」之前的整份文件快照 */
  recordLayoutChange() {
    const stack = this.undoStack;
    if (stack.past.length === 0 || stack.past[stack.past.length - 1] !== this._originalContent) {
      stack.past.push(this._originalContent);
      const limit = Math.max(1, this.maxUndoSteps);
      while (stack.past.length > limit) {
        stack.past.shift();
      }
    }
    stack.future = [];
  }
  subscribe(callback) {
    this.listeners.add(callback);
  }
  unsubscribe(callback) {
    this.listeners.delete(callback);
  }
  notifyListeners() {
    for (const cb of this.listeners) {
      try {
        const result = cb();
        if (result instanceof Promise) {
          result.catch((err) => console.error("[Workbench] Listener failed:", err));
        }
      } catch (err) {
        console.error("[Workbench] Listener failed:", err);
      }
    }
  }
  refresh() {
    this.notifyListeners();
  }
  subscribeToBlockRefresh(callback) {
    this.blockRefreshListeners.add(callback);
  }
  unsubscribeFromBlockRefresh(callback) {
    this.blockRefreshListeners.delete(callback);
  }
  refreshBlocks(blockIds) {
    if (blockIds.size === 0)
      return;
    for (const cb of this.blockRefreshListeners)
      cb(blockIds);
  }
  reorderNav(pageId, newOrder) {
    const item = this.navItems.get(pageId);
    if (!item)
      return;
    const allItems = this.getNavItems();
    const oldOrder = item.order;
    if (newOrder < 0 || newOrder >= allItems.length)
      return;
    allItems.sort((a, b) => a.order - b.order);
    if (newOrder > oldOrder) {
      for (const n of allItems) {
        if (n.pageId === pageId)
          continue;
        if (n.order > oldOrder && n.order <= newOrder) {
          n.order--;
        }
      }
    } else if (newOrder < oldOrder) {
      for (const n of allItems) {
        if (n.pageId === pageId)
          continue;
        if (n.order >= newOrder && n.order < oldOrder) {
          n.order++;
        }
      }
    }
    item.order = newOrder;
    const sorted = this.getNavItems();
    for (let i = 0; i < sorted.length; i++) {
      sorted[i].order = i;
    }
    this.save();
  }
  getWorkbenchThemeSetting() {
    const setting = this.workbenchThemeSetting;
    if (!setting)
      return null;
    return setting.kind === "style" ? { kind: "style", style: setting.style } : { kind: "custom", config: { ...setting.config } };
  }
  /**
   * 页级导航设置（背景 / 滚动 / 行高）一次原子提交：全部比较后再落盘一次。
   * 三者同在一个弹窗里，分开调用会让一次「确认」产生多次保存与多份撤销快照。
   * 调用方负责 recordLayoutChange() → 本方法 → render()（本方法只 save，不记快照）。
   */
  updatePageNavSettings(pageId, patch) {
    const page = this.pages.get(pageId);
    if (!page)
      return;
    let changed = false;
    if (patch.background !== void 0) {
      const next = patch.background.trim();
      if (next !== page.background) {
        page.background = next;
        changed = true;
      }
    }
    if (patch.scrollEnabled !== void 0 && patch.scrollEnabled !== page.scrollEnabled) {
      page.scrollEnabled = patch.scrollEnabled;
      changed = true;
    }
    if (patch.rowHeight !== void 0) {
      const next = clampRowHeight(patch.rowHeight);
      if (next !== page.rowHeight) {
        page.rowHeight = next;
        changed = true;
      }
    }
    if (!changed)
      return;
    page.lastModified = Date.now();
    this.save();
  }
  /** 只更新内存状态；调用方负责 recordLayoutChange() → save() → render() 链 */
  setWorkbenchThemeSetting(setting) {
    this.workbenchThemeSetting = this.normalizeSetting(setting);
  }
  /** 磁盘上是否已经写着这次的外观（null = 本就不该有注释）。 */
  async hasThemeOnDisk(setting) {
    var _a;
    const file = (_a = this._workbenchFile) != null ? _a : this.app.vault.getAbstractFileByPath(this.filePath);
    if (!file || !(file instanceof import_obsidian18.TFile))
      return false;
    let content;
    try {
      content = await this.app.vault.read(file);
    } catch (e) {
      return false;
    }
    const expected = setting ? this.parser.buildThemeComment(setting) : null;
    if (!expected)
      return !/^<!--\s*workbench-theme\s*:/im.test(content);
    return content.includes(expected);
  }
  /**
   * 兜底写盘：只改正文顶部的 `<!-- workbench-theme: … -->` 注释（插入/替换/删除），
   * 其余内容一律按磁盘现值保留。
   *
   * 为什么需要：外观是用户点「保存」的显式意图，但它挂在整份文件的保存管道后面，
   * 任何一条守卫（外部修改、撤销基线、解析异常…）都可能让这次写盘被跳过，
   * 表现就是「点了保存又还原」。这里用 vault.process 在当前磁盘内容上做最小改动，
   * 既不覆盖别处的改动，也保证外观一定落地。
   */
  async persistThemeDirectly(setting) {
    var _a;
    const file = (_a = this._workbenchFile) != null ? _a : this.app.vault.getAbstractFileByPath(this.filePath);
    if (!file || !(file instanceof import_obsidian18.TFile))
      return false;
    const normalized = this.normalizeSetting(setting);
    const comment = normalized ? this.parser.buildThemeComment(normalized) : null;
    const detectEol = (raw) => {
      var _a2, _b;
      return (_b = (_a2 = raw.match(/\r\n|\r|\n/)) == null ? void 0 : _a2[0]) != null ? _b : "\n";
    };
    const matchFence = (line) => {
      const m = line.match(/^\s{0,3}(`{3,}|~{3,})/);
      return m ? { char: m[1][0], length: m[1].length } : null;
    };
    const isPluginThemeLine = (payload) => {
      const text = payload.trim();
      if (!text)
        return false;
      try {
        const parsed = JSON.parse(text);
        return !!parsed && typeof parsed === "object" && !Array.isArray(parsed);
      } catch (e) {
        return false;
      }
    };
    const apply = (raw) => {
      var _a2, _b;
      const eol = detectEol(raw);
      const lines = raw.split(/\r\n|\r|\n/);
      let bodyStart = 0;
      if (((_a2 = lines[0]) != null ? _a2 : "").trim() === "---") {
        let close = -1;
        for (let i = 1; i < lines.length; i++) {
          const t2 = lines[i].trim();
          if (t2 === "---" || t2 === "...") {
            close = i;
            break;
          }
        }
        if (close === -1)
          return null;
        bodyStart = close + 1;
      }
      const targets = [];
      let inFence = false;
      let fenceChar = "";
      let fenceLen = 0;
      let leading = true;
      for (let i = bodyStart; i < lines.length; i++) {
        const line = lines[i];
        const fence = matchFence(line);
        if (inFence) {
          if (fence && fence.char === fenceChar && fence.length >= fenceLen)
            inFence = false;
          leading = false;
          continue;
        }
        if (fence) {
          inFence = true;
          fenceChar = fence.char;
          fenceLen = fence.length;
          leading = false;
          continue;
        }
        const themeMatch = line.match(/^<!--\s*workbench-theme\s*:\s*(.*?)\s*-->\s*$/i);
        if (themeMatch) {
          if (isPluginThemeLine((_b = themeMatch[1]) != null ? _b : ""))
            targets.push({ index: i, leading });
          continue;
        }
        if (/^<!--\s*workbench-page\s*:\s*(.+?)\s*-->\s*$/i.test(line))
          continue;
        if (line.trim() === "")
          continue;
        leading = false;
      }
      for (let t2 = targets.length - 1; t2 >= 0; t2--) {
        const { index, leading: inLead } = targets[t2];
        lines.splice(index, 1);
        if (inLead && index < lines.length && lines[index].trim() === "")
          lines.splice(index, 1);
      }
      if (!comment)
        return lines.join(eol);
      let insertAt = bodyStart;
      while (insertAt < lines.length && lines[insertAt].trim() === "")
        insertAt++;
      return [...lines.slice(0, insertAt), comment, "", ...lines.slice(insertAt)].join(eol);
    };
    let next = null;
    let aborted = false;
    try {
      const vault = this.app.vault;
      if (typeof vault.process === "function") {
        await vault.process(file, (data) => {
          const out = apply(data);
          if (out === null) {
            aborted = true;
            return data;
          }
          next = out;
          return out;
        });
      } else {
        const out = apply(await this.app.vault.read(file));
        if (out === null) {
          aborted = true;
        } else {
          next = out;
          await this.app.vault.modify(file, out);
        }
      }
    } catch (err) {
      console.error("[Workbench] failed to persist appearance directly:", err);
      return false;
    }
    if (aborted || next === null) {
      this.lastSaveResult = "skipped";
      this.lastSaveSkipReason = "frontmatter is not closed";
      return false;
    }
    this._originalContent = next;
    this._diskMtime = file.stat.mtime;
    this.workbenchThemeSetting = normalized;
    this.notifyListeners();
    return true;
  }
  /**
   * 磁盘内容是否已经等于模型（`_originalContent` 就是磁盘内容的镜像）。
   * 插件用它区分「自己写盘引起的 modify 事件」和真正的外部修改：前者绝不能 reload，
   * 否则会把刚落盘、以及还在防抖里的改动（外观设置就是这么丢的）一起冲掉。
   */
  async isDiskInSync() {
    var _a;
    const file = (_a = this._workbenchFile) != null ? _a : this.app.vault.getAbstractFileByPath(this.filePath);
    if (!file || !(file instanceof import_obsidian18.TFile))
      return false;
    if (this._diskMtime !== null && file.stat.mtime === this._diskMtime)
      return true;
    try {
      const content = await this.app.vault.read(file);
      const inSync = content === this._originalContent;
      if (inSync)
        this._diskMtime = file.stat.mtime;
      return inSync;
    } catch (err) {
      console.warn("[Workbench] could not re-read file to classify a modify event", err);
      return false;
    }
  }
  /**
   * Force reload from the file on disk。
   * 先落盘再读：旧实现进门先 cancelPendingSave（静默 resolve 待写 Promise），
   * 改动既不写盘也不提示，用户以为切回 Markdown 前已经保存。
   * `flushPending === false` 只给写盘路径自己用：它正处在写链上，带 flush 的 reload 会等自己写完。
   */
  async reload(options = {}) {
    const discardHistory = options.discardHistory === true;
    if (!this._closed && options.flushPending !== false && this.hasPendingWrite()) {
      await this.flush();
      if (this.lastSaveSkipReason === SKIP_REASON_EXTERNAL_MODIFIED) {
        this.undoStack.past = [];
        this.undoStack.future = [];
        this.notifyListeners();
        return;
      }
      if (this.lastSaveResult !== "saved") {
        const reason = this.lastSaveSkipReason ? `: ${this.lastSaveSkipReason}` : "";
        new import_obsidian18.Notice(`Workbench: unsaved changes were not written${reason}`, 8e3);
        this.lastSaveResult = "skipped";
        this.lastSaveSkipReason = "unsaved changes were discarded on reload";
      }
    }
    this.cancelPendingSave();
    await this.load();
    if (discardHistory)
      this.undoStack.past = [];
    this.undoStack.future = [];
    this.notifyListeners();
    if (this.consumePendingMigrations())
      void this.save();
  }
};

// src/services/FileWatcher.ts
var import_obsidian19 = require("obsidian");
var MODIFY_DEBOUNCE_MS = 200;
function stripLeadingSlash(path) {
  return path.startsWith("/") ? path.substring(1) : path;
}
var FileWatcher = class {
  constructor(app, configStore) {
    this.modifyRef = null;
    this.renameRef = null;
    this.deleteRef = null;
    this.createRef = null;
    /** 合并中的 modify 路径（尾触发时一次扫完）与它自己的定时器。 */
    this.modifyTimer = null;
    this.pendingModifyPaths = /* @__PURE__ */ new Set();
    this.app = app;
    this.configStore = configStore;
  }
  /** R11: idempotent — a second start() must not leak another set of vault refs. */
  start() {
    if (this.modifyRef || this.renameRef || this.deleteRef || this.createRef)
      return;
    this.modifyRef = this.app.vault.on("modify", (file) => this.handleModify(file));
    this.renameRef = this.app.vault.on("rename", (file, oldPath) => this.handleRename(file, oldPath));
    this.deleteRef = this.app.vault.on("delete", (file) => this.handleDelete(file));
    this.createRef = this.app.vault.on("create", (file) => this.handleCreate(file));
  }
  /**
   * 引用串 → 展开后的 vault 路径（不含 `#章节`）；空引用返回 null。
   *
   * - 静态引用（不含 `{{date}}` / `{{time}}`）完全不碰 moment：只剥章节。
   *   原先是每条 noteRef 都 `moment().format()`，一张卡十来条引用就是十几次格式化。
   * - 动态引用按「当天」展开，结果按原串缓存在 `cache` 里：同一批事件里一篇日记被多张卡
   *   引用时只展开一次。缓存按批建（见 flushModify），不跨天留存，不会把昨天的路径钉死。
   */
  expandedNotePath(noteRef, cache) {
    const raw = (typeof noteRef === "string" ? noteRef : "").trim();
    if (!raw)
      return null;
    if (!hasDateTokens(raw)) {
      const { path: path2 } = splitNoteRef(raw);
      return path2 ? stripLeadingSlash(path2) : null;
    }
    const cached = cache == null ? void 0 : cache.get(raw);
    if (cached !== void 0)
      return cached || null;
    const { path } = resolveNoteRef(raw, (fmt) => (0, import_obsidian19.moment)().format(fmt));
    const normalized = path ? stripLeadingSlash(path) : "";
    cache == null ? void 0 : cache.set(raw, normalized);
    return normalized || null;
  }
  matchesPath(noteRef, filePath, cache) {
    return this.expandedNotePath(noteRef, cache) === filePath;
  }
  /**
   * 单个文件的 modify 只记路径，200ms 内的连串事件合并成一次全模型扫描。
   * 扫全模型是 O(页 × 卡 × 引用)，一次保存能带出好几次 modify，逐条扫不划算。
   */
  handleModify(file) {
    if (!(file instanceof import_obsidian19.TFile))
      return;
    this.pendingModifyPaths.add(file.path);
    if (this.modifyTimer !== null)
      window.clearTimeout(this.modifyTimer);
    this.modifyTimer = window.setTimeout(() => {
      this.modifyTimer = null;
      this.flushModify();
    }, MODIFY_DEBOUNCE_MS);
  }
  flushModify() {
    if (this.pendingModifyPaths.size === 0)
      return;
    const changedPaths = this.pendingModifyPaths;
    this.pendingModifyPaths = /* @__PURE__ */ new Set();
    const affectedBlockIds = /* @__PURE__ */ new Set();
    const expansionCache = /* @__PURE__ */ new Map();
    const allPages = this.configStore.getAllPages();
    for (const [, page] of allPages) {
      for (const block of page.blocks) {
        const refs = [
          ...block.notes,
          ...(block.cascadeNotes || []).map((item) => item.path)
        ];
        const hit = refs.some((ref) => {
          const path = this.expandedNotePath(ref, expansionCache);
          return path !== null && changedPaths.has(path);
        });
        if (hit)
          affectedBlockIds.add(block.id);
      }
    }
    if (affectedBlockIds.size > 0) {
      this.configStore.refreshBlocks(affectedBlockIds);
    }
  }
  handleRename(file, oldPath) {
    if (!(file instanceof import_obsidian19.TFile))
      return;
    const changedIds = /* @__PURE__ */ new Set();
    let pageBackgroundChanged = false;
    for (const [, page] of this.configStore.getAllPages()) {
      const background = page.background.trim();
      if (background && !/^(https?:|data:|app:|file:)/i.test(background)) {
        const { path } = splitNoteRef(background);
        if (stripLeadingSlash(path) === oldPath) {
          page.background = file.path;
          pageBackgroundChanged = true;
        }
      }
      for (const block of page.blocks) {
        block.notes = block.notes.map((noteRef) => {
          if (hasDateTokens(noteRef))
            return noteRef;
          const rewritten = rewriteNoteRefPath(noteRef, oldPath, file.path);
          if (rewritten !== null) {
            changedIds.add(block.id);
            return rewritten;
          }
          return noteRef;
        });
        if (block.cascadeNotes) {
          for (const item of block.cascadeNotes) {
            if (hasDateTokens(item.path))
              continue;
            const rewritten = rewriteNoteRefPath(item.path, oldPath, file.path);
            if (rewritten !== null) {
              changedIds.add(block.id);
              item.path = rewritten;
            }
          }
        }
        if (block.type === "component" && block.compPath) {
          const compPath = stripLeadingSlash(block.compPath.trim());
          if (compPath === oldPath) {
            block.compPath = file.path;
            changedIds.add(block.id);
          }
        }
        if (block.orphaned && changedIds.has(block.id)) {
          block.orphaned = false;
        }
      }
    }
    if (changedIds.size > 0 || pageBackgroundChanged) {
      if (changedIds.size > 0)
        this.configStore.refreshBlocks(changedIds);
      if (pageBackgroundChanged)
        this.configStore.refresh();
      this.configStore.save();
    }
  }
  handleDelete(file) {
    if (!(file instanceof import_obsidian19.TFile))
      return;
    const affectedIds = /* @__PURE__ */ new Set();
    const expansionCache = /* @__PURE__ */ new Map();
    for (const [, page] of this.configStore.getAllPages()) {
      for (const block of page.blocks) {
        if (block.orphaned)
          continue;
        const noteMatched = block.notes.some((noteRef) => this.matchesPath(noteRef, file.path, expansionCache));
        const cascadeMatched = (block.cascadeNotes || []).some((item) => this.matchesPath(item.path, file.path, expansionCache));
        if (noteMatched || cascadeMatched) {
          block.orphaned = true;
          affectedIds.add(block.id);
        }
      }
    }
    if (affectedIds.size > 0) {
      this.configStore.refreshBlocks(affectedIds);
    }
  }
  handleCreate(file) {
    if (!(file instanceof import_obsidian19.TFile))
      return;
    const recoveredIds = /* @__PURE__ */ new Set();
    const expansionCache = /* @__PURE__ */ new Map();
    for (const [, page] of this.configStore.getAllPages()) {
      for (const block of page.blocks) {
        const noteMatched = block.notes.some((noteRef) => this.matchesPath(noteRef, file.path, expansionCache));
        const cascadeMatched = (block.cascadeNotes || []).some((item) => this.matchesPath(item.path, file.path, expansionCache));
        if (noteMatched || cascadeMatched) {
          block.orphaned = false;
          recoveredIds.add(block.id);
        }
      }
    }
    if (recoveredIds.size > 0) {
      this.configStore.refreshBlocks(recoveredIds);
    }
  }
  stop() {
    if (this.modifyTimer !== null) {
      window.clearTimeout(this.modifyTimer);
      this.modifyTimer = null;
    }
    this.pendingModifyPaths.clear();
    if (this.modifyRef) {
      this.app.vault.offref(this.modifyRef);
      this.modifyRef = null;
    }
    if (this.renameRef) {
      this.app.vault.offref(this.renameRef);
      this.renameRef = null;
    }
    if (this.deleteRef) {
      this.app.vault.offref(this.deleteRef);
      this.deleteRef = null;
    }
    if (this.createRef) {
      this.app.vault.offref(this.createRef);
      this.createRef = null;
    }
  }
};

// src/WorkbenchPlugin.ts
var DEFAULT_SETTINGS = {
  theme: "follow",
  language: "zh",
  snapToGrid: true,
  rememberLastPage: true,
  componentsFolder: "workbench-components",
  componentsConfirmRun: true,
  approvedComponents: {},
  maxUndoSteps: 50,
  navPosition: "top",
  activeThemeStyleId: "default",
  userThemeStyles: [],
  hiddenStyleIds: [],
  styleOrder: [],
  themeStyleChoices: {}
};
function isWorkbenchMarkerEnabled(value) {
  return value === true || typeof value === "string" && ["on", "true", "yes"].includes(value.trim().toLowerCase());
}
var WORKBENCH_TAB_ICON = "layout";
var WorkbenchPlugin = class extends import_obsidian20.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
    this.configStores = /* @__PURE__ */ new Map();
    this.workbenchFilesCache = /* @__PURE__ */ new Map();
    /** 已经读过文件头、确认不是 workbench 的文件：补扫时不再重复读 */
    this.workbenchProbeMisses = /* @__PURE__ */ new Set();
    /**
     * 路径 → 该布局的所有 overlay 渲染器。**一个文件可以同时在多个 leaf 里以看板显示**
     * （同一份布局开两个标签页/双栏对比），所以是 Set 而不是单实例。
     * 这些渲染器共享同一个 ConfigStore：store 的 subscribe / blockRefresh 会通知到每一个。
     */
    this.overlayRenderers = /* @__PURE__ */ new Map();
    /** overlay 注入在 MarkdownView 的 contentEl 里，必须记住房的是哪个 leaf 才能判断归属是否还在 */
    this.overlaysByLeaf = /* @__PURE__ */ new Map();
    /** 所有活跃渲染器（overlay + 专用 workbench-view），用于外观设置变更后的即时重渲染 */
    this.renderers = /* @__PURE__ */ new Set();
    /** 组件 .js 存盘后的合并刷新（编辑器保存会连发几次事件） */
    this._componentRefreshTimer = null;
    this._pendingComponentPaths = /* @__PURE__ */ new Set();
    this._suppressedPaths = /* @__PURE__ */ new Set();
    /** data.json 外部改动后的合并重读（一次同步写盘会连发几次事件） */
    this._settingsReloadTimer = null;
    /**
     * 强制 Markdown 的两级标记：
     * - `_markdownModePaths` 是**文件级**（只在本会话内有效）：用户从文件菜单选「以 Markdown 打开」
     *   之后，这份文件默认不再以看板显示——所有窗格、以及之后新开的窗格都按 Markdown 走，
     *   直到用户明确「以 Workbench 打开」或文件被删除/改名。选择不写进 data.json，重启即忘。
     * - `_markdownModeLeaves` 是**窗格级**：只作用于一个 leaf（分屏里的「切换为 Markdown」）。
     *   原先只有文件级，切一个窗格会把同文件的其它分屏一起按住，之后新开窗格也不再自动注入。
     */
    this._markdownModePaths = /* @__PURE__ */ new Set();
    this._markdownModeLeaves = /* @__PURE__ */ new Map();
    /** 插件已卸载：layout ready 回调、'resolved' 补扫、queueMicrotask 里的注入都要先看它 */
    this._unloaded = false;
    /** metadataCache 的 'resolved' 会在之后每次文件改动后再触发，补扫只做一次 */
    this._resolvedScanDone = false;
    this._syncingOverlays = false;
    /**
     * 同一份布局允许多个 leaf 各挂一个渲染器（分屏 / 复制标签页），
     * 但它们共享同一个 ConfigStore —— FileWatcher 必须按路径共享，否则一次改动会
     * 被 N 个 watcher 各通知一次，卡片被重复重建（iframe/组件会闪）。
     * 用引用计数：最后一个使用者卸载时才 stop。
     */
    this.fileWatchers = /* @__PURE__ */ new Map();
  }
  /**
   * 标记「强制 Markdown」。传 leaf（或渲染器：按它的 containerEl 反查 leaf）→ 只标记该窗格；
   * 不传 → 文件级。窗格内的切换必须走窗格级，否则同一文件的其它分屏会被连带按下去。
   */
  markMarkdownMode(path, source) {
    const leaf = source ? this.resolveMarkdownModeLeaf(source) : null;
    if (leaf)
      this._markdownModeLeaves.set(leaf, path);
    else
      this._markdownModePaths.add(path);
  }
  /** 清掉某个文件的强制 Markdown（两级都清）：用户明确要「以 Workbench 打开」时调用 */
  clearMarkdownMode(path) {
    this._markdownModePaths.delete(path);
    for (const [leaf, marked] of [...this._markdownModeLeaves]) {
      if (marked === path)
        this._markdownModeLeaves.delete(leaf);
    }
  }
  isMarkdownModeLeaf(leaf, path) {
    return this._markdownModeLeaves.get(leaf) === path;
  }
  /**
   * 渲染器不暴露自己的 leaf（containerEl 是 private），这里按 DOM 反查。
   * 判定顺序（早的优先）：
   * 1. 传进来的就是 leaf → 直接用，不看 DOM；
   * 2. `view.contentEl` 与传入元素**完全相等**——专用视图传的就是视图的 contentEl；
   * 3. 传入元素在某个视图 `view.containerEl` 的子树里——**覆盖层模式**传的是
   *    `.workbench-overlay`，它是 MarkdownView.contentEl 的**子元素**，第 2 步必然不中，
   *    之前就是在这里漏掉，导致窗格内「切换为 Markdown」退化成文件级标记；
   * 4. 兜底按 `.workspace-leaf` 收束：元素可能挂在视图容器之外（视图头按钮之类），
   *    但仍属于同一个 leaf 的 DOM。
   * 全都不中才返回 null，由 markMarkdownMode 回落成文件级标记（保证切换至少生效）。
   */
  resolveMarkdownModeLeaf(source) {
    if (typeof source.getViewState === "function")
      return source;
    const containerEl = source == null ? void 0 : source.containerEl;
    if (!containerEl)
      return null;
    let found = null;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (found)
        return;
      const view = leaf.view;
      if (!view)
        return;
      if (view.contentEl === containerEl) {
        found = leaf;
        return;
      }
      const viewEl = view.containerEl;
      if (viewEl && (viewEl === containerEl || viewEl.contains(containerEl)))
        found = leaf;
    });
    if (found)
      return found;
    const leafEl = containerEl.closest(".workspace-leaf");
    if (!leafEl)
      return null;
    this.app.workspace.iterateAllLeaves((leaf) => {
      var _a;
      if (found)
        return;
      const viewEl = (_a = leaf.view) == null ? void 0 : _a.containerEl;
      if (viewEl && viewEl.closest(".workspace-leaf") === leafEl)
        found = leaf;
    });
    return found;
  }
  /**
   * 已关闭 / 已换文件的窗格不再需要标记：留在表里会一直按住那份文件的新窗格，
   * 也会把已关闭 leaf 的视图对象挂在内存里。容器离开 DOM = leaf 已关闭；
   * `view.file` 为 null 只是载入瞬间，不算换文件。
   */
  pruneMarkdownModeLeaves() {
    var _a;
    if (this._markdownModeLeaves.size === 0)
      return;
    for (const [leaf, path] of [...this._markdownModeLeaves]) {
      const view = leaf.view;
      const containerEl = view == null ? void 0 : view.containerEl;
      if (!view || !(containerEl == null ? void 0 : containerEl.isConnected)) {
        this._markdownModeLeaves.delete(leaf);
        continue;
      }
      const current = (_a = view.file) == null ? void 0 : _a.path;
      if (current && this.normalizePath(current) !== this.normalizePath(path)) {
        this._markdownModeLeaves.delete(leaf);
      }
    }
  }
  /**
   * 同一个 leaf 换笔记时 Obsidian 复用 MarkdownView 的 contentEl，注入进去的 overlay 不会自己消失：
   * 标题已切到新笔记，内容仍被旧 workbench 的绝对定位层盖住。凡是「leaf ↔ 文件」对应关系可能变化的
   * 事件之后都同步一次，归属已失效（文件被换掉 / leaf 关闭 / DOM 已被重建）的 overlay 直接拆掉。
   */
  syncLeafOverlays() {
    var _a;
    if (this._syncingOverlays)
      return;
    this._syncingOverlays = true;
    try {
      this.pruneMarkdownModeLeaves();
      const markdownLeaves = new Set(this.app.workspace.getLeavesOfType("markdown"));
      for (const [leaf, rec] of [...this.overlaysByLeaf]) {
        const view = leaf.view;
        const stillOwned = markdownLeaves.has(leaf) && ((_a = view == null ? void 0 : view.file) == null ? void 0 : _a.path) === rec.renderer.filePath && rec.overlayEl.isConnected;
        if (!stillOwned)
          this.detachOverlay(leaf);
      }
    } finally {
      this._syncingOverlays = false;
    }
  }
  /**
   * 某个路径当前是否有 overlay 渲染器（可能是多个 leaf 各一个）。
   * 原先这里是单实例 Map，同一个文件开第二个标签页会被「只允许一个渲染器」挡掉；
   * 现在允许并存，所以查询/增删都走这几个小工具，避免散落的 Set 操作漏改。
   */
  hasOverlayRendererFor(filePath) {
    const set = this.overlayRenderers.get(filePath);
    return !!set && set.size > 0;
  }
  addOverlayRenderer(filePath, renderer) {
    let set = this.overlayRenderers.get(filePath);
    if (!set) {
      set = /* @__PURE__ */ new Set();
      this.overlayRenderers.set(filePath, set);
    }
    set.add(renderer);
  }
  removeOverlayRenderer(filePath, renderer) {
    const set = this.overlayRenderers.get(filePath);
    if (!set)
      return;
    set.delete(renderer);
    if (set.size === 0)
      this.overlayRenderers.delete(filePath);
  }
  detachOverlay(leaf) {
    var _a;
    const rec = this.overlaysByLeaf.get(leaf);
    if (!rec)
      return;
    this.overlaysByLeaf.delete(leaf);
    this.removeOverlayRenderer(rec.renderer.filePath, rec.renderer);
    this.clearLeafChrome(rec);
    rec.renderer.unload();
    void ((_a = this.configStores.get(rec.renderer.filePath)) == null ? void 0 : _a.flush());
    rec.overlayEl.remove();
  }
  /**
   * MarkdownView 的标签图标来自实例自身的 `icon` 属性（Obsidian 在构造函数里写死 lucide-file-text，
   * 之后不再改），ItemView.getIcon() 直接返回它，leaf.updateHeader() 按它重绘标签页。
   * 同时按 leaf 收掉视图头的阅读/编辑切换按钮，并在视图头右侧加一个 Workbench「更多」入口。
   */
  applyLeafChrome(rec) {
    var _a;
    const view = rec.view;
    const tabHeaderEl = (_a = rec.view.leaf) == null ? void 0 : _a.tabHeaderEl;
    tabHeaderEl == null ? void 0 : tabHeaderEl.addClass("workbench-overlay-tab");
    if (typeof view.icon === "string") {
      rec.tabIcon = view.icon;
      view.icon = WORKBENCH_TAB_ICON;
      this.repaintTab(rec.view.leaf);
    }
    this.ensureLeafHeaderAction(rec);
    rec.modeButtonDisplay = this.hideHeaderButton(view.modeButtonEl);
  }
  /**
   * 视图头右侧的 Workbench「更多」：用 Obsidian 的 addAction 生成，和相邻按钮同样式、同样 tooltip。
   * addAction 会 prepend 进 actionsEl，因此它排在原生「⋯」左边；重复注入时按已存在的节点跳过。
   */
  ensureLeafHeaderAction(rec) {
    var _a;
    if ((_a = rec.headerActionEl) == null ? void 0 : _a.isConnected)
      return;
    const view = rec.view;
    if (typeof view.addAction !== "function" || !view.actionsEl)
      return;
    const label = lookup(navI18n, pickLang(this.settings.language), "more");
    const btn = view.addAction("layout-dashboard", label, () => {
      const renderer = this.getLeafRenderer(rec.view.leaf);
      if (renderer)
        renderer.showMoreMenu(btn);
    });
    rec.headerActionEl = btn;
  }
  clearLeafChrome(rec) {
    var _a, _b;
    const view = rec.view;
    const tabHeaderEl = (_a = rec.view.leaf) == null ? void 0 : _a.tabHeaderEl;
    tabHeaderEl == null ? void 0 : tabHeaderEl.removeClass("workbench-overlay-tab");
    if (rec.tabIcon !== null) {
      view.icon = rec.tabIcon;
      rec.tabIcon = null;
      this.repaintTab(rec.view.leaf);
    }
    (_b = rec.headerActionEl) == null ? void 0 : _b.remove();
    rec.headerActionEl = null;
    this.restoreHeaderButton(view.modeButtonEl, rec.modeButtonDisplay);
    rec.modeButtonDisplay = null;
  }
  /** 隐藏视图头原生按钮，返回原行内 display 以便逐字还原；null = 没有该节点/未隐藏 */
  hideHeaderButton(el) {
    if (!el)
      return null;
    const prev = el.style.display;
    el.style.display = "none";
    return prev;
  }
  restoreHeaderButton(el, prev) {
    if (!el || prev === null)
      return;
    el.style.display = prev;
  }
  /** 某个 leaf 当前挂着的 Workbench 渲染器：overlay 走登记表，专用视图从视图自己取 */
  getLeafRenderer(leaf) {
    const overlay = this.overlaysByLeaf.get(leaf);
    if (overlay)
      return overlay.renderer;
    const view = leaf.view;
    if (view instanceof WorkbenchView)
      return view.getActiveRenderer();
    return null;
  }
  repaintTab(leaf) {
    var _a;
    const target = leaf;
    if (typeof target.updateHeader === "function" && target.tabHeaderInnerIconEl && ((_a = target.tabHeaderEl) == null ? void 0 : _a.isConnected)) {
      target.updateHeader();
    }
  }
  suppressAutoSwitchForPath(path) {
    this._suppressedPaths.add(path);
    setTimeout(() => {
      this._suppressedPaths.delete(path);
    }, 800);
  }
  /** 渲染器自己拆掉 overlay 后（switchToMarkdown），清掉插件侧的登记并还原标签页图标/视图头按钮 */
  unregisterOverlayRenderer(filePath, renderer) {
    this.removeOverlayRenderer(filePath, renderer);
    for (const [leaf, rec] of [...this.overlaysByLeaf]) {
      if (rec.renderer !== renderer)
        continue;
      this.overlaysByLeaf.delete(leaf);
      this.clearLeafChrome(rec);
    }
  }
  applyMaxUndoSteps(n) {
    for (const store of this.configStores.values())
      store.maxUndoSteps = n;
  }
  /** 渲染器在 initialize() 时注册自己，unload() 时注销——专用视图无需暴露内部字段 */
  registerRenderer(renderer) {
    this.renderers.add(renderer);
  }
  unregisterRenderer(renderer) {
    this.renderers.delete(renderer);
  }
  /**
   * 外观设置（主题/主题样式/卡片间距）变更后立即重渲染所有已打开的 Workbench。
   * 通过渲染器自注册的集合可同时覆盖 overlay 与专用 workbench-view。
   * render() 自身有 _rendering 重入保护，连续调用只是排队，不会形成循环。
   */
  refreshOpenWorkbenches() {
    const fallback = this.resolveFallbackThemeConfig();
    for (const store of this.configStores.values())
      store.fallbackThemeConfig = fallback;
    for (const renderer of [...this.renderers]) {
      void renderer.render();
    }
  }
  /**
   * 当前应该接收键盘/命令输入的 Workbench 渲染器：
   * 先看活动 markdown leaf 上是否挂着 overlay（覆盖模式是主用法），再看活动的专用 workbench-view。
   * 两者都不是 Workbench 时返回 null，命令据此隐藏。
   */
  /** .js 存盘 → 防抖后只刷引用它的卡片；不是组件文件就忽略。 */
  onComponentFileChanged(file) {
    if (!file || typeof file.path !== "string" || !file.path.endsWith(".js"))
      return;
    this.scheduleComponentRefresh(file.path);
  }
  scheduleComponentRefresh(path) {
    this._pendingComponentPaths.add(path);
    if (this._componentRefreshTimer !== null)
      window.clearTimeout(this._componentRefreshTimer);
    this._componentRefreshTimer = window.setTimeout(() => {
      this._componentRefreshTimer = null;
      const pending = [...this._pendingComponentPaths];
      this._pendingComponentPaths.clear();
      for (const target of pending)
        this.refreshComponentBlocks(target);
    }, 400);
  }
  /**
   * 重新挂载组件卡：`onlyPath` 为空 = 所有已打开看板里的全部组件卡。
   * 走渲染器自己的 refreshBlock（先 unmount 再 mount），所以拿到的永远是磁盘上的最新代码。
   */
  refreshComponentBlocks(onlyPath) {
    let count = 0;
    for (const renderer of [...this.renderers]) {
      try {
        count += renderer.reloadComponentBlocks(onlyPath);
      } catch (e) {
        console.error("[Workbench] reload component blocks failed:", e);
      }
    }
    return count;
  }
  getActiveWorkbenchRenderer() {
    var _a;
    const mdView = this.app.workspace.getActiveViewOfType(import_obsidian20.MarkdownView);
    if (mdView) {
      const rec = this.overlaysByLeaf.get(mdView.leaf);
      if (rec)
        return rec.renderer;
    }
    const workbenchView = this.app.workspace.getActiveViewOfType(WorkbenchView);
    return (_a = workbenchView == null ? void 0 : workbenchView.getActiveRenderer()) != null ? _a : null;
  }
  isAutoSwitchSuppressed(path) {
    return this._suppressedPaths.has(path);
  }
  async onload() {
    console.log("[Workbench] Loading plugin...");
    await this.loadSettings();
    this.registerView(VIEW_TYPE_WORKBENCH, (leaf) => new WorkbenchView(leaf, this));
    this.addCommand({
      id: "open-workbench",
      name: "Open Workbench",
      callback: () => this.pickAndOpenWorkbench()
    });
    this.addCommand({
      id: "toggle-workbench-mode",
      name: "Toggle Workbench / Markdown Mode",
      callback: () => this.toggleCurrentFileWorkbenchMode()
    });
    this.addCommand({
      id: "undo-layout-change",
      name: "Undo Workbench change",
      checkCallback: (checking) => {
        const renderer = this.getActiveWorkbenchRenderer();
        if (!renderer)
          return false;
        if (checking)
          return renderer.canUndoLayout();
        renderer.undoLayout();
        return true;
      }
    });
    this.addCommand({
      id: "redo-layout-change",
      name: "Redo Workbench change",
      checkCallback: (checking) => {
        const renderer = this.getActiveWorkbenchRenderer();
        if (!renderer)
          return false;
        if (checking)
          return renderer.canRedoLayout();
        renderer.redoLayout();
        return true;
      }
    });
    this.addCommand({
      id: "reload-component-blocks",
      name: "\u91CD\u65B0\u52A0\u8F7D\u7EC4\u4EF6\u5361",
      callback: () => {
        const count = this.refreshComponentBlocks();
        const zh = this.settings.language === "zh";
        new import_obsidian20.Notice(zh ? `\u5DF2\u91CD\u65B0\u52A0\u8F7D ${count} \u5F20\u7EC4\u4EF6\u5361` : `Reloaded ${count} component cards`);
      }
    });
    this.registerEvent(this.app.vault.on("modify", (file) => this.onComponentFileChanged(file)));
    this.registerEvent(this.app.vault.on("create", (file) => this.onComponentFileChanged(file)));
    this.registerEvent(this.app.vault.on("delete", (file) => this.onComponentFileChanged(file)));
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      this.onComponentFileChanged(file);
      if (oldPath)
        this.scheduleComponentRefresh(oldPath);
    }));
    this.addSettingTab(new WorkbenchSettingsTab(this.app, this));
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!(file instanceof import_obsidian20.TFile) || file.extension !== "md")
          return;
        if (!this.isWorkbenchFile(file.path))
          return;
        const inWorkbench = this.hasOverlayRendererFor(file.path) || this.isOpenInWorkbenchView(file.path);
        const zh = this.settings.language === "zh";
        const label = inWorkbench ? zh ? "\u4EE5 Markdown \u6253\u5F00" : "Open as Markdown" : zh ? "\u4EE5 Workbench \u6253\u5F00" : "Open as Workbench";
        menu.addItem((item) => {
          item.setTitle(label).setIcon("layout").onClick(() => {
            if (inWorkbench)
              void this.openAsMarkdown(file.path);
            else
              void this.openAsWorkbench(file.path);
          });
        });
      })
    );
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, _editor, info) => {
        if (!(info == null ? void 0 : info.file) || info.file.extension !== "md")
          return;
        const filePath = info.file.path;
        if (!this.isWorkbenchFile(filePath) && !this.isAutoSwitchSuppressed(filePath))
          return;
        const hasOverlay = this.hasOverlayRendererFor(filePath);
        const label = this.settings.language === "zh" ? hasOverlay ? "\u5207\u6362\u4E3A Markdown" : "\u5207\u6362\u4E3A Workbench" : hasOverlay ? "Switch to Markdown" : "Switch to Workbench";
        menu.addItem((item) => {
          item.setTitle(label).setIcon("layout").onClick(() => this.toggleCurrentFileWorkbenchMode());
        });
      })
    );
    this.registerEvent(
      this.app.metadataCache.on("changed", (file) => {
        if (file instanceof import_obsidian20.TFile && file.extension === "md") {
          this.updateWorkbenchFileCache(file);
          if (this.isWorkbenchFile(file.path)) {
            this.checkAndInjectWorkbench(file.path);
          }
        }
      })
    );
    this.registerEvent(
      this.app.vault.on("create", (file) => {
        if (file instanceof import_obsidian20.TFile && file.extension === "md") {
          this.updateWorkbenchFileCache(file);
        }
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        if (file instanceof import_obsidian20.TFile && file.extension === "md") {
          this.workbenchFilesCache.delete(file.path);
          this.workbenchProbeMisses.delete(file.path);
          this._markdownModePaths.delete(file.path);
          this.forgetWorkbenchFile(file.path);
        }
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        if (file instanceof import_obsidian20.TFile && file.extension === "md") {
          const cached = this.workbenchFilesCache.get(oldPath);
          if (cached !== void 0) {
            this.workbenchFilesCache.delete(oldPath);
            this.workbenchFilesCache.set(file.path, cached);
          }
          const store = this.configStores.get(oldPath);
          if (store) {
            this.configStores.delete(oldPath);
            store.filePath = file.path;
            this.configStores.set(file.path, store);
          }
          const renderers = this.overlayRenderers.get(oldPath);
          if (renderers) {
            this.overlayRenderers.delete(oldPath);
            this.overlayRenderers.set(file.path, renderers);
          }
          if (this._markdownModePaths.delete(oldPath))
            this._markdownModePaths.add(file.path);
          for (const [leaf, marked] of [...this._markdownModeLeaves]) {
            if (marked === oldPath)
              this._markdownModeLeaves.set(leaf, file.path);
          }
        }
      })
    );
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (file instanceof import_obsidian20.TFile && file.extension === "md") {
          this.onWorkbenchFileModified(file);
        }
      })
    );
    this.setupAutoOpenWorkbench();
    this.watchSettingsFile();
    this.app.workspace.onLayoutReady(() => {
      if (this._unloaded)
        return;
      void this.rescanAndInjectOpenLeaves();
    });
    this.registerEvent(
      this.app.metadataCache.on("resolved", () => {
        if (this._unloaded || this._resolvedScanDone)
          return;
        this._resolvedScanDone = true;
        void this.rescanAndInjectOpenLeaves();
      })
    );
    await this.scanWorkbenchFiles();
  }
  /** 启动期补扫 + 重新注入：metadataCache 未就绪时，清单和注入都会落空 */
  async rescanAndInjectOpenLeaves() {
    await this.scanWorkbenchFiles();
    if (this._unloaded)
      return;
    this.injectOpenWorkbenchLeaves();
  }
  setupAutoOpenWorkbench() {
    this.registerEvent(
      this.app.workspace.on("file-open", (file) => {
        this.syncLeafOverlays();
        this.tryAutoOpenWorkbenchSync(file);
      })
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        this.syncLeafOverlays();
        this.tryAutoOpenWorkbenchFromLeaf(leaf);
      })
    );
    this.registerEvent(
      this.app.workspace.on("layout-change", () => {
        this.syncLeafOverlays();
      })
    );
  }
  tryAutoOpenWorkbenchSync(file) {
    var _a;
    if (!file || !(file instanceof import_obsidian20.TFile) || file.extension !== "md")
      return;
    if (this.isAutoSwitchSuppressed(file.path))
      return;
    const cache = this.app.metadataCache.getFileCache(file);
    const fm = cache == null ? void 0 : cache.frontmatter;
    if (isWorkbenchMarkerEnabled(fm == null ? void 0 : fm["workbench-plugin"])) {
      const mdView = this.app.workspace.getActiveViewOfType(import_obsidian20.MarkdownView);
      if (mdView && ((_a = mdView.file) == null ? void 0 : _a.path) === file.path) {
        console.log("[Workbench] file-open sync inject:", file.path);
        this.injectWorkbenchOverlay(mdView, file.path);
        return;
      }
    }
    this.tryAutoOpenWorkbenchAsync(file);
  }
  tryAutoOpenWorkbenchAsync(file) {
    if (!file || !(file instanceof import_obsidian20.TFile) || file.extension !== "md")
      return;
    queueMicrotask(async () => {
      await this.updateWorkbenchFileCache(file);
      if (this._unloaded)
        return;
      this.checkAndInjectWorkbench(file.path);
    });
  }
  tryAutoOpenWorkbenchFromLeaf(leaf) {
    if (!leaf)
      return;
    const view = leaf.view;
    if ((view == null ? void 0 : view.getViewType()) !== "markdown")
      return;
    const mdView = view;
    const file = mdView.file;
    if (!file || file.extension !== "md")
      return;
    if (this.isAutoSwitchSuppressed(file.path))
      return;
    if (this.isWorkbenchFile(file.path)) {
      console.log("[Workbench] active-leaf-change sync inject:", file.path);
      this.injectWorkbenchOverlay(mdView, file.path);
      return;
    }
    queueMicrotask(async () => {
      await this.updateWorkbenchFileCache(file);
      if (this._unloaded)
        return;
      this.checkAndInjectWorkbench(file.path);
    });
  }
  injectOpenWorkbenchLeaves() {
    if (this._unloaded)
      return;
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      const file = view.file;
      if (!file || file.extension !== "md")
        continue;
      const cache = this.app.metadataCache.getFileCache(file);
      const fm = cache == null ? void 0 : cache.frontmatter;
      if (isWorkbenchMarkerEnabled(fm == null ? void 0 : fm["workbench-plugin"])) {
        console.log("[Workbench] layout-ready sync inject:", file.path);
        this.injectWorkbenchOverlay(view, file.path);
        continue;
      }
      if (this.isWorkbenchFile(file.path)) {
        console.log("[Workbench] layout-ready cache inject:", file.path);
        this.injectWorkbenchOverlay(view, file.path);
      }
    }
  }
  async injectWorkbenchOverlay(mdView, filePath) {
    var _a, _b;
    if (this._unloaded)
      return;
    if (this._markdownModePaths.has(filePath))
      return;
    if (this.isMarkdownModeLeaf(mdView.leaf, filePath))
      return;
    const contentEl = mdView.contentEl;
    if (!contentEl)
      return;
    const leaf = mdView.leaf;
    const current = this.overlaysByLeaf.get(leaf);
    if (current) {
      if (current.renderer.filePath === filePath)
        return;
      this.detachOverlay(leaf);
    } else {
      contentEl.querySelectorAll(".workbench-overlay").forEach((el) => el.remove());
    }
    const store = await this.getOrCreateConfigStore(filePath);
    await store.reload();
    if (this._unloaded || this.overlaysByLeaf.has(leaf))
      return;
    const stillShowing = ((_b = (_a = leaf.view) == null ? void 0 : _a.file) == null ? void 0 : _b.path) === filePath;
    if (!stillShowing || this.isMarkdownModeLeaf(leaf, filePath))
      return;
    const overlayEl = contentEl.createDiv("workbench-overlay");
    const renderer = new WorkbenchRenderer(this.app, this, overlayEl, filePath);
    this.addOverlayRenderer(filePath, renderer);
    const owner = { overlayEl, renderer, view: mdView, tabIcon: null, modeButtonDisplay: null, headerActionEl: null };
    this.overlaysByLeaf.set(leaf, owner);
    this.applyLeafChrome(owner);
    await renderer.initialize();
  }
  async removeWorkbenchOverlay(mdView) {
    this.detachOverlay(mdView.leaf);
    const contentEl = mdView.contentEl;
    contentEl == null ? void 0 : contentEl.querySelectorAll(".workbench-overlay").forEach((el) => el.remove());
  }
  normalizePath(path) {
    return path.replace(/^\//, "").toLowerCase();
  }
  checkAndInjectWorkbench(filePath) {
    var _a;
    if (this._unloaded)
      return;
    if (this.isAutoSwitchSuppressed(filePath))
      return;
    const normalizedTarget = this.normalizePath(filePath);
    const cached = Array.from(this.workbenchFilesCache.keys()).find(
      (k) => this.normalizePath(k) === normalizedTarget
    );
    if (!cached)
      return;
    const mdView = this.app.workspace.getActiveViewOfType(import_obsidian20.MarkdownView);
    if (mdView && this.normalizePath(((_a = mdView.file) == null ? void 0 : _a.path) || "") === normalizedTarget) {
      this.injectWorkbenchOverlay(mdView, cached);
    }
  }
  /** 键是 store 而不是路径：文件改名时 store 的 filePath 会变，键跟着变就不用重新索引。 */
  acquireFileWatcher(store) {
    const rec = this.fileWatchers.get(store);
    if (rec) {
      rec.refs++;
      return rec.watcher;
    }
    const watcher = new FileWatcher(this.app, store);
    watcher.start();
    this.fileWatchers.set(store, { watcher, refs: 1 });
    return watcher;
  }
  releaseFileWatcher(store) {
    const rec = this.fileWatchers.get(store);
    if (!rec)
      return;
    rec.refs--;
    if (rec.refs > 0)
      return;
    rec.watcher.stop();
    this.fileWatchers.delete(store);
  }
  /**
   * 看板文件被删除后的收尾。只从 workbenchFilesCache / configStores 里 delete 是不够的：
   * 残留的 500ms 防抖定时器会拿着已删除的 TFile 再写一次；同路径重建后新旧两个 store
   * 会各自写同一份文件（撤销栈也分叉）。
   * 顺序：先拆挂着的 overlay（renderer.unload 会注销自己、还回 FileWatcher 引用、并排定
   * 最后一次保存），再把这份待写内容落盘并 close（之后 save/flush 全是 no-op）。
   * 落盘只在文件确实还在时尝试（删除事件到达时通常已经不在了），close 无论如何都要做。
   */
  forgetWorkbenchFile(filePath) {
    for (const [leaf, rec] of [...this.overlaysByLeaf]) {
      if (rec.renderer.filePath === filePath)
        this.detachOverlay(leaf);
    }
    this.overlayRenderers.delete(filePath);
    const store = this.configStores.get(filePath);
    if (!store)
      return;
    this.configStores.delete(filePath);
    if (![...this.renderers].some((r) => r.configStore === store))
      this.releaseFileWatcher(store);
    void (async () => {
      if (this.app.vault.getAbstractFileByPath(filePath))
        await store.flush();
      store.close();
    })();
  }
  async onunload() {
    console.log("[Workbench] Unloading plugin...");
    this._unloaded = true;
    for (const rec of this.fileWatchers.values())
      rec.watcher.stop();
    this.fileWatchers.clear();
    if (this._componentRefreshTimer !== null) {
      window.clearTimeout(this._componentRefreshTimer);
      this._componentRefreshTimer = null;
    }
    if (this._settingsReloadTimer !== null) {
      window.clearTimeout(this._settingsReloadTimer);
      this._settingsReloadTimer = null;
    }
    this._pendingComponentPaths.clear();
    for (const rec of [...this.overlaysByLeaf.values()]) {
      this.clearLeafChrome(rec);
      rec.overlayEl.remove();
    }
    this.overlaysByLeaf.clear();
    for (const renderer of [...this.renderers])
      void renderer.unload();
    this.overlayRenderers.clear();
    this.renderers.clear();
    for (const store of this.configStores.values()) {
      await store.flush();
    }
    for (const store of this.configStores.values()) {
      store.close();
    }
    this.configStores.clear();
  }
  async loadSettings() {
    const data = await this.loadData();
    const { settings, corrected } = this.normalizeSettings(data);
    this.settings = settings;
    if (corrected) {
      try {
        await this.saveData(this.settings);
      } catch (err) {
        console.error("[Workbench] failed to write back normalized settings:", err);
      }
    }
  }
  async saveSettings() {
    try {
      await this.saveData(this.settings);
    } catch (err) {
      console.error("[Workbench] failed to save settings:", err);
      new import_obsidian20.Notice(this.settings.language === "zh" ? "\u8BBE\u7F6E\u672A\u5199\u5165 data.json\uFF0C\u91CD\u542F\u540E\u4F1A\u4E22\u5931" : "Settings were not saved to data.json and will be lost on restart.");
    }
  }
  /**
   * data.json 的浅合并不够：`userThemeStyles` 不是数组会让设置页/看板抛错，
   * `maxUndoSteps: null` 会让撤销深度变 1，`theme` / `navPosition` 的非法值会静默落到
   * 谁也不认识的分支。这里逐键按类型与取值收敛，非法值回落默认；
   * corrected 表示「有没有真的改过」，调用方据此决定是否回写一次。
   * 只按 GlobalSettings 的已知键重建对象：旧版本已删除的键因此不再写回 data.json。
   */
  normalizeSettings(input) {
    const d = DEFAULT_SETTINGS;
    const isRecord = !!input && typeof input === "object" && !Array.isArray(input);
    const raw = isRecord ? input : {};
    let corrected = !isRecord;
    const str = (value, fallback) => {
      if (typeof value === "string")
        return value;
      corrected = true;
      return fallback;
    };
    const bool = (value, fallback) => {
      if (typeof value === "boolean")
        return value;
      corrected = true;
      return fallback;
    };
    const oneOf = (value, allowed, fallback) => {
      if (typeof value === "string" && allowed.includes(value))
        return value;
      corrected = true;
      return fallback;
    };
    let maxUndoSteps = d.maxUndoSteps;
    const rawUndo = raw.maxUndoSteps;
    if (typeof rawUndo === "number" && Number.isFinite(rawUndo) && rawUndo >= 1) {
      maxUndoSteps = Math.min(Math.floor(rawUndo), 1e3);
      if (maxUndoSteps !== rawUndo)
        corrected = true;
    } else {
      corrected = true;
    }
    const approvedComponents2 = {};
    const rawApproved = raw.approvedComponents;
    if (rawApproved && typeof rawApproved === "object" && !Array.isArray(rawApproved)) {
      for (const [key, value] of Object.entries(rawApproved)) {
        if (typeof value === "string")
          approvedComponents2[key] = value;
        else
          corrected = true;
      }
    } else {
      corrected = true;
    }
    const userThemeStyles = [];
    const rawStyles = raw.userThemeStyles;
    if (Array.isArray(rawStyles)) {
      for (const entry of rawStyles) {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
          corrected = true;
          continue;
        }
        const def = entry;
        if (typeof def.id !== "string" || !def.id.trim() || typeof def.name !== "string") {
          corrected = true;
          continue;
        }
        const id = def.id.trim();
        userThemeStyles.push({
          ...normalizeWorkbenchTheme(def),
          id,
          name: def.name.trim() || id
        });
      }
    } else {
      corrected = true;
    }
    let language = str(raw.language, d.language);
    if (!language) {
      language = d.language;
      corrected = true;
    }
    let activeThemeStyleId = str(raw.activeThemeStyleId, d.activeThemeStyleId);
    if (!activeThemeStyleId) {
      activeThemeStyleId = d.activeThemeStyleId;
      corrected = true;
    }
    const hiddenStyleIds = [];
    if (Array.isArray(raw.hiddenStyleIds)) {
      for (const entry of raw.hiddenStyleIds) {
        if (typeof entry !== "string" || !entry.trim()) {
          corrected = true;
          continue;
        }
        if (!hiddenStyleIds.includes(entry.trim()))
          hiddenStyleIds.push(entry.trim());
      }
    } else if (raw.hiddenStyleIds !== void 0) {
      corrected = true;
    }
    const themeStyleChoices = {};
    if (raw.themeStyleChoices && typeof raw.themeStyleChoices === "object" && !Array.isArray(raw.themeStyleChoices)) {
      for (const [path, id] of Object.entries(raw.themeStyleChoices)) {
        if (typeof id !== "string" || !id.trim() || !path.trim()) {
          corrected = true;
          continue;
        }
        themeStyleChoices[path] = id.trim();
      }
    } else if (raw.themeStyleChoices !== void 0) {
      corrected = true;
    }
    const styleOrder = [];
    if (Array.isArray(raw.styleOrder)) {
      for (const entry of raw.styleOrder) {
        if (typeof entry !== "string" || !entry.trim()) {
          corrected = true;
          continue;
        }
        if (!styleOrder.includes(entry.trim()))
          styleOrder.push(entry.trim());
      }
    } else if (raw.styleOrder !== void 0) {
      corrected = true;
    }
    const settings = {
      theme: oneOf(raw.theme, ["dark", "light", "follow"], d.theme),
      language,
      snapToGrid: bool(raw.snapToGrid, d.snapToGrid),
      rememberLastPage: bool(raw.rememberLastPage, d.rememberLastPage),
      // 空字符串是合法值（= 不限制组件目录）
      componentsFolder: str(raw.componentsFolder, d.componentsFolder),
      componentsConfirmRun: bool(raw.componentsConfirmRun, d.componentsConfirmRun),
      approvedComponents: approvedComponents2,
      maxUndoSteps,
      navPosition: oneOf(raw.navPosition, ["top", "left", "right", "bottom"], d.navPosition),
      activeThemeStyleId,
      userThemeStyles,
      hiddenStyleIds,
      styleOrder,
      themeStyleChoices
    };
    return { settings, corrected };
  }
  /** data.json 的 vault 相对路径：按 manifest.dir 拼（config dir 可能被用户改过，不能写死 .obsidian） */
  settingsFilePath() {
    const dir = this.manifest.dir;
    if (!dir)
      return "";
    return `${dir.replace(/\/+$/, "")}/data.json`;
  }
  /**
   * 监听 data.json 的外部改动（双端同步 / iCloud 同时写）：后写的一方会覆盖前一方，
   * 内存里的设置与磁盘脱节，表现为「设置页显示 A、看板行为是 B」。
   *
   * 两条通道都听：
   * - `vault.on('modify')` 走 vault 索引，配置目录一般不在索引里，多半收不到；
   * - 底层 `vault.adapter` 的事件是文件系统级的，配置目录里的写盘也能收到。
   * 只处理路径等于本插件 data.json 的事件；处理完**不回写**（回写会再触发一次 modify，
   * 形成回环；normalizeSettings 已保证内存里不会留着坏值）。
   */
  watchSettingsFile() {
    const path = this.settingsFilePath();
    if (!path)
      return;
    this.registerEvent(this.app.vault.on("modify", (file) => {
      if (file.path === path)
        this.scheduleSettingsReload();
    }));
    const adapter = this.app.vault.adapter;
    if (typeof (adapter == null ? void 0 : adapter.on) !== "function" || typeof adapter.offref !== "function")
      return;
    const refs = [];
    for (const name of ["modify", "create"]) {
      const ref = adapter.on(name, (changedPath) => {
        if (changedPath === path)
          this.scheduleSettingsReload();
      });
      if (ref)
        refs.push(ref);
    }
    if (refs.length > 0) {
      this.register(() => {
        var _a;
        for (const ref of refs)
          (_a = adapter.offref) == null ? void 0 : _a.call(adapter, ref);
      });
    }
  }
  /** 一次同步写盘会连发几次事件：合并成一次重读 */
  scheduleSettingsReload() {
    if (this._settingsReloadTimer !== null)
      window.clearTimeout(this._settingsReloadTimer);
    this._settingsReloadTimer = window.setTimeout(() => {
      this._settingsReloadTimer = null;
      void this.reloadSettingsFromDisk();
    }, 300);
  }
  /** 外部改了 data.json：整份重读 + 收敛，值真的变了才应用到已打开的看板 */
  async reloadSettingsFromDisk() {
    if (this._unloaded)
      return;
    const data = await this.loadData();
    if (this._unloaded)
      return;
    const { settings } = this.normalizeSettings(data);
    if (JSON.stringify(settings) === JSON.stringify(this.settings))
      return;
    this.settings = settings;
    this.applyRuntimeSettings();
  }
  /** 设置变化后同步到已打开的看板：撤销深度 + 外观基准 + 即时重渲染 */
  applyRuntimeSettings() {
    this.applyMaxUndoSteps(this.settings.maxUndoSteps);
    this.refreshOpenWorkbenches();
  }
  async scanWorkbenchFiles() {
    this.workbenchFilesCache.clear();
    for (const file of this.app.vault.getFiles()) {
      if (file.extension === "md") {
        this.updateWorkbenchFileCache(file);
      }
    }
  }
  /**
   * 文件列表的兜底扫描：metadataCache 还没解析完的文件（刚启动、刚同步下来的大库）
   * 上面那轮会整份跳过，列表就少文件。这里只对这些「未知」文件读一次内容，
   * 用 frontmatter 里的 `workbench-plugin: on` 判定，保证「所属文件」下拉不漏。
   * 按需调用（打开卡片设置时），不在 onload 里读全库。
   */
  async ensureWorkbenchFileList() {
    for (const file of this.app.vault.getMarkdownFiles()) {
      this.updateWorkbenchFileCache(file);
    }
    const unknown = [];
    for (const file of this.app.vault.getMarkdownFiles()) {
      if (this.workbenchFilesCache.has(file.path))
        continue;
      if (this.workbenchProbeMisses.has(file.path))
        continue;
      if (this.app.metadataCache.getFileCache(file))
        continue;
      unknown.push(file);
    }
    if (unknown.length === 0)
      return;
    for (const file of unknown) {
      try {
        const content = await this.app.vault.cachedRead(file);
        const head = content.split("\n", 80).join("\n");
        const marker = /^workbench-plugin\s*:\s*(on|true|yes)\s*$/im.exec(head);
        if (!marker) {
          this.workbenchProbeMisses.add(file.path);
          continue;
        }
        const alias = /^aliases\s*:\s*(.+)$/im.exec(head);
        const name = alias ? alias[1].split(",").map((v) => v.trim()).filter(Boolean)[0] : "";
        this.workbenchFilesCache.set(file.path, name || file.basename);
      } catch (e) {
      }
    }
  }
  /**
   * 基于 metadataCache 判断文件是否为 workbench，不读文件内容。
   * getFileCache 返回 null 表示元数据尚未解析，交由 'changed' 事件补齐。
   */
  updateWorkbenchFileCache(file) {
    if (file.extension !== "md")
      return;
    const cache = this.app.metadataCache.getFileCache(file);
    if (!cache)
      return;
    const fm = cache.frontmatter;
    if (isWorkbenchMarkerEnabled(fm == null ? void 0 : fm["workbench-plugin"])) {
      const aliases = fm == null ? void 0 : fm["aliases"];
      const name = Array.isArray(aliases) ? aliases[0] : typeof aliases === "string" ? aliases : file.basename;
      this.workbenchFilesCache.set(file.path, name);
      return;
    }
    this.workbenchFilesCache.delete(file.path);
  }
  async onWorkbenchFileModified(file) {
    const store = this.configStores.get(file.path);
    if (!store || store._isSaving)
      return;
    if (await store.isDiskInSync())
      return;
    await store.reload({ discardHistory: true });
  }
  isWorkbenchFile(filePath) {
    return this.workbenchFilesCache.has(filePath);
  }
  /** 这张卡的 id 是否已被某个已加载的看板占用（跨文件转移前查重）。 */
  isBlockIdTaken(id) {
    if (!id)
      return false;
    for (const store of this.configStores.values()) {
      if (store.hasBlockId(id))
        return true;
    }
    return false;
  }
  /**
   * 载入一个 store 之后做一次 id 查重：整份复制看板文件会带出重复 id，
   * 后面的副本换新 id 并落盘。未加载的文件这里看不到——它们载入时同样会被检查。
   */
  dedupeBlockIds(store) {
    let changed = false;
    for (const page of store.getAllPages().values()) {
      for (const block of page.blocks) {
        let taken = false;
        for (const [path, other] of this.configStores) {
          if (path === store.filePath)
            continue;
          if (other.hasBlockId(block.id)) {
            taken = true;
            break;
          }
        }
        if (!taken)
          continue;
        block.id = crypto.randomUUID();
        changed = true;
      }
    }
    return changed;
  }
  getWorkbenchFiles() {
    return new Map(this.workbenchFilesCache);
  }
  async getOrCreateConfigStore(filePath) {
    let store = this.configStores.get(filePath);
    if (!store) {
      store = new ConfigStore(this.app, filePath);
      store.maxUndoSteps = this.settings.maxUndoSteps;
      store.shouldRememberLastPage = () => this.settings.rememberLastPage;
      this.configStores.set(filePath, store);
      await store.load();
    }
    store.fallbackThemeConfig = this.resolveFallbackThemeConfig();
    if (this.dedupeBlockIds(store))
      void store.save();
    if (store.consumePendingMigrations())
      void store.save();
    return store;
  }
  /** 没有自己的外观时实际生效的外观（插件默认样式解析结果）；外观写盘判定以它为基准。 */
  resolveFallbackThemeConfig() {
    return resolveWorkbenchThemeConfig(
      null,
      this.settings.userThemeStyles,
      this.settings.activeThemeStyleId,
      this.settings.hiddenStyleIds
    );
  }
  /** 找打开着这张文件的专用 workbench 视图 leaf（同一文件可能被开成多个） */
  findWorkbenchViewLeaf(filePath) {
    var _a;
    return (_a = this.app.workspace.getLeavesOfType(VIEW_TYPE_WORKBENCH).find((leaf) => {
      const view = leaf.view;
      return (view == null ? void 0 : view.filePath) === filePath;
    })) != null ? _a : null;
  }
  /** 这张文件是否正开在专用 workbench 视图里（区别于覆盖层）。 */
  isOpenInWorkbenchView(filePath) {
    return this.findWorkbenchViewLeaf(filePath) !== null;
  }
  /**
   * 「以 Markdown 打开」：**文件级**动作——这份文件在所有窗格里都切回 markdown，
   * 并在本会话内不再自动注入（见 markMarkdownMode 的文件级语义）。
   * 之前只摘第一个 markdown leaf 的覆盖层：分屏里另一个窗格仍然是看板，
   * 用户以为整份文件已经是 Markdown 了，实际还在写布局。
   */
  async openAsMarkdown(filePath) {
    var _a;
    this.markMarkdownMode(filePath);
    for (const [leaf, rec] of [...this.overlaysByLeaf]) {
      if (rec.renderer.filePath === filePath)
        this.detachOverlay(leaf);
    }
    const wbLeaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_WORKBENCH).filter((leaf) => {
      var _a2;
      return ((_a2 = leaf.view) == null ? void 0 : _a2.filePath) === filePath;
    });
    for (let i = 0; i < wbLeaves.length; i++) {
      await wbLeaves[i].setViewState({
        type: "markdown",
        state: { file: filePath },
        // 只让最后一个变成活动叶，避免多次抢焦点
        active: i === wbLeaves.length - 1
      });
    }
    const target = (_a = wbLeaves[wbLeaves.length - 1]) != null ? _a : this.app.workspace.getLeavesOfType("markdown").find((leaf) => {
      var _a2, _b;
      return ((_b = (_a2 = leaf.view) == null ? void 0 : _a2.file) == null ? void 0 : _b.path) === filePath;
    });
    if (target)
      await this.app.workspace.revealLeaf(target);
  }
  async openAsWorkbench(filePath) {
    this.clearMarkdownMode(filePath);
    const existing = this.findWorkbenchViewLeaf(filePath);
    if (existing) {
      await this.app.workspace.revealLeaf(existing);
      return;
    }
    const activeMdView = this.app.workspace.getActiveViewOfType(import_obsidian20.MarkdownView);
    if ((activeMdView == null ? void 0 : activeMdView.file) && this.normalizePath(activeMdView.file.path) === this.normalizePath(filePath)) {
      this.suppressAutoSwitchForPath(filePath);
      await this.injectWorkbenchOverlay(activeMdView, filePath);
      await this.app.workspace.revealLeaf(activeMdView.leaf);
      return;
    }
    const store = await this.getOrCreateConfigStore(filePath);
    await store.reload();
    const leaf = this.app.workspace.getLeaf(false);
    if (!leaf) {
      new import_obsidian20.Notice("Failed to open Workbench");
      return;
    }
    await leaf.setViewState({
      type: VIEW_TYPE_WORKBENCH,
      state: { file: filePath },
      active: true
    });
    this.app.workspace.revealLeaf(leaf);
  }
  async pickAndOpenWorkbench() {
    const files = this.getWorkbenchFiles();
    if (files.size === 0) {
      new import_obsidian20.Notice("No workbench files found. Add `workbench-plugin: on` to a note's frontmatter.");
      return;
    }
    const entries = Array.from(files.entries());
    if (entries.length === 1) {
      await this.openAsWorkbench(entries[0][0]);
      return;
    }
    const { FuzzySuggestModal: FuzzySuggestModal2 } = await import("obsidian");
    class WorkbenchPickerModal extends FuzzySuggestModal2 {
      constructor(plugin, items) {
        super(plugin.app);
        this.plugin = plugin;
        this.items = items;
        this.setPlaceholder("Select a workbench...");
      }
      getItems() {
        return this.items;
      }
      getItemText(item) {
        return item[1];
      }
      onChooseItem(item) {
        this.plugin.openAsWorkbench(item[0]);
      }
    }
    new WorkbenchPickerModal(this, entries).open();
  }
  async toggleCurrentFileWorkbenchMode() {
    const mdView = this.app.workspace.getActiveViewOfType(import_obsidian20.MarkdownView);
    if (mdView && mdView.file) {
      const filePath = mdView.file.path;
      const contentEl = mdView.contentEl;
      if (contentEl == null ? void 0 : contentEl.querySelector(".workbench-overlay")) {
        this.markMarkdownMode(filePath, mdView.leaf);
        await this.removeWorkbenchOverlay(mdView);
        return;
      }
      if (this.isWorkbenchFile(filePath)) {
        this._markdownModePaths.delete(filePath);
        this._markdownModeLeaves.delete(mdView.leaf);
        await this.injectWorkbenchOverlay(mdView, filePath);
      }
    }
  }
};

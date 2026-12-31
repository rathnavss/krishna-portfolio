/* DebateDesk plugin core.
   Lets small local plugins add hotkeys and commands.
   Full docs: docs/plugins.html */
(function () {
  "use strict";

  const STORAGE_KEY = "debateDesk.plugins.v1";
  const registry = new Map();
  const errors = new Map();
  let store = loadStore();
  let initialized = false;
  let changeListener = null;
  let registeringSource = "builtin";

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const val = raw ? JSON.parse(raw) : null;
      if (val && typeof val === "object") {
        return {
          enabled: val.enabled && typeof val.enabled === "object" ? val.enabled : {},
          userPlugins: Array.isArray(val.userPlugins) ? val.userPlugins : [],
        };
      }
    } catch (e) { /* ignore */ }
    return { enabled: {}, userPlugins: [] };
  }

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) { /* ignore */ }
  }

  function notify() {
    if (typeof changeListener === "function") {
      try { changeListener(); } catch (e) { /* ignore */ }
    }
  }

  /* ---------- Hotkeys ---------- */
  function normKey(k) {
    const raw = String(k == null ? "" : k);
    if (raw === " " || raw === "Spacebar") return "space";
    const low = raw.toLowerCase();
    const map = {
      esc: "escape", return: "enter", del: "delete", ins: "insert",
      spacebar: "space", plus: "+", minus: "-", slash: "/", comma: ",",
      period: ".", semicolon: ";", quote: "'", backquote: "`",
      bracketleft: "[", bracketright: "]", backslash: "\\",
    };
    return map[low] || low;
  }

  function parseCombo(combo) {
    const parts = String(combo || "").split("+").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) throw new Error("A hotkey needs at least one key.");
    const out = { mod: false, ctrl: false, meta: false, shift: false, alt: false, key: "" };
    parts.forEach((part, i) => {
      const p = part.toLowerCase();
      if (p === "mod" || p === "ctrlcmd" || p === "cmdorctrl") out.mod = true;
      else if (p === "ctrl" || p === "control") out.ctrl = true;
      else if (p === "meta" || p === "cmd" || p === "command" || p === "super") out.meta = true;
      else if (p === "shift") out.shift = true;
      else if (p === "alt" || p === "option") out.alt = true;
      else {
        if (i !== parts.length - 1) throw new Error('The key must be last in "' + combo + '".');
        out.key = normKey(p);
      }
    });
    if (!out.key) throw new Error('Hotkey "' + combo + '" has no key.');
    return out;
  }

  function matchCombo(ev, combo) {
    const c = parseCombo(combo);
    if (normKey(ev.key) !== c.key) return false;
    const anyMod = ev.ctrlKey || ev.metaKey;
    if (c.mod) {
      if (!anyMod) return false;
    } else if (ev.ctrlKey !== c.ctrl || ev.metaKey !== c.meta) {
      return false;
    }
    if (ev.shiftKey !== c.shift || ev.altKey !== c.alt) return false;
    return true;
  }

  function formatHotkey(combo) {
    return String(combo || "").split("+").map((part) => {
      const p = part.trim();
      const low = p.toLowerCase();
      if (low === "mod") return "Ctrl/⌘";
      if (low === "ctrl" || low === "control") return "Ctrl";
      if (low === "meta" || low === "cmd" || low === "command") return "⌘";
      if (low === "shift") return "Shift";
      if (low === "alt" || low === "option") return "Alt";
      if (low === "space") return "Space";
      if (low === "enter") return "Enter";
      if (low === "escape" || low === "esc") return "Esc";
      if (/^f\d+$/i.test(p)) return p.toUpperCase();
      return p.length === 1 ? p.toUpperCase() : p.charAt(0).toUpperCase() + p.slice(1);
    }).join("+");
  }

  /* ---------- Registry ---------- */
  function normalizePlugin(plugin, source) {
    if (!plugin || typeof plugin !== "object") throw new Error("A plugin must be an object.");
    const id = String(plugin.id || "").trim();
    if (!/^[a-z0-9][a-z0-9._-]*$/i.test(id)) {
      throw new Error("A plugin needs an id with letters, numbers, dots, dashes, or underscores.");
    }
    const name = String(plugin.name || id).trim();
    if (!name) throw new Error("A plugin needs a name.");
    if (plugin.hotkeys != null && !Array.isArray(plugin.hotkeys)) throw new Error("hotkeys must be an array.");
    const hotkeys = (plugin.hotkeys || []).map((h) => {
      if (!h || typeof h !== "object") throw new Error("Each hotkey must be an object.");
      const keys = String(h.keys || h.combo || "").trim();
      if (!keys) throw new Error("Each hotkey needs a keys value.");
      parseCombo(keys);
      if (typeof h.run !== "function") throw new Error('Hotkey "' + keys + '" needs a run function.');
      return { keys, label: String(h.label || h.description || keys), run: h.run };
    });
    if (plugin.commands != null && !Array.isArray(plugin.commands)) throw new Error("commands must be an array.");
    const commands = (plugin.commands || []).filter((c) => c && typeof c.run === "function").map((c) => ({
      id: String(c.id || ""),
      label: String(c.label || c.id || "Command"),
      run: c.run,
    }));
    return {
      id,
      name,
      description: String(plugin.description || ""),
      version: String(plugin.version || "1.0.0"),
      author: String(plugin.author || ""),
      hotkeys,
      commands,
      source: source || "builtin",
    };
  }

  function register(plugin, source) {
    const norm = normalizePlugin(plugin, source || "builtin");
    if (registry.has(norm.id)) {
      const old = registry.get(norm.id);
      if (old.source === "builtin" && norm.source === "builtin") return old;
      throw new Error('A plugin with the id "' + norm.id + '" is already loaded.');
    }
    registry.set(norm.id, norm);
    errors.delete(norm.id);
    notify();
    return norm;
  }

  function isEnabled(id) {
    return store.enabled[id] !== false;
  }

  function setEnabled(id, enabled) {
    if (!registry.has(id)) return;
    store.enabled[id] = !!enabled;
    saveStore();
    notify();
  }

  function getPlugins() {
    return Array.from(registry.values()).map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      version: p.version,
      author: p.author,
      source: p.source,
      enabled: isEnabled(p.id),
      error: errors.get(p.id) || "",
      hotkeys: p.hotkeys.map((h) => ({ keys: h.keys, label: h.label, display: formatHotkey(h.keys) })),
      commands: p.commands.map((c) => ({ id: c.id, label: c.label })),
    }));
  }

  function getApi() {
    return (window.DebateDesk && window.DebateDesk.api) || null;
  }

  function reportError(plugin, err) {
    const message = (err && err.message) || String(err);
    errors.set(plugin.id, message);
    try {
      if (window.DebateDesk && window.DebateDesk.api) {
        window.DebateDesk.api.toast("Plugin “" + plugin.name + "”: " + message, true);
      }
    } catch (e) { /* ignore */ }
    notify();
  }

  function runHotkey(plugin, hotkey, ev) {
    const api = getApi();
    if (!api) return;
    try {
      const res = hotkey.run(api, { plugin: plugin.id, hotkey: hotkey.keys, event: ev });
      if (res && typeof res.catch === "function") res.catch((err) => reportError(plugin, err));
    } catch (err) {
      reportError(plugin, err);
    }
  }

  function handleKeydown(ev) {
    if (ev.defaultPrevented || ev.isComposing) return false;
    const target = ev.target;
    const editable = !!(target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)));
    for (const plugin of registry.values()) {
      if (!isEnabled(plugin.id)) continue;
      for (const hotkey of plugin.hotkeys) {
        if (!matchCombo(ev, hotkey.keys)) continue;
        const parsed = parseCombo(hotkey.keys);
        const plainKey = !parsed.mod && !parsed.ctrl && !parsed.meta && !parsed.alt && !/^f\d+$/.test(parsed.key);
        if (plainKey && editable) continue;
        ev.preventDefault();
        runHotkey(plugin, hotkey, ev);
        return true;
      }
    }
    return false;
  }

  function runCommand(id) {
    for (const plugin of registry.values()) {
      if (!isEnabled(plugin.id)) continue;
      const cmd = plugin.commands.find((c) => c.id === id);
      if (cmd) {
        const api = getApi();
        if (!api) return;
        try {
          const res = cmd.run(api, { plugin: plugin.id, command: id });
          if (res && typeof res.catch === "function") res.catch((err) => reportError(plugin, err));
        } catch (err) { reportError(plugin, err); }
        return;
      }
    }
  }

  /* ---------- User plugins ---------- */
  function executeSource(source) {
    const fn = new Function("DebateDeskPlugins", "DebateDesk", source);
    fn(window.DebateDeskPlugins, window.DebateDesk);
  }

  function installSource(source, filename) {
    const text = String(source || "");
    if (!text.trim()) throw new Error("That file is empty.");
    const before = new Set(registry.keys());
    registeringSource = "user";
    try {
      executeSource(text);
    } catch (err) {
      for (const id of Array.from(registry.keys())) {
        if (!before.has(id)) registry.delete(id);
      }
      throw new Error("The plugin file has an error: " + ((err && err.message) || err));
    } finally {
      registeringSource = "builtin";
    }
    const added = Array.from(registry.keys()).filter((id) => !before.has(id));
    if (!added.length) {
      throw new Error("No new plugin was found in that file. It must call DebateDeskPlugins.register({ ... }).");
    }
    if (added.length > 1) {
      added.forEach((id) => registry.delete(id));
      throw new Error("A plugin file can register only one plugin.");
    }
    const plugin = registry.get(added[0]);
    store.userPlugins = store.userPlugins.filter((u) => u.id !== plugin.id);
    store.userPlugins.push({
      id: plugin.id,
      name: plugin.name,
      filename: String(filename || "plugin.js"),
      source: text,
    });
    store.enabled[plugin.id] = true;
    saveStore();
    notify();
    return getPlugins().find((p) => p.id === plugin.id);
  }

  function removeUser(id) {
    const plugin = registry.get(id);
    if (!plugin || plugin.source !== "user") return false;
    registry.delete(id);
    errors.delete(id);
    store.userPlugins = store.userPlugins.filter((u) => u.id !== id);
    delete store.enabled[id];
    saveStore();
    notify();
    return true;
  }

  function exportProfile() {
    return store.userPlugins.map((u) => ({
      id: u.id,
      name: u.name,
      filename: u.filename,
      source: u.source,
      enabled: isEnabled(u.id),
    }));
  }

  function importProfile(entries) {
    if (!Array.isArray(entries)) throw new Error("The plugin list is not valid.");
    const result = { added: 0, updated: 0, failed: 0, errors: [] };
    entries.forEach((entry) => {
      if (!entry || typeof entry !== "object" || typeof entry.source !== "string" || !entry.source.trim()) {
        result.failed++;
        result.errors.push("A plugin in the backup has no source code.");
        return;
      }
      const id = String(entry.id || "").trim();
      const existing = id ? registry.get(id) : null;
      if (existing && existing.source !== "user") {
        result.failed++;
        result.errors.push("A built-in plugin already uses the id “" + id + "”.");
        return;
      }
      const oldEntry = existing ? store.userPlugins.find((u) => u.id === id) : null;
      const oldEnabled = existing ? isEnabled(id) : false;
      if (existing) removeUser(id);
      try {
        const plugin = installSource(entry.source, entry.filename || (id ? id + ".js" : "plugin.js"));
        if (id && plugin.id !== id) {
          removeUser(plugin.id);
          throw new Error("The plugin source registers “" + plugin.id + "” instead of “" + id + "”.");
        }
        setEnabled(plugin.id, entry.enabled !== false);
        if (oldEntry) result.updated++; else result.added++;
      } catch (err) {
        if (oldEntry) {
          try {
            installSource(oldEntry.source, oldEntry.filename);
            setEnabled(oldEntry.id, oldEnabled);
          } catch (restoreErr) { /* ignore */ }
        }
        result.failed++;
        result.errors.push((entry.name || id || "Plugin") + ": " + ((err && err.message) || err));
      }
    });
    return result;
  }

  function init() {
    if (initialized) return;
    initialized = true;
    const stored = store.userPlugins.slice();
    stored.forEach((entry) => {
      const before = new Set(registry.keys());
      registeringSource = "user";
      try {
        executeSource(entry.source);
      } catch (err) {
        for (const id of Array.from(registry.keys())) {
          if (!before.has(id)) registry.delete(id);
        }
        errors.set(entry.id || "unknown", "Could not load " + (entry.name || entry.filename || "plugin") + ": " + ((err && err.message) || err));
      } finally {
        registeringSource = "builtin";
      }
    });
    notify();
  }

  function onDidChange(fn) {
    changeListener = typeof fn === "function" ? fn : null;
  }

  window.DebateDeskPlugins = {
    version: "1.0",
    register: (plugin) => register(plugin, registeringSource),
    init,
    getPlugins,
    isEnabled,
    setEnabled,
    installSource,
    removeUser,
    exportProfile,
    importProfile,
    handleKeydown,
    runCommand,
    onDidChange,
    formatHotkey,
    parseCombo,
    getErrors: () => Object.fromEntries(errors),
  };
})();

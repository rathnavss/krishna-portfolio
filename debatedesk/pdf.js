/* DebateDesk — offline PDF export. No libraries and no network. */
(function () {
  "use strict";

  const PAGE_W = 612;
  const PAGE_H = 792;
  const MARGIN = { top: 62, right: 60, bottom: 64, left: 60 };
  const CONTENT_W = PAGE_W - MARGIN.left - MARGIN.right;

  const FONTS = {
    HR: { pdf: "F1", base: "Helvetica", table: "helv", scale: 1 },
    HB: { pdf: "F2", base: "Helvetica-Bold", table: "helv", scale: 1.055 },
    HI: { pdf: "F3", base: "Helvetica-Oblique", table: "helv", scale: 1 },
    HBI: { pdf: "F4", base: "Helvetica-BoldOblique", table: "helv", scale: 1.055 },
    TR: { pdf: "F5", base: "Times-Roman", table: "times", scale: 1 },
    TB: { pdf: "F6", base: "Times-Bold", table: "times", scale: 1.07 },
    TI: { pdf: "F7", base: "Times-Italic", table: "times", scale: 1 },
    TBI: { pdf: "F8", base: "Times-BoldItalic", table: "times", scale: 1.07 },
  };

  /* Character widths for ASCII 32..126 (1/1000 em). */
  const HELV = [
    278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,
    556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,
    1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,
    667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,
    333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,
    556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,
  ];
  const TIMES = [
    250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,
    500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,
    921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,
    556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,
    333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,
    500,500,333,389,278,500,500,722,500,500,444,480,200,480,541,
  ];

  const WINANSI = {
    "\u20AC": 0x80, "\u201A": 0x82, "\u0192": 0x83, "\u201E": 0x84, "\u2026": 0x85,
    "\u2020": 0x86, "\u2021": 0x87, "\u02C6": 0x88, "\u2030": 0x89, "\u0160": 0x8A,
    "\u2039": 0x8B, "\u0152": 0x8C, "\u017D": 0x8E, "\u2018": 0x91, "\u2019": 0x92,
    "\u201C": 0x93, "\u201D": 0x94, "\u2022": 0x95, "\u2013": 0x96, "\u2014": 0x97,
    "\u02DC": 0x98, "\u2122": 0x99, "\u0161": 0x9A, "\u203A": 0x9B, "\u0153": 0x9C,
    "\u017E": 0x9E, "\u0178": 0x9F,
  };

  function winAnsi(code) {
    if (code >= 32 && code <= 126) return code;
    if (code >= 160 && code <= 255) return code;
    return 0x3F;
  }
  function hexText(text) {
    let out = "<";
    const s = String(text == null ? "" : text);
    for (const ch of s) {
      const cp = ch.codePointAt(0);
      const mapped = WINANSI[ch];
      const b = mapped != null ? mapped : winAnsi(cp);
      out += b.toString(16).toUpperCase().padStart(2, "0");
    }
    return out + ">";
  }
  function num(n) {
    const v = Math.round(Number(n) * 100) / 100;
    return String(v);
  }
  function colorStr(rgb, op) {
    return num(rgb[0]) + " " + num(rgb[1]) + " " + num(rgb[2]) + " " + op;
  }
  function escapeHtmlLocal(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function charWidth(font, ch) {
    const code = ch.codePointAt(0);
    let w;
    if (code >= 32 && code <= 126) {
      const table = font.table === "helv" ? HELV : TIMES;
      w = table[code - 32] || 500;
    } else {
      w = font.table === "helv" ? 556 : 500;
    }
    return w * font.scale;
  }
  function measure(text, font, size) {
    let w = 0;
    for (const ch of String(text || "")) w += charWidth(font, ch);
    return (w * size) / 1000;
  }
  function spaceWidth(font, size) { return measure(" ", font, size); }
  function truncateToWidth(text, font, size, maxWidth) {
    let out = "";
    for (const ch of String(text || "")) {
      if (measure(out + ch, font, size) > maxWidth - 10) return out ? out + "\u2026" : "";
      out += ch;
    }
    return out;
  }

  function fontFor(baseFont, marks) {
    const family = baseFont && baseFont.table === "helv" ? "H" : "T";
    const bold = marks.bold || marks.cite;
    const italic = marks.italic;
    if (family === "H") return bold && italic ? FONTS.HBI : bold ? FONTS.HB : italic ? FONTS.HI : FONTS.HR;
    return bold && italic ? FONTS.TBI : bold ? FONTS.TB : italic ? FONTS.TI : FONTS.TR;
  }

  function parseRuns(html) {
    const tpl = document.createElement("template");
    tpl.innerHTML = html || "";
    const runs = [];
    function walk(node, marks) {
      for (let i = 0; i < node.childNodes.length; i++) {
        const n = node.childNodes[i];
        if (n.nodeType === 3) {
          const text = (n.nodeValue || "").replace(/\r?\n/g, " ");
          if (text) runs.push({ text, bold: marks.bold, italic: marks.italic, underline: marks.underline, mark: marks.mark, cite: marks.cite });
        } else if (n.nodeType === 1) {
          const tag = n.tagName.toLowerCase();
          if (tag === "br") { runs.push({ text: "\n", bold: marks.bold, italic: false, underline: false, mark: false, cite: false }); continue; }
          const next = {
            bold: marks.bold || tag === "strong" || tag === "b",
            italic: marks.italic || tag === "em" || tag === "i",
            underline: marks.underline || tag === "u",
            mark: marks.mark || tag === "mark",
            cite: marks.cite || (tag === "span" && n.classList.contains("cite-mark")),
          };
          walk(n, next);
        }
      }
    }
    walk(tpl.content, { bold: false, italic: false, underline: false, mark: false, cite: false });
    return runs;
  }

  function buildAtoms(html) {
    const runs = parseRuns(html);
    const atoms = [];
    let cur = null;
    let pendingSpace = false;
    function closeWord() { if (cur) { atoms.push(cur); cur = null; } }
    runs.forEach((run) => {
      for (let i = 0; i < run.text.length; i++) {
        const ch = run.text[i];
        if (ch === "\n") { closeWord(); atoms.push({ brk: true }); pendingSpace = false; continue; }
        if (/\s/.test(ch)) { closeWord(); pendingSpace = true; continue; }
        if (!cur) {
          const prev = atoms[atoms.length - 1];
          cur = { spaceBefore: pendingSpace && !!prev && !prev.brk, parts: [] };
          pendingSpace = false;
        }
        const last = cur.parts[cur.parts.length - 1];
        if (last && last.bold === run.bold && last.italic === run.italic && last.underline === run.underline && last.mark === run.mark && last.cite === run.cite) last.text += ch;
        else cur.parts.push({ text: ch, bold: run.bold, italic: run.italic, underline: run.underline, mark: run.mark, cite: run.cite });
      }
    });
    closeWord();
    return atoms;
  }

  function atomWidth(atom, baseFont, size) {
    let w = 0;
    atom.parts.forEach((p) => {
      const f = fontFor(baseFont, p);
      p.font = f;
      p.width = measure(p.text, f, size);
      w += p.width;
    });
    atom.width = w;
    return w;
  }

  function layoutBlock(block, style, maxWidth) {
    const atoms = buildAtoms(block.html || "");
    const size = style.size;
    const baseFont = FONTS[style.font];
    const lines = [];
    let line = { items: [], width: 0 };
    function pushLine() { lines.push(line); line = { items: [], width: 0 }; }
    atoms.forEach((atom) => {
      if (atom.brk) { pushLine(); return; }
      atomWidth(atom, baseFont, size);
      const lead = atom.spaceBefore ? spaceWidth(baseFont, size) : 0;
      if (atom.width + lead > maxWidth && atom.parts.length === 1) {
        const part = atom.parts[0];
        let chunk = "";
        let cw = 0;
        for (const ch of part.text) {
          const chW = charWidth(part.font, ch) * size / 1000;
          if (cw + chW > maxWidth && chunk) {
            if (line.items.length) pushLine();
            const sub = { parts: [Object.assign({}, part, { text: chunk })] };
            atomWidth(sub, baseFont, size);
            line.items.push({ atom: sub, lead: 0 });
            line.width += sub.width;
            pushLine();
            chunk = ""; cw = 0;
          }
          chunk += ch; cw += chW;
        }
        if (chunk) {
          const sub = { parts: [Object.assign({}, part, { text: chunk })] };
          atomWidth(sub, baseFont, size);
          if (line.width + sub.width > maxWidth && line.items.length) pushLine();
          line.items.push({ atom: sub, lead: 0 });
          line.width += sub.width;
        }
        return;
      }
      const w = atom.width + lead;
      if (line.width + w > maxWidth && line.items.length) pushLine();
      const usedLead = line.items.length ? lead : 0;
      line.items.push({ atom, lead: usedLead });
      line.width += atom.width + usedLead;
    });
    if (line.items.length || !lines.length) pushLine();
    return { lines, style };
  }

  function htmlHasText(html) {
    const tpl = document.createElement("template");
    tpl.innerHTML = html || "";
    return !!(tpl.content.textContent || "").trim();
  }

  const BLOCK_STYLE = {
    plain: { font: "HR", size: 10.6, line: 15.4, color: [0.15, 0.16, 0.18], before: 2, after: 4, indent: 0 },
    pocket: { font: "TB", size: 19.5, line: 25, color: [0.09, 0.10, 0.11], before: 24, after: 8, indent: 0 },
    hat: { font: "TB", size: 14.5, line: 19.5, color: [0.09, 0.10, 0.11], before: 20, after: 6, indent: 0 },
    block: { font: "TB", size: 12.4, line: 17, color: [0.09, 0.10, 0.11], before: 16, after: 4, indent: 0 },
    tag: { font: "HB", size: 11.2, line: 15.8, color: [0.09, 0.10, 0.11], before: 16, after: 5, indent: 0 },
    cite: { font: "TR", size: 9.4, line: 13.2, color: [0.38, 0.40, 0.43], before: 0, after: 5, indent: 14, rule: true },
    analytic: { font: "HB", size: 10.8, line: 15.2, color: [0.09, 0.10, 0.11], before: 14, after: 5, indent: 14, rule: true },
    undertag: { font: "TI", size: 10, line: 14.4, color: [0.35, 0.37, 0.40], before: 0, after: 5, indent: 14, rule: true },
    body: { font: "TR", size: 11, line: 16, color: [0.13, 0.14, 0.16], before: 0, after: 6, indent: 14 },
  };

  async function exportPdf(doc) {
    const title = String((doc && doc.title) || "Untitled document");
    const blocks = (doc && Array.isArray(doc.blocks)) ? doc.blocks : [];
    const pages = [];
    let cur = null;
    let y = PAGE_H - MARGIN.top;

    function newPage() { cur = { ops: [] }; pages.push(cur); y = PAGE_H - MARGIN.top; }
    function ensureSpace(h) { if (!cur || y - h < MARGIN.bottom) newPage(); }
    function textOp(font, size, x, ty, text, color) {
      return colorStr(color, "rg") + " BT /" + font.pdf + " " + num(size) + " Tf " + num(x) + " " + num(ty) + " Td " + hexText(text) + " Tj ET";
    }
    function drawRuleLine(x1, x2, ry, color, width) {
      cur.ops.push("q " + colorStr(color, "RG") + " " + num(width) + " w " + num(x1) + " " + num(ry) + " m " + num(x2) + " " + num(ry) + " l S Q");
    }
    function drawLayout(layout) {
      const st = layout.style;
      layout.lines.forEach((line) => {
        const lh = st.line;
        ensureSpace(lh + 2);
        const yTop = y;
        const baseline = y - st.size * 0.84;
        let x = MARGIN.left + (st.indent || 0);
        const segments = [];
        line.items.forEach((item) => {
          x += item.lead;
          item.atom.parts.forEach((part) => {
            const f = part.font || FONTS[st.font];
            const w = part.width != null ? part.width : measure(part.text, f, st.size);
            segments.push({ x, y: baseline, w, part, font: f });
            x += w;
          });
        });
        if (st.rule) {
          const rx = MARGIN.left + 3;
          cur.ops.push("q " + colorStr([0.78, 0.73, 0.65], "RG") + " 1.2 w " + num(rx) + " " + num(yTop) + " m " + num(rx) + " " + num(y - lh + 2) + " l S Q");
        }
        segments.forEach((seg) => {
          if (!seg.part.mark) return;
          const rx = seg.x - 1.2;
          const ry = baseline - st.size * 0.23;
          const rh = st.size * 1.14;
          cur.ops.push("q " + colorStr([1, 0.92, 0.58], "rg") + " " + num(rx) + " " + num(ry) + " " + num(seg.w + 2.4) + " " + num(rh) + " re f Q");
        });
        if (segments.length) {
          cur.ops.push(colorStr(st.color, "rg"));
          segments.forEach((seg) => {
            cur.ops.push("BT /" + seg.font.pdf + " " + num(st.size) + " Tf " + num(seg.x) + " " + num(baseline) + " Td " + hexText(seg.part.text) + " Tj ET");
          });
        }
        segments.forEach((seg) => {
          if (!(seg.part.underline && !seg.part.cite)) return;
          const uy = baseline - st.size * 0.14;
          cur.ops.push("q " + colorStr([0.14, 0.15, 0.17], "RG") + " 0.65 w " + num(seg.x) + " " + num(uy) + " m " + num(seg.x + seg.w) + " " + num(uy) + " l S Q");
        });
        y -= lh;
      });
    }

    newPage();
    const titleStyle = { font: "TB", size: 17.5, line: 23, color: [0.09, 0.10, 0.11], indent: 0 };
    y -= 4;
    drawLayout(layoutBlock({ html: escapeHtmlLocal(title) }, titleStyle, CONTENT_W));
    y -= 6;
    drawRuleLine(MARGIN.left, MARGIN.left + CONTENT_W, y, [0.80, 0.75, 0.67], 0.9);
    y -= 18;

    blocks.forEach((b) => {
      const type = b && b.type && BLOCK_STYLE[b.type] ? b.type : "plain";
      const style = BLOCK_STYLE[type];
      const html = (b && b.html) || "";
      if (!htmlHasText(html)) return;
      const layout = layoutBlock({ html }, style, CONTENT_W - style.indent);
      if (!layout.lines.length) return;
      y -= style.before;
      drawLayout(layout);
      y -= style.after;
    });

    const total = pages.length;
    const footColor = [0.50, 0.52, 0.55];
    pages.forEach((page, idx) => {
      const leftText = truncateToWidth(title, FONTS.HR, 8, CONTENT_W - 60);
      page.ops.push(textOp(FONTS.HR, 8, MARGIN.left, 34, leftText, footColor));
      const rightText = (idx + 1) + " / " + total;
      const rw = measure(rightText, FONTS.HR, 8);
      page.ops.push(textOp(FONTS.HR, 8, MARGIN.left + CONTENT_W - rw, 34, rightText, footColor));
    });

    const objects = [];
    function addObject(body) { objects.push(body); return objects.length; }
    const catalogId = addObject("<< /Type /Catalog /Pages 2 0 R >>");
    addObject(""); // Pages placeholder id 2
    const fontIds = {};
    ["HR", "HB", "HI", "HBI", "TR", "TB", "TI", "TBI"].forEach((k) => {
      const f = FONTS[k];
      fontIds[f.pdf] = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /" + f.base + " /Encoding /WinAnsiEncoding >>");
    });
    const pageIds = [];
    pages.forEach((page) => {
      const stream = page.ops.join("\n");
      const contentId = addObject("<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream");
      let fontRes = "";
      Object.keys(fontIds).forEach((name) => { fontRes += "/" + name + " " + fontIds[name] + " 0 R "; });
      const pageId = addObject("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PAGE_W + " " + PAGE_H + "] /Resources << /Font << " + fontRes + ">> >> /Contents " + contentId + " 0 R >>");
      pageIds.push(pageId);
    });
    objects[1] = "<< /Type /Pages /Kids [" + pageIds.map((id) => id + " 0 R").join(" ") + "] /Count " + pageIds.length + " >>";
    const now = new Date();
    const infoId = addObject("<< /Title " + hexText(title) + " /Producer (DebateDesk) /Creator (DebateDesk) /CreationDate (D:" +
      now.getUTCFullYear() + String(now.getUTCMonth() + 1).padStart(2, "0") + String(now.getUTCDate()).padStart(2, "0") +
      String(now.getUTCHours()).padStart(2, "0") + String(now.getUTCMinutes()).padStart(2, "0") + String(now.getUTCSeconds()).padStart(2, "0") + "Z) >>");

    let out = "%PDF-1.4\n%";
    for (let i = 0; i < 10; i++) out += String.fromCharCode(65 + ((i * 7 + 3) % 26));
    out += "\n";
    const offsets = [];
    objects.forEach((body, i) => {
      offsets.push(out.length);
      out += (i + 1) + " 0 obj\n" + body + "\nendobj\n";
    });
    const xrefPos = out.length;
    out += "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
    offsets.forEach((o) => { out += String(o).padStart(10, "0") + " 00000 n \n"; });
    out += "trailer\n<< /Size " + (objects.length + 1) + " /Root " + catalogId + " 0 R /Info " + infoId + " 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF\n";
    return new Blob([out], { type: "application/pdf" });
  }

  window.PdfTool = {
    exportPdf,
    _internal: { hexText, measure, layoutBlock, BLOCK_STYLE, FONTS },
  };
})();

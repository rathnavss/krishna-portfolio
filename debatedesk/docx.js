/* DebateDesk — Word .docx bridge.
   Reads and writes .docx files with JSZip. No network access. */
(function () {
  "use strict";

  const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  function escapeXml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /* ---------------- Import ---------------- */

  function parseXml(text) {
    const doc = new DOMParser().parseFromString(text, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) return null;
    return doc;
  }

  function attr(el, name) {
    if (!el) return "";
    return el.getAttribute("w:" + name) || el.getAttribute(name) || "";
  }

  function childEls(el, localName) {
    const out = [];
    if (!el) return out;
    for (let i = 0; i < el.childNodes.length; i++) {
      const n = el.childNodes[i];
      if (n.nodeType === 1 && (n.localName === localName || n.nodeName === "w:" + localName)) out.push(n);
    }
    return out;
  }

  function shadingOn(shdEl) {
    if (!shdEl) return false;
    const fill = attr(shdEl, "fill");
    const val = attr(shdEl, "val");
    if (!fill || /^(auto|ffffff)$/i.test(fill)) return false;
    if (val === "nil" || val === "none") return false;
    return true;
  }

  function toggleValue(el) {
    if (!el) return null;
    const val = attr(el, "val");
    if (val === "") return true;
    return !/^(0|false|off|none|nil)$/i.test(val);
  }

  function directToggle(parent, name) {
    const els = childEls(parent, name);
    if (!els.length) return null;
    for (let i = 0; i < els.length; i++) {
      if (toggleValue(els[i]) === true) return true;
    }
    return false;
  }

  function highlightOn(el) {
    if (!el) return null;
    const val = attr(el, "val");
    if (!val) return null;
    return !/^(none|0|false|off)$/i.test(val);
  }

  function readStyles(xmlText) {
    const map = {};
    if (!xmlText) return map;
    const doc = parseXml(xmlText);
    if (!doc) return map;
    const styles = doc.getElementsByTagName("w:style");
    for (let i = 0; i < styles.length; i++) {
      const st = styles[i];
      const id = attr(st, "styleId");
      if (!id) continue;
      const nameEl = childEls(st, "name")[0];
      const basedEl = childEls(st, "basedOn")[0];
      const rPr = childEls(st, "rPr")[0];
      const pPr = childEls(st, "pPr")[0];
      const hlEl = childEls(rPr, "highlight")[0];
      const shdEl = childEls(rPr, "shd")[0];
      map[id] = {
        id,
        type: attr(st, "type"),
        name: nameEl ? attr(nameEl, "val") : "",
        basedOn: basedEl ? attr(basedEl, "val") : "",
        bold: directToggle(rPr, "b") === true,
        italic: directToggle(rPr, "i") === true,
        underline: directToggle(rPr, "u") === true,
        highlight: highlightOn(hlEl) === true,
        shaded: shadingOn(shdEl),
        outline: pPr ? attr(childEls(pPr, "outlineLvl")[0], "val") : "",
      };
    }
    return map;
  }

  function styleChain(styles, id) {
    const chain = [];
    const seen = {};
    let cur = id;
    while (cur && styles[cur] && !seen[cur]) {
      seen[cur] = true;
      chain.push(styles[cur]);
      cur = styles[cur].basedOn;
    }
    return chain;
  }

  function styleHas(styles, id, flag) {
    return styleChain(styles, id).some((s) => s[flag]);
  }

  function mapParagraphType(styleId, styleName) {
    const key = (styleId + " " + styleName).toLowerCase();
    if (/heading\s*1|pocket/.test(key)) return "pocket";
    if (/heading\s*2|\bhat\b/.test(key)) return "hat";
    if (/heading\s*3|\bblock\b/.test(key)) return "block";
    if (/heading\s*4|\btag\b/.test(key)) return "tag";
    if (/analytic/.test(key)) return "analytic";
    if (/undertag/.test(key)) return "undertag";
    if (/style13ptbold|\bcite\b/.test(key)) return "cite";
    if (/card\s*body|card\s*text|cardtext|cardbody|body\s*text|\bbody\b|\bcard\b|\bevidence\b|\bverbatim\b/.test(key)) return "body";
    return "plain";
  }

  function readText(run) {
    let out = "";
    for (let i = 0; i < run.childNodes.length; i++) {
      const n = run.childNodes[i];
      if (n.nodeType !== 1) continue;
      const name = n.localName || n.nodeName.replace(/^w:/, "");
      if (name === "t") out += n.textContent || "";
      else if (name === "tab") out += "\t";
      else if (name === "br" || name === "cr") out += "\n";
      else if (name === "noBreakHyphen") out += "-";
    }
    return out;
  }

  function runHtml(run, styles, pStyleId, pFormat) {
    const rPr = childEls(run, "rPr")[0];
    const rStyleEl = childEls(rPr, "rStyle")[0];
    const rStyleId = rStyleEl ? attr(rStyleEl, "val") : "";
    const rStyleKey = (rStyleId + " " + (styles[rStyleId] ? styles[rStyleId].name : "")).toLowerCase();
    const isCiteStyle = /style13ptbold|\bcite\b/.test(rStyleKey);
    const isUnderlineStyle = /styleunderline|\bunderline\b/.test(rStyleKey);
    const isHighlightStyle = /highlight|\bhl\b/.test(rStyleKey);
    const pStyle = styleChain(styles, pStyleId);
    const pName = pStyle.map((s) => s.name + " " + s.id).join(" ").toLowerCase();
    const heading = /heading|pocket|\bhat\b|\bblock\b|\btag\b|analytic|undertag/.test(pName);
    const pf = pFormat || {};

    let text = readText(run);
    if (!text) return "";
    const parts = text.split("\n");
    const html = parts.map(escapeHtml).join("<br>");

    let out = html;
    const cite = isCiteStyle;
    const runBold = directToggle(rPr, "b");
    const runItalic = directToggle(rPr, "i");
    const runUnderline = directToggle(rPr, "u");
    const hlEl = childEls(rPr, "highlight")[0];
    const shdEl = childEls(rPr, "shd")[0];
    const runHl = highlightOn(hlEl);
    const runShd = shdEl ? shadingOn(shdEl) : null;
    const bold = runBold !== null ? runBold : (pf.bold === true || styleHas(styles, rStyleId, "bold"));
    const em = runItalic !== null ? runItalic : (pf.italic === true || styleHas(styles, rStyleId, "italic"));
    const u = runUnderline !== null ? runUnderline : (
      pf.underline === true || isUnderlineStyle || styleHas(styles, rStyleId, "underline") || (pStyle.length && /underline/.test(pName))
    );
    let directMark;
    if (runHl !== null) directMark = runHl;
    else if (runShd !== null) directMark = !!runShd;
    else directMark = pf.highlight === true || pf.shaded === true;
    const styleMark = !heading && (
      styleHas(styles, rStyleId, "highlight") || styleHas(styles, rStyleId, "shaded") ||
      styleHas(styles, pStyleId, "highlight") || styleHas(styles, pStyleId, "shaded")
    );
    const mark = directMark || styleMark || (!heading && isHighlightStyle);

    if (bold && !heading) out = "<strong>" + out + "</strong>";
    if (em) out = "<em>" + out + "</em>";
    if (u) out = "<u>" + out + "</u>";
    if (mark) out = "<mark>" + out + "</mark>";
    if (cite && !heading) out = '<span class="cite-mark">' + out + "</span>";
    return out;
  }

  function runIsCite(run, styles) {
    const rPr = childEls(run, "rPr")[0];
    const rStyleEl = childEls(rPr, "rStyle")[0];
    const rStyleId = rStyleEl ? attr(rStyleEl, "val") : "";
    const rStyleKey = (rStyleId + " " + (styles[rStyleId] ? styles[rStyleId].name : "")).toLowerCase();
    return /style13ptbold|\bcite\b/.test(rStyleKey);
  }

  function runHasEvidenceFormat(run, styles) {
    const rPr = childEls(run, "rPr")[0];
    const rStyleEl = childEls(rPr, "rStyle")[0];
    const rStyleId = rStyleEl ? attr(rStyleEl, "val") : "";
    const rStyleKey = (rStyleId + " " + (styles[rStyleId] ? styles[rStyleId].name : "")).toLowerCase();
    if (/style13ptbold|\bcite\b/.test(rStyleKey)) return false;
    if (/styleunderline|\bunderline\b|emphasis|highlight|\bhl\b/.test(rStyleKey)) return true;
    if (styleHas(styles, rStyleId, "underline") || styleHas(styles, rStyleId, "highlight") || styleHas(styles, rStyleId, "shaded")) return true;
    if (directToggle(rPr, "u") === true) return true;
    if (highlightOn(childEls(rPr, "highlight")[0]) === true) return true;
    if (shadingOn(childEls(rPr, "shd")[0])) return true;
    return false;
  }

  function looksLikeCiteLine(text) {
    const s = String(text || "").trim();
    if (!s || s.length > 700) return false;
    if (/^[A-Z][A-Za-z'’.-]+(?:\s+[A-Z][A-Za-z'’.-]+){0,5}[\s,]+(?:19|20)?\d{2}\b/.test(s)) return true;
    if (/^[A-Z][A-Za-z'’.-]+(?:\s+[A-Z][A-Za-z'’.-]+){0,5}[\s,]+\d{1,2}[-/.]\d{1,2}(?:[-/.]\d{2,4})?/.test(s) && /\b(?:19|20)?\d{2}\b/.test(s)) return true;
    if (/https?:\/\//i.test(s) && /\b(?:19|20)?\d{2}\b/.test(s)) return true;
    return false;
  }

  function nextNonEmptyHasCite(paragraphs, start, styles) {
    for (let k = start + 1; k < paragraphs.length; k++) {
      const runs = getRuns(paragraphs[k]);
      const text = runs.map((r) => readText(r)).join("");
      if (!text.replace(/\u00a0/g, " ").trim()) continue;
      return runs.some((r) => runIsCite(r, styles));
    }
    return false;
  }

  function getRuns(paragraph) {
    const runs = [];
    const all = paragraph.getElementsByTagName("w:r");
    for (let i = 0; i < all.length; i++) runs.push(all[i]);
    return runs;
  }

  async function importDocx(arrayBuffer) {
    if (typeof JSZip === "undefined") throw new Error("The Word reader is not loaded.");
    let zip;
    try {
      zip = await JSZip.loadAsync(arrayBuffer);
    } catch (e) {
      throw new Error("This file is not a readable .docx document.");
    }
    const docFile = zip.file("word/document.xml");
    if (!docFile) throw new Error("This file is not a readable .docx document.");
    const docXml = await docFile.async("string");
    const doc = parseXml(docXml);
    if (!doc) throw new Error("This file is not a readable .docx document.");

    let styles = {};
    const stylesFile = zip.file("word/styles.xml");
    if (stylesFile) {
      try { styles = readStyles(await stylesFile.async("string")); } catch (e) { styles = {}; }
    }

    let title = "";
    const coreFile = zip.file("docProps/core.xml");
    if (coreFile) {
      try {
        const core = parseXml(await coreFile.async("string"));
        if (core) {
          const t = core.getElementsByTagName("dc:title")[0];
          if (t) title = (t.textContent || "").trim();
        }
      } catch (e) { /* ignore */ }
    }

    const paragraphs = doc.getElementsByTagName("w:p");
    const blocks = [];
    let lastCardType = "";
    for (let i = 0; i < paragraphs.length; i++) {
      const p = paragraphs[i];
      const pPr = childEls(p, "pPr")[0];
      const pStyleEl = childEls(pPr, "pStyle")[0];
      const pStyleId = pStyleEl ? attr(pStyleEl, "val") : "";
      const styleName = styles[pStyleId] ? styles[pStyleId].name : "";
      const runs = getRuns(p);
      const pRPr = childEls(pPr, "rPr")[0];
      const pFormat = {
        bold: directToggle(pRPr, "b"),
        italic: directToggle(pRPr, "i"),
        underline: directToggle(pRPr, "u"),
        highlight: highlightOn(childEls(pRPr, "highlight")[0]) === true,
        shaded: shadingOn(childEls(pRPr, "shd")[0]),
      };
      const runHtmls = runs.map((r) => runHtml(r, styles, pStyleId, pFormat));
      const plainText = runs.map((r) => readText(r)).join("");
      let type = mapParagraphType(pStyleId, styleName);
      const citeIdx = runs.findIndex((r) => runIsCite(r, styles));

      // Real OpenCaseList files often put the Cite and the first evidence paragraph
      // in one unstyled paragraph. Split at the first evidence-formatted run.
      if (type === "plain" && citeIdx >= 0) {
        let splitAt = -1;
        for (let j = citeIdx + 1; j < runs.length; j++) {
          if (runHasEvidenceFormat(runs[j], styles)) { splitAt = j; break; }
        }
        if (splitAt > 0) {
          const citeHtml = runHtmls.slice(0, splitAt).filter(Boolean).join("");
          const bodyHtml = runHtmls.slice(splitAt).filter(Boolean).join("");
          if (citeHtml.trim()) {
            blocks.push({ type: "cite", html: citeHtml });
            lastCardType = "cite";
          }
          if (bodyHtml.trim()) {
            blocks.push({ type: "body", html: bodyHtml });
            lastCardType = "body";
          }
          continue;
        }
      }

      const html = runHtmls.filter(Boolean).join("");
      const anyCite = runHtmls.some((h) => h && h.indexOf("cite-mark") !== -1);
      if (type === "plain" && anyCite) type = "cite";
      // Some OpenCaseList cites are plain or direct-bold text, not a Cite style.
      if (type === "plain" && lastCardType === "tag" && plainText.trim() && looksLikeCiteLine(plainText)) type = "cite";
      // A plain line between the Tag and the Cite is an analytic line, not evidence.
      if (type === "plain" && lastCardType === "tag" && !anyCite && !looksLikeCiteLine(plainText) && nextNonEmptyHasCite(paragraphs, i, styles)) type = "analytic";
      // Some OpenCaseList files use Normal or unstyled paragraphs for the evidence body.
      if (type === "plain" && html.trim() && ["tag", "cite", "body", "analytic"].includes(lastCardType)) type = "body";
      if (type === "plain" && !html.trim()) continue;
      blocks.push({ type, html });
      if (html.trim()) {
        if (type === "pocket" || type === "hat" || type === "block") lastCardType = type;
        else if (["tag", "cite", "body", "analytic", "undertag"].includes(type)) lastCardType = type;
      }
    }

    while (blocks.length && blocks[0].type === "plain" && !blocks[0].html) blocks.shift();
    while (blocks.length && blocks[blocks.length - 1].type === "plain" && !blocks[blocks.length - 1].html) blocks.pop();
    if (!blocks.length) blocks.push({ type: "plain", html: "" });

    return { title, blocks };
  }

  /* ---------------- Export ---------------- */

  const P_STYLES = {
    pocket: "Heading1",
    hat: "Heading2",
    block: "Heading3",
    tag: "Heading4",
    analytic: "Analytic",
    undertag: "Undertag",
    cite: "Cite",
    body: "CardBody",
  };

  function normalizeHex(value) {
    let s = String(value || "").trim();
    const rgb = s.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
    if (rgb) {
      return [rgb[1], rgb[2], rgb[3]]
        .map((n) => Math.max(0, Math.min(255, parseInt(n, 10) || 0)).toString(16).padStart(2, "0"))
        .join("").toUpperCase();
    }
    s = s.replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(s)) s = s.split("").map((c) => c + c).join("");
    if (/^[0-9a-f]{6}$/i.test(s)) return s.toUpperCase();
    return "";
  }

  function hexLuminance(hex) {
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function inlineToRuns(html, opts) {
    const tpl = document.createElement("template");
    tpl.innerHTML = html || "";
    let xml = "";
    const m = { bold: false, italic: false, underline: false, mark: false, cite: false };
    const hi = opts || {};
    const hlFill = hi.highlight || "00E5FF";
    const hlInk = hi.highlightText || (hexLuminance(hlFill) > 0.55 ? "071A21" : "FFFFFF");

    function walk(node, marks) {
      for (let i = 0; i < node.childNodes.length; i++) {
        const n = node.childNodes[i];
        if (n.nodeType === 3) {
          const text = n.nodeValue || "";
          if (!text) continue;
          const lines = text.split("\n");
          for (let li = 0; li < lines.length; li++) {
            if (li > 0) xml += "<w:r><w:br/></w:r>";
            if (!lines[li]) continue;
            let rPr = "";
            if (marks.cite) rPr += '<w:rStyle w:val="Style13ptBold"/>';
            if (marks.bold) rPr += "<w:b/>";
            if (marks.italic) rPr += '<w:i w:val="1"/>';
            if (marks.mark) rPr += '<w:color w:val="' + hlInk + '"/>';
            if (marks.underline) rPr += '<w:u w:val="single"/>';
            if (marks.mark) rPr += '<w:shd w:val="clear" w:color="auto" w:fill="' + hlFill + '"/>';
            xml += "<w:r>" + (rPr ? "<w:rPr>" + rPr + "</w:rPr>" : "") +
              '<w:t xml:space="preserve">' + escapeXml(lines[li]) + "</w:t></w:r>";
          }
        } else if (n.nodeType === 1) {
          const tag = n.tagName.toLowerCase();
          if (tag === "br") { xml += "<w:r><w:br/></w:r>"; continue; }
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
    walk(tpl.content, m);
    return xml;
  }

  function paragraphXml(block, opts) {
    const style = P_STYLES[block.type];
    let pPr = "";
    if (style) pPr = '<w:pPr><w:pStyle w:val="' + style + '"/></w:pPr>';
    const runs = inlineToRuns(block.html || "", opts);
    if (!runs) return pPr ? "<w:p>" + pPr + "</w:p>" : "<w:p/>";
    return "<w:p>" + pPr + runs + "</w:p>";
  }

  function stylesXml() {
    function pStyle(id, name, based, pPr, rPr, isDefault) {
      return '<w:style w:type="paragraph"' + (isDefault ? ' w:default="1"' : '') + ' w:styleId="' + id + '">' +
        '<w:name w:val="' + name + '"/>' + (based ? '<w:basedOn w:val="' + based + '"/>' : "") +
        "<w:qFormat/>" + (pPr ? "<w:pPr>" + pPr + "</w:pPr>" : "") + (rPr ? "<w:rPr>" + rPr + "</w:rPr>" : "") + "</w:style>";
    }
    function cStyle(id, name, rPr) {
      return '<w:style w:type="character" w:styleId="' + id + '"><w:name w:val="' + name + '"/>' + rPr + "</w:style>";
    }
    const sz = (n) => '<w:sz w:val="' + n + '"/><w:szCs w:val="' + n + '"/>';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      pStyle("Normal", "Normal", "", '<w:spacing w:after="120" w:line="300" w:lineRule="auto"/>', sz(24), true) +
      pStyle("Heading1", "heading 1", "Normal",
        '<w:keepNext/><w:pBdr>' +
        '<w:top w:val="single" w:sz="8" w:space="4" w:color="auto"/>' +
        '<w:left w:val="single" w:sz="8" w:space="6" w:color="auto"/>' +
        '<w:bottom w:val="single" w:sz="8" w:space="4" w:color="auto"/>' +
        '<w:right w:val="single" w:sz="8" w:space="6" w:color="auto"/></w:pBdr>' +
        '<w:spacing w:before="300" w:after="140" w:line="280" w:lineRule="auto"/>' +
        '<w:outlineLvl w:val="0"/>',
        "<w:b/><w:bCs/>" + sz(36)) +
      pStyle("Heading2", "heading 2", "Normal",
        '<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="auto"/></w:pBdr>' +
        '<w:spacing w:before="280" w:after="100" w:line="280" w:lineRule="auto"/>' +
        '<w:outlineLvl w:val="1"/>',
        "<w:b/><w:bCs/>" + sz(30)) +
      pStyle("Heading3", "heading 3", "Normal",
        '<w:keepNext/><w:spacing w:before="240" w:after="60" w:line="280" w:lineRule="auto"/>' +
        '<w:outlineLvl w:val="2"/>',
        "<w:b/><w:bCs/>" + sz(26)) +
      pStyle("Heading4", "heading 4", "Normal",
        '<w:keepNext/><w:pBdr><w:left w:val="single" w:sz="24" w:space="6" w:color="auto"/></w:pBdr>' +
        '<w:spacing w:before="200" w:after="60" w:line="280" w:lineRule="auto"/>' +
        '<w:outlineLvl w:val="3"/>',
        "<w:b/><w:bCs/>" + sz(24)) +
      pStyle("Cite", "Cite", "Normal",
        '<w:keepNext/><w:pBdr><w:left w:val="single" w:sz="4" w:space="6" w:color="auto"/></w:pBdr>' +
        '<w:spacing w:before="0" w:after="100" w:line="260" w:lineRule="auto"/>', sz(22)) +
      pStyle("CardBody", "Card Body", "Normal",
        '<w:spacing w:before="0" w:after="100" w:line="320" w:lineRule="auto"/>', sz(24)) +
      pStyle("Analytic", "Analytic", "Normal",
        '<w:keepNext/><w:pBdr><w:left w:val="single" w:sz="24" w:space="6" w:color="auto"/></w:pBdr>' +
        '<w:spacing w:before="220" w:after="60" w:line="300" w:lineRule="auto"/>',
        "<w:b/><w:bCs/>" + sz(24)) +
      pStyle("Undertag", "Undertag", "Normal",
        '<w:spacing w:before="0" w:after="100" w:line="280" w:lineRule="auto"/>',
        '<w:i/><w:iCs/>' + sz(22)) +
      cStyle("Style13ptBold", "Cite Mark", "<w:rPr><w:b/></w:rPr>") +
      cStyle("StyleUnderline", "Underline", '<w:rPr><w:u w:val="single"/></w:rPr>') +
      cStyle("Emphasis", "Emphasis", '<w:rPr><w:i/></w:rPr>') +
      "</w:styles>";
  }

  async function exportDocx(doc, opts) {
    if (typeof JSZip === "undefined") throw new Error("The Word writer is not loaded.");
    const title = (doc && doc.title) || "Untitled document";
    const blocks = (doc && doc.blocks) || [];
    const hlFill = normalizeHex(opts && opts.highlight) || "00E5FF";
    const hlInk = normalizeHex(opts && opts.highlightText) || (hexLuminance(hlFill) > 0.55 ? "071A21" : "FFFFFF");
    const runOpts = { highlight: hlFill, highlightText: hlInk };
    const paras = blocks.map((b) => paragraphXml(b, runOpts)).join("");
    const documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      "<w:body>" + (paras || "<w:p/>") +
      '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>' +
      "</w:body></w:document>";

    const contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      "</Types>";

    const rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
      "</Relationships>";

    const docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>' +
      "</Relationships>";

    const settingsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/>' +
      '<w:characterSpacingControl w:val="doNotCompress"/>' +
      '<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>' +
      "</w:settings>";

    const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    const core = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
      'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      "<dc:title>" + escapeXml(title) + "</dc:title><dc:creator>DebateDesk</dc:creator>" +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + now + "</dcterms:created>" +
      '<dcterms:modified xsi:type="dcterms:W3CDTF">' + now + "</dcterms:modified>" +
      "</cp:coreProperties>";

    const app = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">' +
      "<Application>DebateDesk</Application></Properties>";

    const zip = new JSZip();
    zip.file("[Content_Types].xml", contentTypes);
    zip.file("_rels/.rels", rootRels);
    zip.file("word/document.xml", documentXml);
    zip.file("word/styles.xml", stylesXml());
    zip.file("word/settings.xml", settingsXml);
    zip.file("word/_rels/document.xml.rels", docRels);
    zip.file("docProps/core.xml", core);
    zip.file("docProps/app.xml", app);

    return zip.generateAsync({ type: "blob", mimeType: DOCX_MIME, compression: "DEFLATE" });
  }

  window.DocxTool = {
    importDocx,
    exportDocx,
    DOCX_MIME,
    _internal: { escapeXml, paragraphXml, inlineToRuns, readStyles, mapParagraphType },
  };
})();

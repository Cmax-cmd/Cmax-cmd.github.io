// Copied from github.com/Cmax-cmd/n8n-snippets (commit b17ab50) for the sandbox on project-invoices.html. Change it there, then copy it again.
/**
 * cleanFileName(name, maxLength = 100) → a file name that is safe on Windows,
 * macOS, Linux and in Nextcloud / WebDAV.
 *
 * - decodes HTML entities that mail clients leave in attachment names (&amp; &#228;)
 * - normalises Unicode to NFC, so "ä" typed two ways becomes one character
 * - replaces characters Windows forbids  < > : " / \ | ? *  and control characters with _
 * - collapses whitespace, trims trailing dots and spaces (Windows drops them silently)
 * - shortens long names while keeping the extension
 */
function cleanFileName(name, maxLength = 100) {
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  let s = String(name ?? "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
      e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : +e.slice(1)) : entities[e.toLowerCase()] ?? m)
    .normalize("NFC")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
    .replace(/\s+/g, " ")
    .replace(/_+/g, "_")
    .trim()
    .replace(/[. ]+$/, "");
  if (!s || /^\.+$/.test(s)) s = "file";
  if (s.length > maxLength) {
    const ext = (s.match(/(\.[a-z0-9]{1,5})$/i) || [""])[0];
    s = s.slice(0, maxLength - ext.length).replace(/[. ]+$/, "") + ext;
  }
  return s;
}

if (typeof module !== "undefined") module.exports = { cleanFileName };

/* n8n Code node ("Run Once for Each Item"):
return { json: { ...$json, fileName: cleanFileName($json.fileName) } };
*/

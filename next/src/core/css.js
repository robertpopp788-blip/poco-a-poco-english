// Used by the build for `import "./x.css"` in lazily loaded modules.
export function addCss(text) { const s = document.createElement("style"); s.textContent = text; document.head.appendChild(s); }

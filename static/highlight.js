/**
 * Pure DOM Python syntax highlighter (zero innerHTML, zero external dependencies).
 * Produces <span class="tok-*"> elements safely via document.createElement + textContent.
 */

const PY_KEYWORDS = new Set([
  "and", "as", "assert", "async", "await", "break", "case", "class", "continue",
  "def", "del", "elif", "else", "except", "finally", "for", "from", "global",
  "if", "import", "in", "is", "lambda", "match", "nonlocal", "not", "or",
  "pass", "raise", "return", "try", "while", "with", "yield",
]);

const PY_CONSTANTS = new Set(["True", "False", "None", "self", "cls"]);

const PY_BUILTINS = new Set([
  "abs", "all", "any", "bool", "bytes", "callable", "chr", "dict", "divmod",
  "enumerate", "filter", "float", "frozenset", "getattr", "hasattr", "hash",
  "id", "int", "isinstance", "issubclass", "iter", "len", "list", "map", "max",
  "min", "next", "object", "ord", "pow", "print", "range", "repr", "reversed",
  "round", "set", "setattr", "slice", "sorted", "str", "sum", "super", "tuple",
  "type", "zip", "Exception", "ValueError", "TypeError", "KeyError",
  "IndexError", "RuntimeError", "NotImplementedError", "StopIteration",
  "Any", "Optional", "Union", "Callable", "Iterable", "Iterator", "Sequence",
  "Mapping", "NamedTuple", "deque", "defaultdict", "Counter", "heapq", "bisect",
]);

// Single-pass Python tokenizer regex (comments, triple/single strings, decorators, numbers, identifiers)
const PY_TOKEN_RE =
  /(#[^\n]*)|([fFrRbBuU]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(@[A-Za-z_][A-Za-z0-9_.]*)|(\b(?:0[xXbBoO][0-9a-fA-F_]+|\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?)\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

export function isPythonLanguage(language) {
  if (!language) return false;
  const low = String(language).trim().toLowerCase();
  return low === "py" || low === "python" || low === "python3" || low.includes("python");
}

function appendSpan(parent, className, text) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  parent.appendChild(span);
}

/**
 * Populate a <code> element with syntax-highlighted Python DOM nodes.
 * @param {HTMLElement} codeEl
 * @param {string} source
 */
export function renderHighlightedPython(codeEl, source) {
  codeEl.replaceChildren();
  let lastIndex = 0;
  let prevKeyword = "";
  let match;

  PY_TOKEN_RE.lastIndex = 0;
  while ((match = PY_TOKEN_RE.exec(source)) !== null) {
    if (match.index > lastIndex) {
      const gap = source.slice(lastIndex, match.index);
      codeEl.appendChild(document.createTextNode(gap));
      if (gap.trim()) prevKeyword = "";
    }

    if (match[1]) {
      appendSpan(codeEl, "tok-comment", match[1]);
      prevKeyword = "";
    } else if (match[2]) {
      appendSpan(codeEl, "tok-string", match[2]);
      prevKeyword = "";
    } else if (match[3]) {
      appendSpan(codeEl, "tok-decorator", match[3]);
      prevKeyword = "";
    } else if (match[4]) {
      appendSpan(codeEl, "tok-number", match[4]);
      prevKeyword = "";
    } else if (match[5]) {
      const word = match[5];
      if (prevKeyword === "def") {
        appendSpan(codeEl, "tok-function", word);
        prevKeyword = "";
      } else if (prevKeyword === "class") {
        appendSpan(codeEl, "tok-class", word);
        prevKeyword = "";
      } else if (PY_KEYWORDS.has(word)) {
        appendSpan(codeEl, "tok-keyword", word);
        prevKeyword = word === "def" || word === "class" ? word : "";
      } else if (PY_CONSTANTS.has(word)) {
        appendSpan(codeEl, "tok-constant", word);
        prevKeyword = "";
      } else if (PY_BUILTINS.has(word)) {
        appendSpan(codeEl, "tok-builtin", word);
        prevKeyword = "";
      } else {
        codeEl.appendChild(document.createTextNode(word));
        prevKeyword = "";
      }
    }

    lastIndex = PY_TOKEN_RE.lastIndex;
  }

  if (lastIndex < source.length) {
    codeEl.appendChild(document.createTextNode(source.slice(lastIndex)));
  }
}

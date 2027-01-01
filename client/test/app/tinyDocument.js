// The few parts of a browser page that React needs to draw into, so that a test needs no package for it

class TinyNode {
  childNodes = [];
  parentNode = null;
  style = { setProperty() {} };
  ownerDocument = globalThis.document;
  namespaceURI = "http://www.w3.org/1999/xhtml";

  constructor(nodeType, name, text = "") {
    this.nodeType = nodeType;
    this.nodeName = name;
    this.tagName = name;
    this.nodeValue = text;
  }

  addEventListener() {}
  removeEventListener() {}
  setAttribute() {}
  removeAttribute() {}

  appendChild(child) {
    return this.insertBefore(child, null);
  }

  insertBefore(child, next) {
    child.parentNode?.removeChild(child);
    child.parentNode = this;
    const place = next ? this.childNodes.indexOf(next) : this.childNodes.length;
    this.childNodes = this.childNodes.toSpliced(place, 0, child);
    return child;
  }

  removeChild(child) {
    this.childNodes = this.childNodes.filter((node) => node !== child);
    child.parentNode = null;
    return child;
  }

  set textContent(text) {
    this.childNodes = text ? [new TinyNode(3, "#text", text)] : [];
  }

  // What a person sees. React hides a page with display: none
  get visibleText() {
    if (this.style.display === "none") return "";
    return this.nodeValue + this.childNodes.map((node) => node.visibleText).join("");
  }
}

// Gives the element that React draws into
export function createTinyDocument() {
  globalThis.window = { HTMLIFrameElement: class {}, addEventListener() {}, removeEventListener() {} };
  globalThis.document = new TinyNode(9, "#document");
  document.createElement = (name) => new TinyNode(1, name.toUpperCase());
  document.createTextNode = (text) => new TinyNode(3, "#text", text);
  return document.createElement("div");
}

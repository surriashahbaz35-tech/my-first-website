/* ---------- Data structures (port of Contact.java, ContactBST.java) ---------- */
class Contact {
  constructor(name, phone, email) { this.name = name; this.phone = phone; this.email = email; }
}
class Node {
  constructor(contact) { this.data = contact; this.left = null; this.right = null; }
}
class ContactBST {
  constructor() { this.root = null; }

  // Manual, case-insensitive A-Z comparison (same logic as the Java version)
  compareNames(a, b) {
    let i = 0;
    while (i < a.length && i < b.length) {
      let c1 = a.charCodeAt(i), c2 = b.charCodeAt(i);
      if (c1 >= 65 && c1 <= 90) c1 += 32;
      if (c2 >= 65 && c2 <= 90) c2 += 32;
      if (c1 < c2) return -1;
      if (c1 > c2) return 1;
      i++;
    }
    if (a.length < b.length) return -1;
    if (a.length > b.length) return 1;
    return 0;
  }

  addContact(contact) {
    if (!contact) return false;
    if (this.searchContact(contact.name) !== null) return false;
    this.root = this._insert(this.root, contact);
    return true;
  }
  _insert(cur, contact) {
    if (cur === null) return new Node(contact);
    const r = this.compareNames(contact.name, cur.data.name);
    if (r < 0) cur.left = this._insert(cur.left, contact);
    else if (r > 0) cur.right = this._insert(cur.right, contact);
    return cur;
  }

  searchContact(name) {
    let cur = this.root;
    while (cur !== null) {
      const r = this.compareNames(name, cur.data.name);
      if (r === 0) return cur.data;
      cur = r < 0 ? cur.left : cur.right;
    }
    return null;
  }
  // Extra: the nodes visited while searching, used to draw the path
  searchPath(name) {
    const path = []; let cur = this.root, found = false;
    while (cur !== null) {
      path.push(cur.data.name);
      const r = this.compareNames(name, cur.data.name);
      if (r === 0) { found = true; break; }
      cur = r < 0 ? cur.left : cur.right;
    }
    return { path, found };
  }

  updateContact(oldName, newName, phone, email) {
    if (this.searchContact(oldName) === null) return false;
    if (this.searchContact(newName) !== null && this.compareNames(oldName, newName) !== 0) return false;
    this.deleteContact(oldName);
    this.addContact(new Contact(newName, phone, email));
    return true;
  }

  deleteContact(name) {
    if (this.searchContact(name) === null) return false;
    this.root = this._delete(this.root, name);
    return true;
  }
  _delete(cur, name) {
    if (cur === null) return null;
    const r = this.compareNames(name, cur.data.name);
    if (r < 0) cur.left = this._delete(cur.left, name);
    else if (r > 0) cur.right = this._delete(cur.right, name);
    else {
      if (cur.left === null && cur.right === null) return null;
      if (cur.left === null) return cur.right;
      if (cur.right === null) return cur.left;
      const succ = this._findMinNode(cur.right);
      cur.data = succ.data;
      cur.right = this._delete(cur.right, succ.data.name);
    }
    return cur;
  }
  _findMinNode(cur) {
    if (cur === null) return null;
    while (cur.left !== null) cur = cur.left;
    return cur;
  }

  findMinimum() { const n = this._findMinNode(this.root); return n ? n.data : null; }
  findMaximum() {
    let cur = this.root; if (cur === null) return null;
    while (cur.right !== null) cur = cur.right;
    return cur.data;
  }
  findSuccessor(name) {
    let cur = this.root, succ = null;
    while (cur !== null) {
      if (this.compareNames(name, cur.data.name) < 0) { succ = cur; cur = cur.left; }
      else cur = cur.right;
    }
    return succ ? succ.data : null;
  }
  findPredecessor(name) {
    let cur = this.root, pred = null;
    while (cur !== null) {
      if (this.compareNames(name, cur.data.name) > 0) { pred = cur; cur = cur.right; }
      else cur = cur.left;
    }
    return pred ? pred.data : null;
  }
  totalContacts() { return this._count(this.root); }
  _count(n) { return n === null ? 0 : 1 + this._count(n.left) + this._count(n.right); }
  treeHeight() { return this._height(this.root); }
  _height(n) { return n === null ? 0 : Math.max(this._height(n.left), this._height(n.right)) + 1; }
  isEmpty() { return this.root === null; }

  // Extra: in-order list (alphabetical) for display and saving
  inOrder() {
    const out = [];
    const walk = n => { if (!n) return; walk(n.left); out.push(n.data); walk(n.right); };
    walk(this.root);
    return out;
  }
  // Extra: pre-order so a saved list rebuilds the exact same tree shape
  preOrder() {
    const out = [];
    const walk = n => { if (!n) return; out.push(n.data); walk(n.left); walk(n.right); };
    walk(this.root);
    return out;
  }
}

/* ---------- App state ---------- */
const bst = new ContactBST();
const KEY = "contactBST.v1";
const SAMPLE = [
  ["Hamza Qureshi", "+92 321 5550142", "hamza.qureshi@example.com"],
  ["Ayesha Khan", "+92 300 5550178", "ayesha.khan@example.com"],
  ["Sana Malik", "+92 333 5550119", "sana.malik@example.com"],
  ["Bilal Ahmed", "+92 345 5550163", "bilal.ahmed@example.com"],
  ["Zainab Hussain", "+92 312 5550127", "zainab.hussain@example.com"],
  ["Usman Raza", "+92 302 5550186", "usman.raza@example.com"],
  ["Fatima Noor", "+92 315 5550154", "fatima.noor@example.com"],
  ["Omar Farooq", "+92 336 5550131", "omar.farooq@example.com"],
  ["Rabia Iqbal", "+92 301 5550195", "rabia.iqbal@example.com"]
];
let editing = null;      // old name while updating
let highlight = null;    // matched name
let pathNames = [];      // names on search path
let armed = null;        // name of the contact awaiting delete confirmation
let armTimer = null;

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const same = (a, b) => bst.compareNames(a, b) === 0;

function save() { try { localStorage.setItem(KEY, JSON.stringify(bst.preOrder())); } catch (e) {} }
function load() {
  let data = null;
  try { const raw = localStorage.getItem(KEY); if (raw) data = JSON.parse(raw); } catch (e) {}
  if (!Array.isArray(data)) data = SAMPLE.map(([n, p, e]) => ({ name: n, phone: p, email: e }));
  data.forEach(c => { if (c && typeof c.name === "string") bst.addContact(new Contact(c.name, c.phone || "", c.email || "")); });
}

let toastTimer;
function toast(msg, bad) {
  const t = $("toast"); t.textContent = msg; t.className = "toast show" + (bad ? " bad" : "");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- Rendering ---------- */
function initials(name) {
  const p = name.trim().split(/\s+/);
  return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}

function renderStats() {
  $("sTotal").textContent = bst.totalContacts();
  $("sHeight").textContent = bst.treeHeight();
  const mn = bst.findMinimum(), mx = bst.findMaximum();
  $("sMin").textContent = mn ? mn.name : "–";
  $("sMax").textContent = mx ? mx.name : "–";
}

function renderList() {
  const q = $("filter").value.trim().toLowerCase();
  const all = bst.inOrder();
  const items = q ? all.filter(c => (c.name + " " + c.phone + " " + c.email).toLowerCase().includes(q)) : all;
  const list = $("list"); list.textContent = "";
  $("countHint").textContent = q ? items.length + " of " + all.length + " shown" : "in-order (A–Z)";
  if (!items.length) {
    list.appendChild(el("div", "empty", all.length ? "No contacts match this filter." : "No contacts yet. Add the first one with the form."));
    return;
  }
  const rootName = bst.root ? bst.root.data.name : null;
  items.forEach(c => {
    const row = el("div", "contact" + (highlight && same(c.name, highlight) ? " hit" : ""));
    row.appendChild(el("div", "avatar", initials(c.name)));
    const info = el("div", "info");
    const n = el("div", "n", c.name);
    if (rootName && same(c.name, rootName)) { const b = el("span", "badges"); b.appendChild(el("span", "badge", "root")); n.appendChild(b); }
    info.appendChild(n);
    const d = el("div", "d");
    d.appendChild(el("span", "", c.phone || "no phone"));
    d.appendChild(el("span", "", c.email || "no email"));
    info.appendChild(d);
    row.appendChild(info);
    const acts = el("div", "acts");
    const ed = el("button", "btn sm", "Edit"); ed.type = "button"; ed.onclick = () => startEdit(c);
    const del = el("button", "btn sm danger" + (armed && same(armed, c.name) ? " armed" : ""), armed && same(armed, c.name) ? "Confirm delete" : "Delete");
    del.type = "button"; del.onclick = () => onDelete(c);
    acts.append(ed, del); row.appendChild(acts);
    list.appendChild(row);
  });
}

const NS = "http://www.w3.org/2000/svg";
function renderTree() {
  const svg = $("tree"); svg.textContent = "";
  if (!bst.root) { svg.setAttribute("width", 300); svg.setAttribute("height", 80);
    const t = document.createElementNS(NS, "text"); t.setAttribute("x", 150); t.setAttribute("y", 44); t.setAttribute("text-anchor", "middle");
    t.setAttribute("fill", "var(--muted)"); t.setAttribute("font-size", "13"); t.textContent = "The tree is empty."; svg.appendChild(t); return; }
  const W = 112, H = 70, NW = 100, NH = 34, PAD = 20;
  let idx = 0; const pos = new Map(); let maxD = 0;
  (function place(n, d) {
    if (!n) return; place(n.left, d + 1);
    pos.set(n, { x: PAD + idx * W + NW / 2, y: PAD + d * H + NH / 2 }); idx++; maxD = Math.max(maxD, d);
    place(n.right, d + 1);
  })(bst.root, 0);
  svg.setAttribute("width", PAD * 2 + idx * W - (W - NW));
  svg.setAttribute("height", PAD * 2 + maxD * H + NH);
  const onPath = n => pathNames.some(p => same(p, n.data.name));
  const edges = document.createElementNS(NS, "g"); const nodes = document.createElementNS(NS, "g");
  svg.append(edges, nodes);
  (function draw(n) {
    if (!n) return;
    const p = pos.get(n);
    [n.left, n.right].forEach(ch => {
      if (!ch) return; const c = pos.get(ch);
      const path = document.createElementNS(NS, "path");
      const my = (p.y + c.y) / 2;
      path.setAttribute("d", `M${p.x} ${p.y + NH / 2} C${p.x} ${my} ${c.x} ${my} ${c.x} ${c.y - NH / 2}`);
      path.setAttribute("class", "edge" + (onPath(n) && onPath(ch) ? " path" : ""));
      edges.appendChild(path);
    });
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "node" + (n === bst.root ? " root" : "") + (onPath(n) ? " path" : "") + (highlight && same(n.data.name, highlight) ? " hit" : ""));
    g.setAttribute("transform", `translate(${p.x - NW / 2} ${p.y - NH / 2})`);
    const r = document.createElementNS(NS, "rect"); r.setAttribute("width", NW); r.setAttribute("height", NH); r.setAttribute("rx", 8);
    const t = document.createElementNS(NS, "text"); t.setAttribute("x", NW / 2); t.setAttribute("y", NH / 2);
    const nm = n.data.name; t.textContent = nm.length > 14 ? nm.slice(0, 13) + "…" : nm;
    const title = document.createElementNS(NS, "title"); title.textContent = nm;
    g.append(r, t, title);
    g.addEventListener("click", () => { $("qName").value = nm; runLookup("search"); });
    nodes.appendChild(g);
    draw(n.left); draw(n.right);
  })(bst.root);
}

function renderAll() { renderStats(); renderList(); renderTree(); }

/* ---------- Actions ---------- */
function clearMarks() { highlight = null; pathNames = []; }

function startEdit(c) {
  editing = c.name;
  $("fName").value = c.name; $("fPhone").value = c.phone; $("fEmail").value = c.email;
  $("formTitle").textContent = "Update contact"; $("modeTag").textContent = "UPDATE"; $("modeTag").className = "mode upd";
  $("submitBtn").textContent = "Save changes"; $("cancelBtn").hidden = false; $("formErr").textContent = "";
  $("fName").focus(); $("fName").scrollIntoView({ block: "center", behavior: "smooth" });
}
function endEdit() {
  editing = null; $("form").reset();
  $("formTitle").textContent = "Add contact"; $("modeTag").textContent = "ADD"; $("modeTag").className = "mode";
  $("submitBtn").textContent = "Add contact"; $("cancelBtn").hidden = true; $("formErr").textContent = "";
}

function validate(name, phone, email) {
  if (!name) return "Enter a name.";
  if (phone && !/^[+()\d][\d\s\-()]{5,}$/.test(phone)) return "Phone should contain digits, spaces, + or dashes.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email like name@example.com.";
  return "";
}

$("form").addEventListener("submit", ev => {
  ev.preventDefault();
  const name = $("fName").value.trim().replace(/\s+/g, " "), phone = $("fPhone").value.trim(), email = $("fEmail").value.trim();
  const err = validate(name, phone, email);
  if (err) { $("formErr").textContent = err; return; }
  $("formErr").textContent = "";
  clearMarks();
  if (editing !== null) {
    if (!bst.updateContact(editing, name, phone, email)) { $("formErr").textContent = "Another contact already uses that name."; return; }
    toast("Updated " + name); highlight = name; endEdit();
  } else {
    if (!bst.addContact(new Contact(name, phone, email))) { $("formErr").textContent = "A contact with this name already exists."; return; }
    toast("Added " + name); highlight = name; pathNames = bst.searchPath(name).path; $("form").reset();
  }
  save(); renderAll();
});
$("cancelBtn").addEventListener("click", endEdit);

function onDelete(c) {
  if (armed && same(armed, c.name)) {
    clearTimeout(armTimer); armed = null; clearMarks();
    if (editing && same(editing, c.name)) endEdit();
    bst.deleteContact(c.name); save(); toast("Deleted " + c.name); renderAll();
  } else {
    armed = c.name; clearTimeout(armTimer);
    armTimer = setTimeout(() => { armed = null; renderList(); }, 3000);
    renderList();
  }
}

function showResult(html, found) {
  const r = $("result"); r.className = "result" + (found ? " found" : ""); r.textContent = "";
  html.forEach(x => r.appendChild(x));
}
function contactBlock(c, label, meta) {
  const frag = [];
  frag.push(el("div", "", label));
  frag.push(el("b", "", c.name));
  frag.push(el("div", "", (c.phone || "no phone") + "  ·  " + (c.email || "no email")));
  if (meta) frag.push(el("div", "meta", meta));
  return frag;
}
function runLookup(act) {
  const name = $("qName").value.trim().replace(/\s+/g, " ");
  if (!name) { showResult([el("div", "", "Type a name first.")], false); return; }
  const sp = bst.searchPath(name);
  pathNames = sp.path; highlight = null;
  const steps = sp.path.length + (sp.path.length === 1 ? " comparison" : " comparisons");
  if (act === "search") {
    if (sp.found) { const c = bst.searchContact(name); highlight = c.name; showResult(contactBlock(c, "Found", steps + " from the root"), true); }
    else showResult([el("div", "", "No contact named “" + name + "”. Checked " + steps + ".")], false);
  } else {
    const c = act === "succ" ? bst.findSuccessor(name) : bst.findPredecessor(name);
    const label = act === "succ" ? "Next name after “" + name + "”" : "Previous name before “" + name + "”";
    if (c) { highlight = c.name; showResult(contactBlock(c, label, "Works even if the name is not in the book"), true); }
    else showResult([el("div", "", act === "succ" ? "No contact comes after “" + name + "”." : "No contact comes before “" + name + "”.")], false);
  }
  renderAll();
}
$("lookupForm").addEventListener("submit", ev => { ev.preventDefault(); runLookup("search"); });
document.querySelector('[data-act="succ"]').addEventListener("click", () => runLookup("succ"));
document.querySelector('[data-act="pred"]').addEventListener("click", () => runLookup("pred"));
$("filter").addEventListener("input", renderList);

/* ---------- Theme ---------- */
$("themeBtn").addEventListener("click", () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
});

load(); renderAll();

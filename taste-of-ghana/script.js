// ===== EDIT YOUR SETTINGS HERE =====
const WHATSAPP = "233508183359";
const SHEET_URL = ""; // paste your Apps Script Web App URL (ends in /exec)
const SOCIALS = { Instagram: "", Facebook: "", TikTok: "" }; // blank ones are hidden
const MENU = [ // change prices here (numbers only)
  { id:"jollof",  name:"Ghana Jollof", price:45, text:"Smoky tomato rice, richly spiced." },
  { id:"waakye",  name:"Waakye Special", price:40, text:"Rice and beans with the trimmings and shito." },
  { id:"chicken", name:"Grilled Chicken with Fried Yam", price:55, text:"Charred chicken, golden yam and pepper sauce." },
  { id:"fufu",    name:"Fufu and Light Soup", price:60, text:"Soft pounded fufu in a peppery tomato broth." },
  { id:"banku",   name:"Banku and Grilled Tilapia", price:75, text:"Whole tilapia, banku and fresh ground pepper." },
  { id:"redred",  name:"Red Red", price:38, text:"Bean stew in palm oil with sweet fried plantain." }
];
// ===================================
const $ = s => document.querySelector(s);
const money = n => "GH₵" + n;
let basket = {};
try { basket = JSON.parse(localStorage.getItem("basket")) || {}; } catch (e) {}
let lastOrder = { key:"", ref:"" };

$("#cards").innerHTML = MENU.map(m => `<article class="card">
  <figure class="photo"><img src="images/${m.id}.jpg" alt="${m.name}"></figure>
  <div><h3>${m.name}</h3><p>${m.text}</p><p class="price">${money(m.price)}</p>
  <button class="btn green" data-add="${m.id}">Add to Order</button></div></article>`).join("");

// Show a helpful label when a photo file is missing
document.querySelectorAll(".photo img").forEach(img => {
  const missing = () => img.replaceWith("Add your photo: " + img.getAttribute("src"));
  if (img.complete && !img.naturalWidth) missing(); else img.onerror = missing;
});

const items = () => MENU.filter(m => basket[m.id] > 0).map(m => ({ ...m, qty: basket[m.id] }));
const total = () => items().reduce((sum, i) => sum + i.price * i.qty, 0);

function render() {
  $("#basket").innerHTML = items().map(i => `<li><span>${i.name}<br>${money(i.price)} × ${i.qty} = ${money(i.price * i.qty)}</span>
    <button data-less="${i.id}" aria-label="One less ${i.name}">−</button><b>${i.qty}</b>
    <button data-add="${i.id}" aria-label="One more ${i.name}">+</button>
    <button data-remove="${i.id}">Remove</button></li>`).join("") || "<li>Your basket is empty. Add a meal from the menu.</li>";
  $("#total").textContent = money(total());
  $("#count").textContent = items().reduce((s, i) => s + i.qty, 0);
  try { localStorage.setItem("basket", JSON.stringify(basket)); } catch (e) {}
}

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const { add, less, remove } = b.dataset;
  if (add) basket[add] = Math.min((basket[add] || 0) + 1, 50);
  if (less) basket[less] -= 1;
  if (remove) delete basket[remove];
  if (add || less || remove) render();
  if (add && b.closest(".card")) { b.textContent = "Added ✓"; setTimeout(() => b.textContent = "Add to Order", 1200); }
});

const form = $("#form"), status = $("#status");
const join = $("#join"), joined = $("#joined");
const validPhone = p => /^\+?\d{9,15}$/.test(p.replace(/[\s()-]/g, ""));
let profile = null;
try { profile = JSON.parse(localStorage.getItem("profile")); } catch (e) {}

function fill() {
  if (!profile) return;
  for (const k of ["name", "phone", "address"]) join[k].value = form[k].value = profile[k];
  join.whatsapp.value = profile.whatsapp || "";
}
fill();

async function save(data) {
  const res = await fetch(SHEET_URL, { method:"POST", headers:{ "Content-Type":"text/plain;charset=utf-8" }, body:JSON.stringify(data), signal:AbortSignal.timeout(15000) });
  if (!(await res.json()).ok) throw new Error();
}

join.onsubmit = async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(join));
  for (const k in d) d[k] = d[k].trim();
  if (!d.name || !validPhone(d.phone) || !validPhone(d.whatsapp) || !d.address) { joined.textContent = "Enter your name, valid phone and WhatsApp numbers, and your location."; return; }
  profile = d;
  try { localStorage.setItem("profile", JSON.stringify(d)); } catch (err) {}
  fill();
  joined.textContent = "Signing you up…";
  try {
    if (!SHEET_URL) throw new Error();
    await save({ kind:"signup", ...d });
    joined.textContent = "You are signed up. Choose your meals, then select Every week at checkout.";
  } catch (err) {
    const text = `Please sign me up.\nName: ${d.name}\nPhone: ${d.phone}\nWhatsApp: ${d.whatsapp}\nLocation: ${d.address}`;
    joined.innerHTML = `We could not record your sign-up online. <a target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}">Send it to us on WhatsApp</a>.`;
  }
};

$("#forget").onclick = () => {
  profile = null;
  try { localStorage.removeItem("profile"); } catch (e) {}
  join.reset(); form.reset(); update();
  joined.textContent = "Your details were removed from this device. Message us to remove them from our records.";
};
function update() {
  form.address.closest("label").hidden = form.type.value === "Pickup";
  form.day.closest("label").hidden = form.frequency.value !== "Every week";
}
form.onchange = update;

form.onsubmit = async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  for (const k in d) d[k] = d[k].trim();
  if (d.frequency !== "Every week") d.day = "";
  if (d.type === "Pickup") d.address = "Pickup";
  const error = !items().length ? "Add at least one meal to your basket."
    : !d.name ? "Enter your full name."
    : !validPhone(d.phone) ? "Enter a valid phone number, e.g. 024 123 4567."
    : d.day && !profile ? "Sign up first to place a weekly order. Your basket will stay."
    : !d.address ? "Enter your delivery address or location." : "";
  if (error) { status.textContent = error; return; }

  const key = JSON.stringify([d, basket]); // same order keeps the same reference
  if (key !== lastOrder.key) lastOrder = { key, ref: "TG-" + Date.now().toString(36).toUpperCase() };
  const order = { ...d, ref: lastOrder.ref, total: total(), items: items().map(i => ({ name:i.name, qty:i.qty })) };

  const message = [`*New order ${order.ref}*`, `Name: ${d.name}`, `Phone: ${d.phone}`, `Order type: ${d.type}`,
    `Location: ${d.address}`, `Frequency: ${d.day ? "Every " + d.day : "One time"}`, "", ...items().map(i => `${i.qty} x ${i.name} (${money(i.price * i.qty)})`), "",
    `*Total: ${money(order.total)}*`, `Instructions: ${d.notes || "None"}`].join("\n");
  const link = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  const win = window.open(link, "_blank"); // opened straight away so it is not blocked
  if (win) win.opener = null;

  status.innerHTML = `<p>Order ${order.ref} is ready. <b>Press Send in WhatsApp to place it.</b></p><p><a href="${link}" target="_blank" rel="noopener">Open WhatsApp</a></p><p id="saved"></p>`;
  if (!SHEET_URL) return;
  $("#send").disabled = true;
  $("#saved").textContent = "Recording your order…";
  try {
    const res = await fetch(SHEET_URL, { method:"POST", headers:{ "Content-Type":"text/plain;charset=utf-8" }, body:JSON.stringify(order), signal:AbortSignal.timeout(15000) });
    if (!(await res.json()).ok) throw new Error();
    $("#saved").textContent = "Your order was recorded.";
  } catch (err) {
    $("#saved").textContent = "We could not confirm your order was recorded. Please still send the WhatsApp message.";
  }
  $("#send").disabled = false;
};

document.querySelectorAll("[data-wa]").forEach(a => { a.href = "https://wa.me/" + WHATSAPP; a.target = "_blank"; a.rel = "noopener"; });
$("#socials").innerHTML = Object.entries(SOCIALS).filter(([, url]) => url).map(([n, url]) => `<a href="${url}" target="_blank" rel="noopener">${n}</a>`).join("");
$("#year").textContent = new Date().getFullYear();
render();

// Welcome animation: plays when the section scrolls into view
const welcome = $("#welcome");
function play() {
  welcome.classList.remove("play");
  void welcome.offsetWidth; // restarts the animation
  welcome.classList.add("play");
}
new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) play(); else welcome.classList.remove("play", "force");
}, { threshold: 0.2 }).observe(welcome);
// The button plays it even when the computer has animations turned off
$("#replay").onclick = () => { welcome.classList.add("force"); play(); };
// Uses images/cook-chef.jpg instead, if you add a real photo of yourself in cook's clothes
const chefPhoto = new Image();
chefPhoto.onload = () => $("#chef").src = chefPhoto.src;
chefPhoto.src = "images/cook-chef.jpg";


// Reveal page sections and food cards gently as visitors scroll.
// Content remains visible if IntersectionObserver is unavailable.
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealTargets = document.querySelectorAll("main section, .card, footer");
  revealTargets.forEach(el => el.classList.add("reveal-on-scroll"));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealTargets.forEach(el => revealObserver.observe(el));
} else {
  document.querySelectorAll("main section, .card, footer").forEach(el => el.classList.add("is-visible"));
}

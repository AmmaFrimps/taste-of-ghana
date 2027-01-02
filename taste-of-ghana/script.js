// ===== TASTE OF GHANA SETTINGS =====
const WHATSAPP = "233508183359";
const SHEET_URL = ""; // Add your Google Apps Script Web App URL ending in /exec
const SOCIALS = { Instagram: "", Facebook: "", TikTok: "" };
const MENU = [
  { id:"jollof", name:"Ghana Jollof", price:45, text:"Smoky tomato rice, richly spiced." },
  { id:"waakye", name:"Waakye Special", price:40, text:"Rice and beans with the trimmings and shito." },
  { id:"chicken", name:"Grilled Chicken with Fried Yam", price:55, text:"Charred chicken, golden yam and pepper sauce." },
  { id:"fufu", name:"Fufu and Light Soup", price:60, text:"Soft pounded fufu in a peppery tomato broth." },
  { id:"banku", name:"Banku and Grilled Tilapia", price:75, text:"Whole tilapia, banku and fresh ground pepper." },
  { id:"redred", name:"Red Red", price:38, text:"Bean stew in palm oil with sweet fried plantain." }
];

// Ghana public holidays for 2027: dates of observance.
// Update this list when the Ministry of the Interior announces new dates each year.
// Eid-ul-Fitr, Shaqq Day and Eid-ul-Adha are intentionally not guessed; add their
// confirmed dates here when officially announced.
const GHANA_PUBLIC_HOLIDAYS = {
  "2027-01-01": "New Year's Day",
  "2027-01-07": "Constitution Day",
  "2027-01-08": "Constitution Day (observed)",
  "2027-03-08": "Independence Day (observed)",
  "2027-03-26": "Good Friday",
  "2027-03-29": "Easter Monday",
  "2027-05-03": "May Day (observed)",
  "2027-07-02": "Republic Day (observed)",
  "2027-09-24": "Founder's Day (observed)",
  "2027-12-03": "Farmers' Day",
  "2027-12-24": "Christmas Day (observed)",
  "2027-12-27": "Boxing Day (observed)"
};

const $ = s => document.querySelector(s);
const money = n => "GH₵" + n;
let basket = {};
try { basket = JSON.parse(localStorage.getItem("basket")) || {}; } catch (e) {}
const weeklyForm = $("#weekly-form");
const weeklyStatus = $("#weekly-status");
const weekStart = $("#week-start");
const weeklyDays = $("#weekly-days");
const validPhone = p => /^\+?\d{9,15}$/.test((p || "").replace(/[\s()-]/g, ""));

$("#cards").innerHTML = MENU.map(m => `<article class="card">
  <figure class="photo"><img src="images/${m.id}.jpg" alt="${m.name}"></figure>
  <div><h3>${m.name}</h3><p>${m.text}</p><p class="price">${money(m.price)}</p>
  <button class="btn green" data-add="${m.id}">Add to Order</button></div></article>`).join("");

document.querySelectorAll(".photo img").forEach(img => {
  const missing = () => img.replaceWith("Add your photo: " + img.getAttribute("src"));
  if (img.complete && !img.naturalWidth) missing(); else img.onerror = missing;
});

const items = () => MENU.filter(m => basket[m.id] > 0).map(m => ({ ...m, qty: basket[m.id] }));
const total = () => items().reduce((sum, i) => sum + i.price * i.qty, 0);

function renderBasket() {
  $("#basket").innerHTML = items().map(i => `<li><span>${i.name}<br>${money(i.price)} × ${i.qty} = ${money(i.price * i.qty)}</span>
    <button type="button" data-less="${i.id}" aria-label="One less ${i.name}">−</button><b>${i.qty}</b>
    <button type="button" data-add="${i.id}" aria-label="One more ${i.name}">+</button>
    <button type="button" data-remove="${i.id}">Remove</button></li>`).join("") || "<li>Your menu basket is empty. You can still choose meals in the weekly planner.</li>";
  $("#total").textContent = money(total());
  $("#count").textContent = items().reduce((s, i) => s + i.qty, 0);
  try { localStorage.setItem("basket", JSON.stringify(basket)); } catch (e) {}
}

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const { add, less, remove } = b.dataset;
  if (add) basket[add] = Math.min((basket[add] || 0) + 1, 50);
  if (less) basket[less] = Math.max((basket[less] || 0) - 1, 0);
  if (remove) delete basket[remove];
  if (add || less || remove) renderBasket();
  if (add && b.closest(".card")) {
    b.textContent = "Added ✓";
    setTimeout(() => b.textContent = "Add to Order", 1200);
  }
});

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function localDateFromInput(value) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}
function displayDate(date) {
  return date.toLocaleDateString("en-GH", { weekday:"long", day:"numeric", month:"long", year:"numeric" });
}
function renderWeek() {
  weeklyDays.innerHTML = "";
  weeklyStatus.textContent = "";
  if (!weekStart.value) {
    weeklyDays.innerHTML = "<p>Select a Monday to see the available lunch days.</p>";
    return;
  }
  const monday = localDateFromInput(weekStart.value);
  if (monday.getDay() !== 1) {
    weeklyDays.innerHTML = '<p class="form-error">Please select a Monday as the week commencing date.</p>';
    return;
  }
  const eligible = [];
  for (let i = 0; i < 5; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const key = dateKey(date);
    if (GHANA_PUBLIC_HOLIDAYS[key]) {
      const note = document.createElement("p");
      note.className = "holiday-excluded";
      note.textContent = `${displayDate(date)} — excluded: ${GHANA_PUBLIC_HOLIDAYS[key]}`;
      weeklyDays.appendChild(note);
      continue;
    }
    eligible.push({ date, key });
  }
  if (!eligible.length) {
    weeklyDays.insertAdjacentHTML("beforeend", "<p>No lunch days are available for this week.</p>");
    return;
  }
  eligible.forEach(({ date, key }) => {
    const card = document.createElement("div");
    card.className = "day-choice";
    const label = document.createElement("label");
    label.textContent = displayDate(date);
    const select = document.createElement("select");
    select.name = `meal_${key}`;
    select.dataset.date = key;
    select.required = true;
    select.innerHTML = '<option value="">Choose a meal</option>' +
      MENU.map(m => `<option value="${m.id}">${m.name} — ${money(m.price)}</option>`).join("") +
      '<option value="none">No lunch required</option>';
    const requestLabel = document.createElement("label");
    requestLabel.className = "request-label";
    requestLabel.textContent = "Special request (optional)";
    const request = document.createElement("textarea");
    request.name = `request_${key}`;
    request.rows = 2;
    request.maxLength = 300;
    request.placeholder = "e.g. extra shito, no onions, pepper on the side";
    requestLabel.appendChild(request);
    card.append(label, select, requestLabel);
    weeklyDays.appendChild(card);
  });
}
weekStart.addEventListener("change", () => {
  if (weekStart.value && localDateFromInput(weekStart.value).getDay() !== 1) {
    weeklyStatus.textContent = "Please choose a Monday.";
  }
  renderWeek();
});

weeklyForm.addEventListener("submit", async e => {
  e.preventDefault();
  weeklyStatus.textContent = "";
  const data = Object.fromEntries(new FormData(weeklyForm));
  for (const key in data) if (typeof data[key] === "string") data[key] = data[key].trim();

  if (!data.name || !validPhone(data.phone) || !data.company || !data.companyLocation) {
    weeklyStatus.textContent = "Please enter your name, a valid phone number, company name and company location.";
    return;
  }
  if (!data.weekStart || localDateFromInput(data.weekStart).getDay() !== 1) {
    weeklyStatus.textContent = "Please select a Monday for the week commencing date.";
    return;
  }

  const selections = [];
  const monday = localDateFromInput(data.weekStart);
  for (let i = 0; i < 5; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const key = dateKey(date);
    if (GHANA_PUBLIC_HOLIDAYS[key]) continue;
    const mealId = data[`meal_${key}`];
    if (!mealId) {
      weeklyStatus.textContent = `Please choose a meal or select No lunch required for ${displayDate(date)}.`;
      return;
    }
    const meal = MENU.find(m => m.id === mealId);
    selections.push({
      date: key,
      day: displayDate(date),
      meal: meal ? meal.name : "No lunch required",
      price: meal ? meal.price : 0,
      specialRequest: data[`request_${key}`] || ""
    });
  }
  if (!selections.some(s => s.meal !== "No lunch required")) {
    weeklyStatus.textContent = "Please select at least one meal for the week.";
    return;
  }

  const orderTotal = selections.reduce((sum, s) => sum + s.price, 0);
  const ref = "TG-WK-" + Date.now().toString(36).toUpperCase();
  const order = {
    kind: "weekly_lunch",
    ref,
    name: data.name,
    phone: data.phone,
    company: data.company,
    companyLocation: data.companyLocation,
    weekStart: data.weekStart,
    selections,
    total: orderTotal
  };
  const lines = [
    `*Weekly lunch request ${ref}*`,
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Company: ${data.company}`,
    `Company location: ${data.companyLocation}`,
    `Week commencing: ${data.weekStart}`,
    "",
    ...selections.flatMap(s => [
      `*${s.day}*`,
      `Meal: ${s.meal}${s.price ? ` (${money(s.price)})` : ""}`,
      `Special request: ${s.specialRequest || "None"}`,
      ""
    ]),
    `*Estimated meal total: ${money(orderTotal)}*`,
    "Delivery fees, if any, will be confirmed separately."
  ];
  const link = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(link, "_blank", "noopener");

  weeklyStatus.innerHTML = `<p>Weekly request ${ref} is prepared. Please press <strong>Send</strong> in WhatsApp to submit it.</p><p><a href="${link}" target="_blank" rel="noopener">Open WhatsApp message</a></p><p id="sheet-status"></p>`;

  if (SHEET_URL) {
    $("#send-weekly").disabled = true;
    $("#sheet-status").textContent = "Recording your weekly request…";
    try {
      const response = await fetch(SHEET_URL, {
        method:"POST",
        headers:{ "Content-Type":"text/plain;charset=utf-8" },
        body:JSON.stringify(order),
        signal:AbortSignal.timeout(15000)
      });
      const result = await response.json();
      if (!result.ok) throw new Error("The sheet did not confirm the request.");
      $("#sheet-status").textContent = "Your request was also recorded in the order sheet.";
    } catch (err) {
      $("#sheet-status").textContent = "We could not confirm the Google Sheets recording. Please send the WhatsApp message.";
    }
    $("#send-weekly").disabled = false;
  } else {
    $("#sheet-status").textContent = "Google Sheets is not connected yet. Your WhatsApp message is ready to send.";
  }
});

document.querySelectorAll("[data-wa]").forEach(a => {
  a.href = "https://wa.me/" + WHATSAPP;
  a.target = "_blank";
  a.rel = "noopener";
});
$("#socials").innerHTML = Object.entries(SOCIALS).filter(([, url]) => url).map(([n, url]) => `<a href="${url}" target="_blank" rel="noopener">${n}</a>`).join("");
$("#year").textContent = new Date().getFullYear();
renderBasket();

const welcome = $("#welcome");
function play() {
  if (!welcome) return;
  welcome.classList.remove("play");
  void welcome.offsetWidth;
  welcome.classList.add("play");
}
if (welcome) {
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) play();
    else welcome.classList.remove("play", "force");
  }, { threshold: 0.2 }).observe(welcome);
  $("#replay").onclick = () => { welcome.classList.add("force"); play(); };
  const chefPhoto = new Image();
  chefPhoto.onload = () => $("#chef").src = chefPhoto.src;
  chefPhoto.src = "images/cook-chef.jpg";
}

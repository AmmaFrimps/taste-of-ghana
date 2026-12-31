const HEADERS = ["Order date and time","Order reference number","Customer name","Customer phone number","Delivery location","Order type","Items ordered","Quantities","Total amount","Special instructions","Order status","Frequency","Weekly day"];

const CUSTOMER_HEADERS = ["Signed up","Name","Phone","Location","WhatsApp number"];

// Run this once from the Apps Script editor to create the column headings
function setup() {
  const sheet = getSheet();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
  sheet.setFrozenRows(1);
  const people = getSheet("Customers");
  people.getRange(1, 1, 1, CUSTOMER_HEADERS.length).setValues([CUSTOMER_HEADERS]).setFontWeight("bold");
}

function getSheet(name = "Orders") {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  return book.getSheetByName(name) || book.insertSheet(name);
}

// Stops customer text being run as a spreadsheet formula
function safe(value) {
  const text = String(value || "").slice(0, 500);
  return /^[=+\-@0]/.test(text) ? "'" + text : text;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const o = JSON.parse(e.postData.contents);
    if (o.kind === "signup") {
      if (!o.name || !o.phone) return reply({ ok:false });
      const people = getSheet("Customers");
      const row = people.getRange(1, 3, Math.max(people.getLastRow(), 1)).getValues()
        .findIndex(r => String(r[0]) === String(o.phone));
      if (row < 0) people.appendRow([new Date(), safe(o.name), safe(o.phone), safe(o.address), safe(o.whatsapp)]);
      else people.getRange(row + 1, 5).setValue(safe(o.whatsapp));
      return reply({ ok:true });
    }
    if (!o.ref || !o.name || !o.phone || !o.items || !o.items.length) return reply({ ok:false });
    const sheet = getSheet();
    const seen = sheet.getRange(1, 2, Math.max(sheet.getLastRow(), 1)).getValues().some(r => r[0] === o.ref);
    if (!seen) {
      sheet.appendRow([new Date(), safe(o.ref), safe(o.name), safe(o.phone), safe(o.address), safe(o.type),
        safe(o.items.map(i => i.name).join("\n")), safe(o.items.map(i => i.qty).join("\n")),
        Number(o.total), safe(o.notes), "New", safe(o.frequency), safe(o.day)]);
    }
    return reply({ ok:true });
  } catch (err) {
    console.error(err);
    return reply({ ok:false });
  } finally {
    lock.releaseLock();
  }
}

TASTE OF GHANA - WEEKLY LUNCH PLANNER UPDATE

HOW TO APPLY
1. Back up your existing Taste of Ghana project folder.
2. Extract this ZIP.
3. Copy index.html, script.js and style.css into your existing project folder, replacing those three files.
4. KEEP your existing images folder. The site still uses images/hero.jpg, cook.jpg, jollof.jpg, waakye.jpg, chicken.jpg, fufu.jpg, banku.jpg and redred.jpg.
5. Open index.html in your browser to test.
6. When ready, commit and push the changed files to GitHub.

FEATURES
- Customer name and phone number.
- Company name and company location / delivery address.
- Choose the Monday starting the lunch week.
- Select one of the six existing meals for each available weekday, or choose No lunch required.
- Weekends are not offered.
- Ghanaian public holidays in the configured holiday list are excluded.
- Each selected day has its own optional special-request box.
- One WhatsApp message is prepared for the full week. The customer must press Send in WhatsApp.

GHANA HOLIDAY CALENDAR
The JavaScript includes configurable 2027 statutory holiday dates and observed dates. The Ministry's 2027 schedule had not yet confirmed Eid-ul-Fitr, Shaqq Day or Eid-ul-Adha dates when this update was prepared. Add each confirmed date to GHANA_PUBLIC_HOLIDAYS in script.js when announced. Update this object each year. The website does not automatically retrieve government holiday announcements.

GOOGLE SHEETS
SHEET_URL remains blank. WhatsApp order preparation works, but automatic Google Sheets recording is not connected by this update. The weekly request is sent as kind: weekly_lunch with customer/company details and a selections array. Your Apps Script Code.gs must be adapted to accept this format and tested before relying on spreadsheet recording.

Delivery fees are not included in the meal total and should be confirmed separately.

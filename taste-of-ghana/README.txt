TASTE OF GHANA: SETUP GUIDE

A. OPEN THE WEBSITE
1. Right-click the ZIP > Extract All.
2. In VS Code: File > Open Folder > choose "taste-of-ghana".
3. Click the Extensions icon, install "Live Server" (by Ritwick Dey).
4. Right-click index.html > Open with Live Server.

B. ADD YOUR PHOTOS (put them in the "images" folder, exact lowercase names)
cook.jpg (your portrait, already added), hero.jpg, jollof.jpg, waakye.jpg,
chicken.jpg, fufu.jpg, banku.jpg, redred.jpg
No food photos are included. Use your own food photos where you can.
If Windows hides extensions, avoid naming a file "cook.jpg.jpg".

C. EDIT
Prices, dishes, WhatsApp number, social links: top of script.js
Story, hours, reviews, contact: index.html   Colours: top of style.css
Save, and Live Server refreshes. If you change the phone number, change it in index.html too.

D. GOOGLE SHEETS
1. Go to sheets.google.com, create a blank sheet named "Taste of Ghana Orders".
2. Extensions > Apps Script. Delete the sample code, paste all of Code.gs, Save.
3. Choose the function "setup", click Run, and allow access. An "Orders" tab appears.
4. Deploy > New deployment > gear icon > Web app.
   Execute as: Me.   Who has access: Anyone.   Click Deploy.
5. Copy the Web app URL (ends in /exec).
6. In script.js set:  const SHEET_URL = "paste-the-URL-here";   Save.
After editing Code.gs later: Deploy > Manage deployments > pencil > Version: New version > Deploy.

E. TEST
1. Add two meals, fill the form, click "Send order on WhatsApp".
2. The page should say "Your order was recorded."
3. Check the Orders tab: one new row with status "New".
4. In WhatsApp, check the name, meals, total and address.
If it fails: check the URL ends in /exec, access is "Anyone", and you deployed the latest version.

SIGN-UPS AND WEEKLY ORDERS
- Sign-ups go to the "Customers" tab. One row per phone number; change details by hand.
- Weekly orders appear once in "Orders" with the day. They do NOT repeat by themselves:
  filter Frequency = Every week to plan each week, and confirm with the customer.
- If you set up Sheets before this update: paste the new Code.gs, run "setup" again,
  then Deploy > Manage deployments > pencil > New version > Deploy.

WELCOME ANIMATION AND WHATSAPP NUMBER
- To show yourself in cook's clothes, add a real photo as images/cook-chef.jpg.
- The WhatsApp number is a new "Customers" column. If Sheets is already set up, paste the
  new Code.gs, run "setup", then deploy a New version.

GOOD TO KNOW
- A row is saved when the customer clicks the order button, even if they never press Send
  in WhatsApp. Confirm orders before cooking.
- The Web app is public, so someone could send fake orders or totals. Check totals against your prices.
- To put the site online, you need a web host. Live Server is only for your own computer.
- Customer details are personal data. Keep the sheet private.

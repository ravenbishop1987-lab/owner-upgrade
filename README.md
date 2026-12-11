# Owner upgrade - stand-alone copy

Just two things from the main site:
1. The **editing form** for the Owner upgrade (open `/`).
2. The **Owner upgrade sales page** (open `/offer`).
3. A **one-page overview** with your affiliate link (open `/overview`). Paste the link in the editor.

## Run it
    set ADMIN_PASSWORD=choose-a-long-password      (Windows cmd)
    $env:ADMIN_PASSWORD='choose-a-long-password'   (PowerShell)
    node server.js
Then open http://localhost:4100/ to edit and http://localhost:4100/offer to view.
Needs only Node. No packages.

## Files
- `server.js` - the whole back end. Saves your edits in `owner-offer.json`, and form requests in `owner-requests.log`.
- `public/editor.html` - the editing form (password protected).
- `public/offer.html` + `owner-offer.js` + `upgrade-master.js` - the sales page.
- the other files in `public/` are the page's styling and pictures.

Not included: members, billing, Builder/Pro offers, or the rest of the dashboard. The "Request Owner upgrade" button on the page just records the request for you to review in the editor.

## Easiest way
Double-click `start-owner-upgrade.bat`. It makes a password the first time (saved in `admin-password.txt`), starts the server and opens the editor. Close the window to stop it.

## How buyers pay (instant cash flow)

- **Buyer with a sponsor who has payment methods:** pays the referral amount (default $100) directly to the sponsor and the administration fee (default $29) to the owner, then sends both references.
  The sponsor confirms the referral payment (People who paid me), the owner confirms the fee (Requests). The buyer unlocks automatically when both are confirmed.
- **Buyer with no sponsor (or a sponsor with no payment methods):** pays the owner the full price. Only the owner confirms.
- A sponsor can never unlock a buyer alone. The owner has an "Unlock now (override)" button.
- Edit the amounts in Default pages (owner only; members cannot change them).

## Starter pack ($37)

- Public page: `/starter?ref=MEMBERCODE`. One payment, straight to the sponsor (to the owner when there is no sponsor or the sponsor has no payment buttons).
- The sponsor (or the owner) confirms it under People who paid me / Requests. The buyer then gets the starter pack: the training lessons, products and downloads you tick "Include in the $37 starter pack" on.
- Starter members see an "Upgrade to the full back office" screen, which runs the $100 + $29 flow above.
- Edit the price, headline and tiles in Default pages (the price is owner-only).

## Pages are owner-controlled

Members cannot rebrand the pages. The owner sets all wording; members only save their own CAPA affiliate link (My links) and copy their personal links.

## Training courses

Training is one area with a tab per course (Getting started, Advertising, Email marketing, Affiliate marketing). The owner renames, reorders, adds and removes courses under Training, and gives each lesson a course. Starter buyers see only lessons ticked for the starter pack.


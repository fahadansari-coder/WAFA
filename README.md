# WAFA — Service price chart

A responsive, static website for GitHub Pages. No account, database, external assets or dependencies are required.

## Publish
1. Create a new public GitHub repository (for example, `wafa-price-chart`).
2. Extract this ZIP and upload the contents of the WAFA folder to the root of the repository: `index.html`, `style.css`, `prices.js`, `billing.js`, `app.js`, and this README.
3. Commit the files. In the repository settings, open Pages and select deployment from the `main` branch and root folder. Save.
4. Once GitHub finishes deployment, open the URL displayed on the Pages settings screen.

## Edit prices
Edit `prices.js`. The calculator and service chart both use this file.

Single-sided Xerox tiers apply to copies of the same original document: 1 = ₹3, 2 = ₹5 total, and 3 or more = ₹2 each. Use “Another original document” in the calculator to bill separate originals. Two-sided photocopying is ₹4 per copy whether both originals' sides appear on one output side or on both.

Manual discounts are optional counter-approved amounts, never automatic. Printouts are priced per sheet, lamination per item, custom text per request, and photo options per set/sheet. The A4 passport-photo count is fixed, but its exact number has not been provided.

## Mobile-first layout
The same website adapts automatically to portrait phones, tablets and larger screens. On narrow screens the category menu is fully visible and the bottom dock keeps the estimate in reach. Open the bill to adjust quantities, discounts and print. Desktop uses a persistent calculator beside the chart. Reduced-motion settings are respected.

## Making changes

- For a fixed rate, change the number after `price` in prices.js. For single-sided copies the two pairs in `tiers` are [quantity, total rupees]. The `bulk` number is the per-copy charge for three or more.
- To add a service, copy a fixed-price row inside the correct services array. Separate rows with commas. Give it a unique lowercase ID with hyphens, a name, a unit and a numeric price. Optional keywords improve search. Example:
  `{id:"example-print",name:"Example print",unit:"sheet",price:12,keywords:"sample"}`
- For a new category copy an existing fixed-price category and change its ID, name, short mobile label, mark and services.
- Change colours in the Print studio theme section of style.css. The layout is in index.html, interaction in app.js and calculation in billing.js.
- Open index.html in a browser to preview. With Node installed run `node test.cjs` from this folder. Test adding a service, changing its quantity, and clearing the bill. Commit your changes to GitHub. Keep the previous commit available for rollback.

## Live document pricing
Each new original gets a separate line. The next-copy charge is the difference between two consecutive totals. The first four additions are ₹3, ₹2, ₹1 and ₹2. The minus button removes a line at zero. The chart and bill share the same cart. Edit billing.js for calculation rules and the Live service controls section of style.css for the document buttons.

## Illustrated edition
Upload all the files in this archive to the repository root, including illustrations.js and estimate.js. Preview buttons open scalable diagrams. These are illustrative, not manufacturing templates. The PDF is a single variable-height estimate in INR, designed for screen reading. Use English service names with the built-in PDF fonts.

## WAFA Studio release
Extract the ZIP. Upload the contents together at the root of your GitHub Pages repository, including tools.js. No build, login, service worker or installation is needed. Open index.html or use the separate preview file.

- After adding a service, tap its quantity in the chart or the bill. Enter 1 to 999999. Each Xerox original has its own editable quantity.
- Edit sizes in tools.js. Card, tall card, medium and jumbo silhouettes are examples. Confirm pouch measurements before using them for precise comparisons.
- Receipts are estimates in INR with India time and a locally generated reference, not payment confirmations. No sales data is sent to a server.
- Run node test.cjs and node verify.cjs with Node 22+ to check the default catalogue and examples. Update expected example amounts if prices change.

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

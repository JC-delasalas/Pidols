# Content

## Voice and tone

Pidol's sounds like a trusted head baker who also keeps the books: warm, plain, exact. The voice stays the same everywhere. The tone shifts with the moment.

| Moment | Tone | Example |
| --- | --- | --- |
| Greeting, first use | Warm, a little Taglish | "Magandang umaga, Ana. 12 batches today." |
| Routine work | Brief, neutral | "Batch B-0412 marked Ready." |
| Success worth noticing | Celebratory, short | "All batches logged. Salamat!" |
| Warning | Calm, specific, with the next step | "Stock-out risk at 4 PM. Add a 3:00 PM batch of 24 packs?" |
| Error | Plain, reassuring, no blame | "Couldn't submit PO-2026-00412. Commissary cut-off was 2:00 PM. Resubmit for tomorrow?" |
| Money, legal, permissions | Formal, precise, English | "A 2% late fee applies to unpaid balances after 22 Dec 2026." |

**Taglish where it's natural.** A Filipino word fits when it is what people actually say in the shop: *Salamat*, *Magandang umaga*, *Ingat*, *pasalubong*, *suki*. Keep it out of errors, money, legal text, instructions and anything an auditor will quote. In the Filipino locale, write proper Filipino, not English sprinkled with Tagalog.

## Microcopy rules

1. **Sentence case** for everything: titles, buttons, menu items, column headers.
2. **Buttons are verb + object:** "Log wastage", "Approve batch", "Pay ₱210,620.48". Never "OK", "Yes", "Submit", "Click here".
3. **Lead with what matters:** "Pandesal sold out at 7 AM", not "There was a stock-out event recorded…"
4. **Errors say what happened and how to fix it**, and keep the person's input: "TIN needs 12 digits: 000-000-000-000".
5. **Locked actions say who can do them:** "Royalty waivers need a Franchise Manager."
6. **Use numbers, not adjectives:** "5 below plan", not "significantly low".
7. **Name things the same way everywhere.** Lifecycle words come only from `Pidols.STATUS` (Open, never "Live" or "Active").
8. **Confirmations name the object and the consequence.** Never "Are you sure?"
9. **No exclamation marks**, except the occasional "Salamat!" on a celebratory empty state. No emoji in the UI.
10. **Use "you" and "we".** HQ is "we" and the reader is "you". Never "the user" or "the system".

## Glossary

### Bakery operations

| Term | Meaning in Pidol's HQ |
| --- | --- |
| Pandesal | Pidol's core salt-bread roll, sold in packs of 25 |
| Ensaymada, Mamon, Spanish Bread, Double Cheese Bread, Cinnamon Roll, Strawberry Loaf | Product names as on the price list; always written in full |
| Daily production plan | The day's planned batches per product and oven, built from the sales forecast |
| Bake batch | One oven load of one product: Planned → Proofing → Baking → Ready → Sold out / Day-old |
| Proofing | Dough resting to rise before baking (hatched on the bake board) |
| Yield | Pieces or packs a batch actually produced. "Planned vs actual yield" |
| Freshness window | Hours a product sells at full price after it leaves the oven |
| Aging | The last 25% of the freshness window |
| Day-old | Past the window; moves to the labelled discount tray |
| Wastage | Product thrown away (unsold day-old, burnt, damaged, expired, QA hold) at cost value |
| Bad order (BO) | Damaged or wrong goods received from the commissary or a supplier; claimed back |
| Commissary | Central kitchen that delivers dough, premix and fillings |
| Premix | Pre-measured dry ingredients from the commissary |
| Recipe / BOM | Bill of materials: ingredients and quantities per batch |
| Shift | A crew working period (e.g. Morning 4 AM–12 NN) |
| Stock-out hours | Hours a product had zero on the shelf while the branch was open |
| Sell-through % | Sold ÷ baked for the same day |

### Franchise and finance

| Term | Meaning |
| --- | --- |
| Franchisee | The legal entity that owns one or more branches in a territory |
| Franchise Agreement (FA) | Contract with term, renewal, franchise fee, royalty and marketing-fund rates |
| Royalty | Monthly fee: a % of net sales paid to HQ |
| Marketing fund | Monthly fee for network-wide marketing: a % of net sales |
| Net sales | Gross sales less senior-citizen/PWD discounts and returns, VAT-exclusive |
| ADS | Average daily sales per branch |
| SSSG | Same-store sales growth: change vs last year for branches open in both periods |
| Food cost % | Ingredient cost ÷ net sales |
| Labor % | Crew cost ÷ net sales |
| Area Manager / FBC | Franchise Business Consultant: visits, coaches and audits branches in an area |
| QA audit | Scored store inspection (food safety, cleanliness, freshness, service, brand standards) |
| Corrective action | A finding's fix, with an owner and a due date |
| Suki | A loyal regular customer; Suki members are loyalty-programme customers |

## Locale, date and currency

| | English (en-PH) | Filipino (fil-PH) |
| --- | --- | --- |
| Currency | ₱18,430.50 (code PHP in exports) | ₱18,430.50 |
| Date | 11 Dec 2026 · Friday, 11 December 2026 | 11 Dis 2026 · Biyernes, 11 Disyembre 2026 |
| Time | 6:30 AM · 12 NN for noon in shift names | 6:30 AM |
| Date range | 1–11 Dec 2026 · 28 Nov – 4 Dec 2026 | 1–11 Dis 2026 |
| Week start | Sunday in calendars; reports run Mon–Sun | Same |
| Time zone | Asia/Manila (UTC+8) everywhere, including offline device stamps | Same |
| Exports | ISO dates (2026-12-11), raw numbers without ₱ or separators | Same |

Phone numbers are +63 917 123 4567. Addresses read Street, Barangay, City/Municipality, Province.

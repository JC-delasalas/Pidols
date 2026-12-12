# Pidol's Bakeshop: design system, website and apps

Working in this repo with Claude Code? Start with [`CLAUDE.md`](CLAUDE.md).

Design work for Pidol's Bakeshop: the **Pidol's HQ** design system, the public website, the **Premium Bread Club** customer app, and the **franchise app** for franchisees, branch staff and franchisor HQ.

![Home page at phone width](assets/Home-at-phone-width.png)

## What's here

| Folder | Contents |
|---|---|
| `design-system/` | The Pidol's HQ design system: tokens (`tokens.json`), docs `00`–`09` (principles, atomic structure, brand and motion included), component bundle (`components/bundle.js`, `bundle.css`, `index.d.ts`), a preview page and README for each component, fonts, and developer exports in `assets/Developer/` (CSS variables, W3C DTCG tokens, Tailwind preset). |
| `design-system/source/` | Source for the above: React components (`components-src/`), preview sources (`previews-src/`), Python generators for tokens, exports, previews and READMEs (`generators/`), and `build.sh` to rebuild the bundle with esbuild. |
| `canvas/` | The design canvas: `canvas.json` (index and layout) and one `.dc.html` file per screen. `canvas/ASSETS.md` maps uploaded pictures to files in `assets/`. |
| `assets/` | 35 food and store photos (`photos/`), the logos including the new brand mascot (`logo/`), the brand banner in every size (`banners/`: website desktop, tablet and phone, link preview, Facebook, X, LinkedIn, story), payment logos (`payment/`), and a phone-width render of the Home page. |
| `tools/banners/` | Rebuilds the banner set from the scene and the main logo (`python3 tools/banners/compose.py`). |

## Screens

**Website:** `Main` (Home), `Menu` (full menu with prices), `Franchise` (Become a franchisee), `SignIn` (customer or franchise partner).

**Premium Bread Club app (390 × 844):** `ClubHome`, `ClubShop` (pre-order), `ClubCheckout` (checkout and payment), `ClubTrack` (order tracking), `ClubPlans` (bread plans), `ClubAccount`.

**Franchise app:** `PartnerToday` and `PartnerOrders` (branch phone, 390 × 844), `PartnerProduction` (branch tablet, 1194 × 834), `PartnerPortal` (franchisor HQ console, desktop).

## Art direction

- **Palette:** oven brown `#24120C`, Pidol's red `#CD080D`, butter yellow `#F0B04F`, ube purple `#5E33A2`, flour `#FBF5EE`.
- **Type:** Fraunces (soft, heavy) for display; Plus Jakarta Sans for text.
- **Approach:** food photography on matching grounds, editorial type, one orchestrated motion per page (steam and the headline rising in the hero), reduced motion respected.

## Still to confirm

- Bread Club plan prices, the Ube Cheese Ensaymada price, and the rewards rules.
- Branch addresses other than Sto. Tomas, and the franchise hotline.
- Royalty, contract and territory terms per package.
- Whether Krispy Papi belongs to the group.
- Licensed photos for the empty archive and founder picture slots.
- All HQ console figures are sample data.

Website menu prices come from the Pidol's Manila Depot menu and can differ by branch. The Bread Club and franchise app screens still use older sample prices.

## Rebuilding the component bundle

```bash
cd design-system/source
npm install
bash build.sh
```

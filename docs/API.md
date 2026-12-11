# Pidol's API contract (for the NestJS backend)

The front-end talks to one typed interface, `Api` in `src/services/api.ts`. Two implementations exist:

| Mode | File | Use |
|---|---|---|
| `mock` (default) | `src/services/mock/index.ts` | Demo. Runs in the browser, checks roles like a server would, stores data in localStorage. |
| `http` | `src/services/http/index.ts` | Calls the NestJS API listed below. Turn on with `NEXT_PUBLIC_API_MODE=http`. |

Shared types (DTOs) are in `src/services/types.ts`. Copy them into a shared package, or into NestJS DTO classes with `class-validator`, so both sides use the same shapes.

## Conventions

- Base URL: `NEXT_PUBLIC_API_BASE_URL`, default `http://localhost:4000/api/v1` (`app.setGlobalPrefix('api/v1')`).
- Auth: `Authorization: Bearer <token>`. The token comes back in the `Session` object from every sign-in route. Cookies are also sent (`credentials: 'include'`), so an httpOnly cookie session works too; enable CORS with `credentials: true` for the web origin.
- Errors: the standard NestJS body `{ statusCode, message, error }`. `message` may be a string or an array (class-validator); the client joins arrays. Add an optional `field` (for example `"mobile"`) and the form highlights that field.
- Status codes the UI handles: `400` validation, `401` signed out (goes to sign-in), `403` wrong role (shows "not for your role"), `404`, `501`.
- Dates are ISO 8601 strings. Money is a number in pesos.

## Roles and permissions

Mirror `src/services/roles.ts` in a NestJS `RolesGuard` / `@RequirePermission()` decorator.

| Role | Permissions | Lands on |
|---|---|---|
| `customer` | `club:use` | `/club` |
| `branch_staff` | `branch:view`, `branch:operate` | `/partner` |
| `franchisee` | `branch:view`, `branch:operate`, `branch:finance` | `/partner` |
| `hq_viewer` | `hq:view` | `/hq` |
| `hq_manager` | `hq:view`, `hq:approve` | `/hq` |
| `hq_admin` | `hq:view`, `hq:approve`, `hq:admin`, all `branch:*` | `/hq` |

Branch routes also check that the branch id is in the user's `branchIds` (`"*"` means all).

## Endpoints

Suggested NestJS module for each group in brackets.

### Auth [AuthModule]
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/auth/password` | `{ email, password }` (partners and HQ) | `Session` |
| POST | `/auth/otp` | `{ phone }` (customers) | `204` |
| POST | `/auth/otp/verify` | `{ phone, code }` | `Session` |
| POST | `/auth/velxsyra/token` | `{ code, codeVerifier, redirectUri }` | `Session` (server swaps the code with Velxsyra, PKCE S256) |
| GET | `/auth/session` | | `Session` or `401` |
| POST | `/auth/signout` | | `204` |
| GET | `/auth/demo-accounts` | | `User[]` (demo environments only) |
| POST | `/auth/demo` | `{ userId }` | `Session` (demo environments only) |

### Catalog [CatalogModule]
| GET | `/products` | | `Product[]` |
|---|---|---|---|
| GET | `/branches?q=` | | `Branch[]` |
| GET | `/plans` | | `PlanDef[]` |

### Bread Club, signed-in customer [ClubModule]
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/me/membership` | | `Membership` |
| PUT | `/me/membership` | `{ planId, billing }` | `Membership` |
| PATCH | `/me/membership` | `{ status: 'active' \| 'paused' \| 'cancelled' }` | `Membership` |
| POST | `/me/membership/skip` | | `Membership` |
| PATCH | `/me/membership/notify` | `{ freshBatch?, exclusive?, promos? }` | `Membership` |
| GET / PUT | `/me/cart` | `Cart` | `Cart` |
| GET | `/me/orders` | | `Order[]` |
| GET | `/me/orders/:id` | | `Order` |
| POST | `/me/orders` | `{ usePoints, method }` | `Order` (clears the cart, adds points) |

### Branch operations [BranchOpsModule]
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/time` | | `{ now }` server time |
| GET | `/branches/:id/today` | | `BranchToday` (sales and royalty are 0 without `branch:finance`) |
| GET | `/branches/:id/club-orders` | | `Order[]` |
| PATCH | `/orders/:id` | `{ status }` | `Order` |
| GET | `/branches/:id/ovens` | | `Oven[]` |
| GET | `/branches/:id/batches` | | `Batch[]` |
| PATCH | `/batches/:id` | `{ status?, actual? }` | `Batch` |
| GET | `/branches/:id/shelf` | | `ShelfItem[]` |
| GET | `/branches/:id/wastage` | | `WastageEntry[]` |
| POST | `/branches/:id/wastage` | `{ productId, qty, reason, note? }` | `WastageEntry` (reduces shelf stock) |

### HQ [HqModule]
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/hq/overview` | | `HqOverview` |
| GET | `/hq/applications` | | `FranchiseApplication[]` |
| POST | `/hq/applications/:id/site-decision` | `{ decision: 'approved' \| 'changes_requested', note? }` (`hq:approve`) | `FranchiseApplication` |
| GET | `/hq/audit` | | `AuditEntry[]` |
| GET | `/hq/users` | (`hq:admin`) | `User[]` |
| PATCH | `/hq/users/:id` | `{ role }` or `{ active }` (`hq:admin`, not yourself) | `User` |

### Franchise website form [FranchiseModule]
| POST | `/franchise/applications` | `{ name, mobile, email?, packageId, city, site }` | `FranchiseApplication` |
|---|---|---|---|

Every write should add an `AuditEntry`; the HQ audit log reads them.

## Franchise management

`any staff` means any partner or HQ role (`branch:view` or `hq:view`). Branch routes also check the branch is in the caller's `branchIds`.

### Supplies and inventory [SupplyModule]
| Method | Path | Body | Permission | Returns |
|---|---|---|---|---|
| GET | `/supplies` | | any staff | `SupplyItem[]` (commissary catalogue) |
| GET | `/branches/:id/inventory` | | `branch:view` | `InventoryLine[]` (on hand, par, reorder point, status, suggested qty) |
| PUT | `/branches/:id/inventory/:itemId` | `{ onHand }` | `branch:operate` | `InventoryLine` (stock count) |
| GET | `/branches/:id/supply-orders` | | `branch:view` | `SupplyOrder[]` |
| POST | `/branches/:id/supply-orders` | `{ lines: { itemId, qty }[], note? }` | `branch:operate` | `SupplyOrder` (status `submitted`) |
| POST | `/supply-orders/:id/receive` | | `branch:operate` | `SupplyOrder` (`dispatched` → `delivered`, adds stock) |
| GET | `/hq/supply-orders` | | `hq:view` | `SupplyOrder[]` |
| PATCH | `/hq/supply-orders/:id` | `{ status: 'approved' \| 'dispatched' \| 'rejected', note? }` | `hq:approve` | `SupplyOrder` |
| GET | `/hq/low-stock` | | `hq:view` | branches with core items at or below the reorder point |

### Compliance [ComplianceModule]
| Method | Path | Body | Permission | Returns |
|---|---|---|---|---|
| GET | `/branches/:id/documents` | | `branch:view` | `ComplianceDoc[]` (permits, certificates, contracts, insurance, health certificates) |
| POST | `/documents/:id/upload` | `{ fileName, number?, issuedAt?, expiresAt? }` | `branch:operate` | `ComplianceDoc` (status `review`). In production, upload the file to object storage first (signed URL) and send its key. |
| GET | `/branches/:id/inspections` | | `branch:view` | `Inspection[]` |
| POST | `/inspections/:id/findings/:findingId/resolve` | `{ resolution }` | `branch:operate` | `Inspection` |
| GET | `/hq/compliance` | | `hq:view` | `BranchCompliance[]` (flag: ok, watch, non-compliant) |
| GET | `/hq/documents` | | `hq:view` | `ComplianceDoc[]` |
| GET | `/hq/inspections` | | `hq:view` | `Inspection[]` |
| POST | `/hq/documents/:id/review` | `{ decision: 'approved' \| 'rejected', note? }` | `hq:approve` | `ComplianceDoc` |
| POST | `/hq/inspections` | `{ branchId, type, score (0..1), findings: { text, severity, dueAt }[] }` | `hq:approve` | `Inspection` |

Document status is worked out on read: `rejected` or `review` from the review state, `missing` without a file, `expired` past `expiresAt`, `expiring` within 45 days, else `valid`.

### SOPs, manuals and brand assets [LibraryModule]
| Method | Path | Body | Permission | Returns |
|---|---|---|---|---|
| GET | `/library` | | any staff | `LibraryDoc[]` (`acknowledged` for the caller, `ackRate` for HQ) |
| GET | `/library/:id` | | any staff | `LibraryDoc` |
| POST | `/library/:id/acknowledge` | | any staff | `LibraryDoc` |
| POST | `/hq/library/:id/versions` | `{ version, changeNote, mustAcknowledge }` | `hq:approve` | `LibraryDoc` (clears acknowledgements) |

### Training (LMS) [TrainingModule]
| Method | Path | Body | Permission | Returns |
|---|---|---|---|---|
| GET | `/training/courses` | | any staff | `CourseWithProgress[]` (courses for the caller's role) |
| GET | `/training/courses/:id` | | any staff | `CourseWithProgress` |
| POST | `/training/courses/:id/modules/:moduleId/complete` | | any staff | `TrainingRecord` |
| POST | `/training/courses/:id/quiz` | `{ answers: number[] }` | any staff | `{ score, passed, record }`. Mark answers on the server and don't send the `answer` keys to the client in production. |
| GET | `/branches/:id/training` | | `branch:view` | `TeamTraining` |
| GET | `/hq/training` | | `hq:view` | `NetworkTraining[]` |
| POST | `/hq/training/:branchId/remind` | | `hq:approve` | `204` |

### Finance: royalties, fees, unit reports, integrations [FinanceModule]
| Method | Path | Body | Permission | Returns |
|---|---|---|---|---|
| GET | `/branches/:id/statements` | | `branch:finance` | `FeeStatement[]` (5% royalty, 2% marketing fund, ₱2,500 tech fee) |
| POST | `/statements/:id/payments` | `{ method, reference }` | `branch:finance` | `FeeStatement` (records a remittance; the money moves in the bank or e-wallet) |
| GET | `/units?branches=A,B` | | `branch:finance` on each | `UnitKpi[]` |
| GET | `/branches/:id/integrations` | | `branch:finance` | `Integration[]` (POS, accounting, payments, bank feed) |
| PATCH | `/branches/:id/integrations/:integrationId` | `{ connect }` | `branch:finance` | `Integration`. A real connect is an OAuth redirect to the provider. |
| POST | `/branches/:id/integrations/:integrationId/sync` | | `branch:finance` | `Integration` |
| GET | `/hq/statements` | | `hq:view` | `FeeStatement[]` |
| GET | `/hq/units` | | `hq:view` | `UnitKpi[]` |
| POST | `/hq/statements/:id/remind` | | `hq:approve` | `FeeStatement` |

Statements are issued on the 1st for the previous month and due on the 15th. Status: `paid` once a remittance is recorded, `overdue` past the due date, else `due`. With a POS connected, net sales come from the POS (`salesSource: 'pos'`).

### Communication [CommsModule]
| Method | Path | Body | Permission | Returns |
|---|---|---|---|---|
| GET | `/announcements` | | any staff | `Announcement[]` for the caller's role (read and acknowledgement rates for HQ) |
| POST | `/announcements/:id/read` | | any staff | `Announcement` |
| POST | `/announcements/:id/acknowledge` | | any staff | `Announcement` |
| POST | `/announcements/:id/vote` | `{ option }` | any staff | `Announcement` (one vote per person, can be changed) |
| GET | `/me/feedback` | | any staff | `Feedback[]` |
| POST | `/feedback` | `{ branchId, topic, message }` | `branch:view` | `Feedback` |
| POST | `/hq/announcements` | `{ title, body, category, audience, requireAck, pinned, poll? }` | `hq:approve` | `Announcement` |
| GET | `/hq/feedback` | | `hq:view` | `Feedback[]` |
| POST | `/hq/feedback/:id/reply` | `{ reply }` | `hq:approve` | `Feedback` |

### Marketing and local CRM [MarketingModule]
| Method | Path | Body | Permission | Returns |
|---|---|---|---|---|
| GET | `/marketing/templates` | | any staff | `CampaignTemplate[]` |
| GET | `/branches/:id/promos` | | `branch:view` | `LocalPromo[]` |
| POST | `/branches/:id/promos` | `{ templateId, headline, price?, hours?, startsAt, endsAt }` | `branch:finance` | `LocalPromo` (status `submitted`) |
| GET | `/branches/:id/leads` | | `branch:view` | `Lead[]` |
| POST | `/branches/:id/leads` | `{ name, contact, kind, value?, note? }` | `branch:operate` | `Lead` |
| PATCH | `/leads/:id` | `{ status }` | `branch:operate` | `Lead` |
| GET | `/branches/:id/customers` | | `branch:view` | `BranchCustomers` |
| GET | `/hq/promos` | | `hq:view` | `LocalPromo[]` |
| POST | `/hq/promos/:id/decision` | `{ decision: 'approved' \| 'changes_requested', note? }` | `hq:approve` | `LocalPromo` |

### Onboarding (opening checklist) [OnboardingModule]
| Method | Path | Body | Permission | Returns |
|---|---|---|---|---|
| GET | `/branches/:id/onboarding` | | `branch:view` | `OnboardingTask[]` |
| POST | `/onboarding/:id/submit` | `{ fileName? }` | `branch:finance` | `OnboardingTask` (`submitted` if it needs a file, else `done`) |
| GET | `/hq/onboarding` | | `hq:view` | `OnboardingSummary[]` |
| POST | `/hq/onboarding/:id/approve` | | `hq:approve` | `OnboardingTask` (approves a submission or completes an HQ step) |

Every write here should also add an `AuditEntry`, as the mock does.

### Bread Club: menu, promos, vouchers, rewards [ClubModule]
Products now carry `section` (pack, piece, share, boxes, jars, coffee), `variants` (flavours or sizes with their own prices) and `tags`. Cart keys are `productId` or `productId:variantId`; the cart can carry a `voucherId`.

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/promos` | | `Promo[]` (home banners) |
| GET | `/me/vouchers` | | `Voucher[]` (claimable deals plus the caller's claimed, used and expired vouchers) |
| POST | `/me/vouchers/:id/claim` | | `Voucher` |
| GET | `/rewards` | | `RewardItem[]` |
| POST | `/me/rewards/:id/redeem` | | `Voucher` (free-item voucher; spends points) |
| GET | `/me/loyalty` | | `Loyalty` (points, lifetime points, Suki tier, perks, history) |
| GET | `/branches/:id/fresh` | | `FreshBatch[]` (next out-of-oven times) |
| POST | `/me/favourites/:productId/toggle` | | `Membership` |
| POST | `/me/orders/:id/reorder` | | `Cart` |

`POST /me/orders` applies `cart.voucherId` with the same rules as `voucherDiscount()` in `src/services/catalog.ts` and refuses the order if the voucher can't be used. Tiers: Kapitbahay from 0, Suki from 1,500 and Ka-Pidol from 5,000 lifetime points; Suki earns double points on weekends, Ka-Pidol every day.

## Text length limits

Every text field has a maximum length, defined once in `src/lib/limits.ts` and enforced in both the browser (`maxLength`) and the API. The NestJS DTOs should use the same numbers with `@MaxLength()`, and return `400` with `{ statusCode, message, error }` when a value is too long.

| Field kind | Max characters |
|---|---|
| Person or company name | 80 |
| Mobile number | 20 |
| Email | 254 |
| Password | 128 |
| City | 80 |
| Delivery address | 200 |
| Search | 80 |
| Short text (poll option, finding, hours, contact, headline) | 120 |
| Announcement title | 100 |
| Payment reference, document number | 40 |
| Version number | 20 |
| Note, reason, reply, "what changed" | 500 |
| Announcement body, message to HQ | 2,000 |

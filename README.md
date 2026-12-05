# AdduGenetE Shop Frontend

React + Vite ecommerce frontend for browsing products, placing orders, and managing catalog/orders from an admin dashboard.

## Regional payment sandbox setup

Deploy the matching backend first, using its README's sandbox setup. On an
isolated test deployment, set `VITE_API_BASE_URL` to that backend's `/api/v1/`.
Configure matching USA test keys and `STRIPE_MODE=test` on the backend; card
forms load its current publishable key. Restart/rebuild Vite after environment
changes. No secret keys belong in the website.

USA uses Stripe USD. Ethiopia domestic ETB products, including grouped checkout,
and completed/Admin-reviewed ETB rides support configured Telebirr; eligible
Ethiopia USD product/service quotes use the dedicated USD merchant public key
returned by the backend. Telebirr is not a USD method. Enable regional Admin
payment switches only after configuring the provider. Ride payments expose a
saved gateway link and **Check Telebirr payment status**; a return redirect
never confirms funds. Ambiguous starts must recover the same payment.

Driver/store Income deposits already use USD hosted card checkout or ETB
Telebirr. Configure backend `WALLET_PAYMENT_RETURN_URL` to an HTTPS Income/profile
page and enable both test account deposit switches. Verify funds before credit.
Use Telebirr-approved sandbox endpoints/accounts, not mock success; Stripe's
mode does not change Telebirr endpoints. Test success, decline, interruption,
disabled methods and repeated verification before configuring live credentials.

Shopping and ride card forms use Stripe's embedded Payment Element. Deploy the
matching backend before updating the website: the standard cart requires its
card-only PaymentIntent response. Combined checkouts and rides retain their
saved-payment recovery. Apple Pay and Google Pay are disabled in these forms.
Test card success, decline, authentication and interrupted-payment recovery
using an isolated Stripe test environment before release.

## Cash-fee deposit wallets

Open a driver's or store's **Income** dashboard to view the prepaid deposit
balance separately from earnings/payouts, timestamped deposits and fee history,
company bank instructions, verified manual claims, and regional gateway top-ups
(USD card or ETB Telebirr). Use **Verify gateway payment** or reopen the saved
payment after an interruption; never pay again to recover an uncertain attempt.
Methods are shown according to regional payment and gateway availability.
Admin must configure active company bank accounts for the wallet's currency in
Bank Account Settings; operators should contact Admin if no account is listed.
Admin confirms actual bank/company-receipt deposits, configures low/minimum
thresholds, records itemized offline fees, and can toggle the requirement for
all regional accounts or one account, including company-owned accounts.
Both switches default OFF. OFF preserves funds/history and pending verification.
Only cash/off-platform fees use deposits; online payments do not. Low balances
warn before blocking new work, never interrupting active work. Gateway payments
also reconcile in the backend every minute. Deploy the backend wallet schemas
and live gateway/return URL configuration together with this frontend.

For USD card deposits, enable the USA **Admin > Payment Methods > Card**
switch and both deposit requirement switches. Configure the backend's USA
Stripe secret key for `STRIPE_MODE` and an HTTPS `WALLET_PAYMENT_RETURN_URL`.
Income explains which card prerequisite is missing. Card payment opens hosted
Stripe Checkout; return to Income to verify the saved deposit. ETB wallets do
not support card deposits or automatic conversion.

## Account deletion

Customer, driver, and store-owner accounts can use **Profile > Edit Profile >
Delete account**. Confirmation explains permanent deletion, transaction
anonymization, retained financial records, and active-work/payment restrictions.
The website calls the shared backend's `DELETE /users/:id` for the signed-in
account only. It requires `success: true`; HTTP, network, timeout, and invalid
response failures are shown without claiming deletion or locally signing out
(expired sessions still follow the API client's normal 401 handling).

Successful deletion removes browser sign-in credentials and the current tab's
pending social sign-in, clears loaded Redux account records, and returns home.
Cart data and browser preferences may remain. Public policies are served at
`/privacy.html` and `/account-deletion.html`.

Deploy the matching backend account-deletion update before this website.
Verify disposable accounts for each role, active-work/payout conflicts,
supported Cloudinary media removal, completed-record anonymization, and rejection
of old access tokens. Confirm legally required financial retention with the
business owner before publishing these policies.

Checks: `node --test tests/accountDeletion.test.mjs tests/authFlow.test.mjs`,
`npm run lint`, and `npm run build`.

## Customer pickup or delivery

In checkout's **Delivery** step, choose **Pickup from store** or **Delivery**
independently for every supplying store. Destinations first identify eligible
stock and store routes; the server then recalculates the quote after each
fulfillment choice. Domestic pickup removes delivery and speed charges, shows
the store collection address, and requires no vehicle. Review the revised total
before reserving stock/payment. Existing orders remain delivery.

Customers confirm actual collection with a handover note in the saved checkout
or **My delivery checkouts**. Assigned store owners use **Store assignments**;
Admin can use assignments or the checkout payment manager. Customer and
operator confirmations are separate and visible to both. Do not confirm before
handover. Noncash funds must be verified first; domestic stock and cash settle
only after both confirmations. Pickup cannot be driver-dispatched/rerouted;
use checkout cancellation/refund before collection confirmation instead.

For USA-to-Ethiopia purchases, collection is at the **Ethiopia collection
location**, not the USA store. US hub transport and international shipping still
apply. Admin configures the optional Ethiopia collection address/contact and
**Ethiopia final delivery per recipient (USD)** in international shipping
settings. Final delivery defaults to zero and is charged only if at least one
store's products are delivered to that recipient. International collection
requires arrival in Ethiopia and both confirmations. Customs/duties are excluded.
Deploy the matching backend before these clients; saved payments retain their
quoted charges and collection addresses.

Destination final-delivery maps are separate from origin-country store-to-hub
maps. They use the collection/dispatch address in the saved tariff and the
verified recipient pin, never the customer's current GPS. Without a configured
destination origin, only the recipient pin is shown; collection uses the saved
collection point instead. Enter the real collection street, city, country and
contact phone before saving. Apartment/unit and Ethiopia postal code are optional.
Recalculate unprepared quotes after configuration changes. Map previews do not
change the configured final-delivery fee or prepared payment snapshots.
Admin hub and collection forms include country-specific address suggestions.
Select the exact verified landmark when Google cannot resolve a typed address.

Checks: `node --test tests/checkoutPickup.test.mjs tests/pickupConfirmation.test.mjs tests/checkoutPayment.test.mjs tests/storeDispatch.test.mjs`.

## Ride and service request availability

Open **Admin > Service Availability** (`/admin/service-availability`). Select
USA or Ethiopia and toggle **Ride service**, **Service requests**, and **Financial Health** independently.
Ride/service switches default ON; Financial Health retains its OFF default. These supplement, rather than replace, country
maintenance mode and ride fare configuration. Saving applies immediately to
both clients via the matching backend's `/settings/service-availability`.

For ordinary users, OFF hides new-booking navigation and blocks booking forms and server submissions,
including already-open forms. **My Rides** and **Service Requests** history,
payments and admin/driver operations remain accessible. Nothing is deleted.
Availability refreshes on page/menu entry, focus and every 30 seconds; errors
hide new-booking entry points and show a retry action. Deploy the backend first.

Manage **Approved testers** from Service Availability or Maintenance settings.
The normalized email list is regional and shared by both controls. Only existing,
signed-in accounts with verified listed emails (and current Admins) bypass disabled
services and maintenance. Removing an email revokes access on the next API request;
client availability refreshes within 30 seconds and on sign-in/focus. Tester access
does not grant Admin rights or access to other customers' private financial records.
The new Financial Health switch shares the original `/admin/financial-health` setting.
The existing global maintenance action still toggles all configured databases;
tester lists remain separate for each region.

The **USA storefront** switch in Admin > Service availability defaults ON and is
shared with mobile. OFF restricts USA browsing and new purchases to USA Admin and
approved verified USA testers; signed-in customers and operators can still access
existing orders, payments, and delivery operations. Sign in as a USA Admin to edit
the USA tester list. Ethiopia is unaffected. Deploy the matching backend first.

Checks: `node --test tests/serviceAvailability.test.mjs tests/rides.test.mjs`
and `npm run build`.

The header uses the supplied Addugenet bag icon to the left of the shop name,
at 40px on desktop and 32px on small screens. It remains part of the home link;
the adjacent shop name supplies its accessible label.

## Owner publishing and nearest-store catalog pricing

All linked store owners (company and independent) can open **My store & products**
from the account menu/profile. Select a location under **My store & inventory**,
upload multiple images with the existing signed uploader, select any shared
company/store category, and **Publish product now**. Products publish immediately
with their initial store inventory; Admin retains its existing edit/delete tools.
Create a category only if missing from the full shared list; the server reuses
normalized duplicate names. Owners can edit/delete only products and categories
whose `createdByStore` matches the selected store. Editing a product also updates
that store's price/stock, protecting reservations. **Remove from store** remains a
separate inventory-only action for any listed product. API/upload errors and
server notification delivery warnings are shown, never reported as success.

Deploy the matching backend before this website. In **Admin > Products**,
**Nearest-store catalog pricing** defaults **OFF**, retaining legacy shopping.
When enabled, home/search/related cards hide catalog prices, stock shortcuts and
Add-to-cart; catalog price/stock filters and price sorting are ignored and hidden.
Product details require a supported saved location with coordinates, explicit
browser location permission, or manual coordinates. Only
`GET /products/:id/nearest-store?latitude=&longitude=` can unlock the displayed
store name, actual price, availability and purchase. No location or failed lookup
means no price and no purchase; retries are available. Changing the product or
location invalidates earlier lookup results. Explicit storefront browsing still
uses that storefront's own prices.

The current saved-address endpoints return address text only, so those entries
cannot resolve nearest-store pricing automatically. Only saved entries containing
validated coordinates appear in the location selector; otherwise use explicit
browser permission or manual coordinates. Multi-delivery checkout separately
geocodes its delivery-address text on the server.

Resolved cart lines retain `storefrontId` for shared delivery inventory selection;
re-adding the same store/product refreshes its saved price and stock. While enabled,
older cart items without a store block new checkout and must be removed and re-added
from product details; unprepared older product quotes without a store must also be
discarded. Existing server payments retain their authoritative payment history
and server-side validation. Catalog settings refresh on navigation, focus
and every 30 seconds; settings failures explicitly block catalog-price shopping
and new checkout until retry succeeds rather than assuming OFF. Admin can turn the
setting OFF to restore the previous catalog UX. Catalog purchase actions and
checkout quote/reservation actions also recheck the latest setting before sending
the mutation, so a recently changed toggle cannot silently use a stale OFF value.

Rollout: verify store links, migrate store inventory, test upload permissions,
owner/Admin inbox notifications, reservation safeguards, saved/GPS/manual location,
no eligible store, stale location/product changes and checkout in each database
before enabling the toggle. Notification warnings do not undo a saved product.
The backend must enforce ownership, atomic product/inventory writes and checkout
pricing; browser controls are not authorization. Run
`node --test tests/catalogPricing.test.mjs` and `npm run build`.

## Customer Financial Health service

The website dropdown has a **Financial Health > Financial statements & tracker**
entry when enabled. It opens `/financial-health` for signed-in customers.
Select **Personal / business** before creating accounts, recording income or
expenses, or viewing **Statements**. Personal is created automatically;
additional businesses have separate ledgers. Statements use the selected ledger,
currency and reporting period, not the admin's accounting records.

Admins open **Admin > Financial Health Service** (`/admin/financial-health`).
The switch defaults **OFF** and applies to the selected shopping region.
Disabling hides customer navigation and the mobile home badge, and the backend
blocks all customer financial reads and writes. Records are preserved for
re-enabling. Existing `/admin/financial-management` accounting remains available
and unchanged; the switch does not grant access to customers' private records.

Deploy the matching backend first. Availability uses public, uncached
`GET /settings/financial-health` and current-admin-only `PUT` with
`{ enabled: boolean }`. Customer accounting uses `/financial-health/*` and a
separate regional `CustomerFinancialWorkspace` collection, even for admins using
the customer service. It reuses the manual accounting contracts below, including
balanced postings, transactions, transfers and reports, without importing sales
or changing admin records. MongoDB replica-set transactions are required.

Validation: `node --test tests/financialManagement.test.mjs` and `npm run build`.

## Private manual Revenue & Expense Tracker

Admins open **Admin > Revenue & Expense Tracker** (`/admin/financial-management`).
Deploy the matching `/api/v1/financial-management` backend first. It creates a
private Personal ledger for the signed-in admin; additional businesses belong
only to that same admin. No other admin can read or mutate these ledgers.
The existing selected database header scopes every request to the current region.
This module is independent of store/driver earnings, payouts and sales reporting:
all records are manual, with no sales synchronization or external payment calls.

Choose a ledger and ETB or USD before entering records. Integer minor-unit
responses are formatted without currency conversion. Combined overview totals
are **net worth**, separately per currency, never combined revenue. Where supplied
by the backend, each currency includes Personal/business assets, liabilities and
net-worth breakdowns alongside the authoritative combined total. Daily, weekly,
monthly, yearly and custom dates apply to accrual reports; balance-sheet balances
are as of the selected end date. Monthly charts also have exact accessible tables.
Invoices recognize full income/expense once; subsequent manual payments settle
outstanding amounts. Credit purchases recognize expense and card debt once; card
bills, borrowing and principal repayments belong under **Transfers & Debt**.
Business salary, draws and business-paid personal purchases create linked records;
choose the destination's own account/category, never a category from another ledger.

Create asset/liability/equity accounts with opening balances. Audited signed
asset/liability adjustments post against equity, not income. Savings allocations
reserve balances already in savings accounts, not expenses or new assets.
Use **Statements** for balance sheet, income, direct cash flow, trial balance and
immutable paginated journal. Corrections use dated reversals with required reasons,
not deletions. Period locks and audit history are under **Settings & Audit**.
The server validates ownership, balanced postings, locks, available balances and
allocations. Financial posting retries retain their idempotency request key while
the workspace is open; retry unchanged entries after network errors rather than
creating new entries. Browser controls are not authorization.

Rollout checks in each database: admin A creates personal/business ledgers and
admin B cannot enumerate or open them; changing entity/currency during a pending
read never shows the previous ledger; retry interrupted posts without duplicates;
partial/unpaid invoice settlement, card purchase then bill payment, linked salary/
draw/personal purchase, loan borrowing/repayment, opening balances/adjustments,
reserved savings, reversals, locked dates and separate ETB/USD statement totals.
These are manual bookkeeping reports, **not certified tax accounting**.
Run `node --test tests/financialManagement.test.mjs tests/adminDashboard.test.mjs tests/finance.test.mjs`,
targeted ESLint on the tracker files, and `npm run build`.

## Ownership reporting, income and payouts

The website uses the same financial API as the mobile app. Admin's sales dashboard
separates AdduGenet-owned sales/delivery/rides, independent platform fees and
independent net income, plus service fulfillment paid entirely to AdduGenet.
ETB and USD remain separate; unassigned income is flagged for accounting review.

Use **Admin > Income & Ownership**, or an account's income link from store/driver
lists, to open its dashboard without impersonating its user. Set ownership,
percentage or fixed fees (products, delivery and rides separately), enable payout
requests, inspect products, and edit shared catalog details or per-store price
and stock. Product updates notify linked owners in their website inbox and on
mobile where push tokens are registered. Shared catalog edits do not change
store-specific prices. New ownership and fees affect future completions only.

The account directory displays approval totals and account-level payout eligibility,
filters by ownership and **Stores / owners / Drivers**, and searches account IDs,
business and linked account holder. Each account's action menu links to its
profile, ownership/payout settings and notification form, and provides approval,
rejection, suspension, reactivation and account history controls. Rejection
reasons are mandatory and visible only to admins. Store suspension prevents new
orders and payout requests but does not cancel existing orders. History shows
the latest 200 changes recorded after deployment. Only approved independent, non-suspended
accounts with payout access enabled can make new requests; balance and payment
review are separate. Existing payouts remain unchanged. Open the dashboard at
`/admin/accounts/:kind/:accountId`. Store workspaces include business analytics,
active/recent order details, profile and owner locations, assignments, fulfillment
products, reviews, products/inventory and income. Driver workspaces include
analytics, delivery queue/offers/completed deliveries, ride profile/trip/offers/
passengers/payments, commission wallet and income. Reads reuse the corresponding
operator business APIs with explicit admin account scope, without impersonation.
Delivery/ride/fulfillment actions stay with the operator.

Under **Products, income & settings**, Admin can create a store product with an
uploaded image or add an existing catalog listing to migrated store inventory.
Product plus initial inventory creation is transactional. Duplicate listings
must be edited, never overwritten; reservations stay protected. Product additions
notify the owner automatically. **Send notification** sends a targeted message to
that account holder's website/app inbox and attempts mobile push; missing linked
users and delivery failures are visible.

Store owners, including independent stores, and drivers have **Income & payouts**
links in their account/header. They can view period income, transactions, weekly
and early payout history, and available collected balances. Store owners can
switch locations. Confirmed non-cash collections fund payouts after fees,
refunds and already paid/reserved payouts; cash received directly is not paid twice.

No automatic payout provider is connected. Weekly Monday UTC scans (with restart
recovery) and **Queue weekly payment requests** reserve balances for manual admin
payment; early requests do the same. Admin transfers funds externally, enters
the real reference and confirms the manual transfer before marking a payout paid.
Insufficient-balance requests enter unreserved admin review. Admin can reject
them or confirm payment after sufficient collected funds become available; they
cannot overdraw an account. Cash transaction totals are shown for reconciliation
and are excluded from available funds.

Deploy the matching backend first. Review its initial historical import and
existing payouts before enabling payout access. Older completed records lack
ownership/fee snapshots and are initially allocated using saved amounts and
current policies; subsequent allocations are immutable. API access checks are
server-side and scoped to the signed-in user and selected database.

Validate with `node --test tests/finance.test.mjs tests/adminOperations.test.mjs tests/operatorWorkspace.test.mjs`
and `npm run build`.

## Shared notifications

Signed-in users have a notification bell in the header, with an unread badge,
paginated history, individual read and delete controls and **Mark all as read**. Updates
refresh every 30 seconds while the site is visible, on focus, and when opening
the inbox. Errors are shown with a retry action. Notifications and read state
are stored on the shared backend for the selected database and account, not in
browser storage. Switching databases or signing out clears the displayed inbox.

Deploy the backend inbox changes before this frontend. Existing order, delivery,
ride, service and admin notification send paths now also save inbox entries,
including for users without mobile push tokens. Existing mobile Expo delivery
and its device-local inbox are unchanged; mobile read and delete status are not synchronized.
History starts with events sent after backend deployment; older Expo pushes
cannot be recovered. This is an in-website inbox, not browser/OS push: updates
sent while the website is closed appear when the user returns.

## Per-store delivery and dispatch

New website and mobile product checkouts charge separately per store for the road
route store -> first drop-off -> additional drop-offs. One configured vehicle base
fee and speed surcharge apply per store, not per product or destination. Selecting
a vehicle updates all destinations from that store, not other stores. Destination
shares conserve the store route fee. Driver travel to pickup and batching detours
never add customer charges.

Nearest eligible stores receive activated orders. Rejections/timeouts try other
eligible nearby stores before the default store. Default fallback requests persist
without expiry even while offline; matching stock at the configured default can be
quoted when no open store can supply it. It must open to claim. Claiming and
rerouting need no Admin approval: rerouting offers other eligible stores a timed
chance to accept; only explicit fallback rejection enters Admin review without
cancelling payment.

Use **Store assignments** to **Claim order** / **Accept order**, prepare the package,
then **Mark package ready**. Marking ready automatically selects the package and
increases **Dispatch selected**; claiming alone does not mark goods ready or select
them. You can deselect packages or select already-ready packages manually. Dispatch
ready packages from one store with the same vehicle using **Dispatch selected**. Packages
from different customer orders may share one batch; single dispatch needs no reason.
Combined known cargo must fit the vehicle. Unknown measurements require single
dispatch. A batch stays queued without an online driver. One driver claims the
entire batch, collects all its packages, then delivers. Other stores in the same
checkout dispatch independently. Original checkout payments/refunds stay separate
from operational batches.

If an accepted older order has no **Mark package ready** button, use **Enable store
preparation** first (choose a vehicle if none was saved). This is an explicit upgrade,
not repricing: saved fees, payment records and stock reservations remain unchanged.
Older cart-wide orders upgrade all active packages together, after every store has
claimed and before any driver assignment/pickup. Then mark packages ready and
dispatch normally. Unknown-size packages dispatch singly. Deploy the backend
upgrade endpoint alongside both clients; there is no automatic migration.

Claimed requests can also be rerouted before dispatch. **Admin > Store Requests**
allows direct claim for the assigned/default eligible store, reroute, preparation
and dispatch, plus review of rejected requests. Admin rerouting reopens eligible
store attempts, keeping an offline default queue when no alternative is available.
Use **Payment, cancellation & refunds** before deleting a rejected paid request:
cancel through its checkout and reconcile any required refund first. The server
enforces these safeguards; deletion is not payment cancellation or a refund.

### Driver fallback and Admin override

For new dispatched store batches, nearby available partners are tried first,
then the nearest available company driver (any distance), then the nearest eligible
offline company driver. The offline offer persists in that driver's list; normal
claiming still requires going online and meeting vehicle/capacity checks.
Company drivers may accept, reroute or reject their offer while it remains queued.
They may also reroute/reject an accepted batch before any package is picked up.
Rejection is reviewable by Admin without pausing delivery or altering payment.
Prepared, dispatched scheduled batches appear as **Upcoming scheduled delivery**
to the designated compatible company driver, even offline. Drivers may claim
immediately, before the delivery window, or reject/reroute before pickup.
Store cards and batch offers display saved delivery windows; early claiming
does not change schedules or fees. Any enabled vehicle that fits the measured
combined load may carry a batch, regardless of its billed vehicle. Unknown-size
packages still require the explicitly selected vehicle. Normal availability,
capacity, approval and pickup safeguards remain enforced.

The dispatching store's **Reroute to another driver** reoffers the whole batch.
**Admin > Store Requests** shows company offers, assigned drivers and rejection
history, and offers **Admin assign / dispatch to driver** using an approved driver
ID. Admin can override ownership, online status, pickup proximity and prior
refusals, including claiming/dispatching from closed approved stores. Stock,
matching prices, vehicle/capacity, payment/refund, scheduling and pickup safeguards
remain enforced. No actor can reassign a batch after pickup; it requires a future
physical handover workflow. Existing saved fees are never recalculated.

Deploy the backend first and release both clients together. Existing saved orders
and quotes keep their legacy rules below; paid fees are not recalculated.
US exports use per-store pricing only for US pickup-to-hub routes.

### Legacy cart-route delivery

Previously saved grouped product checkouts share the mobile/backend cart-route behavior in
both USA and Ethio. Checkout shows one route through the customer's pickup stores
and delivery addresses, one base fee and one speed surcharge. Driver travel to
the first pickup and other customers' detours are excluded. Changing a vehicle
selector changes the vehicle for the entire cart. Per-store amounts are allocated
shares of that single fee, not extra charges. The reserved fee is fixed even when
the driver combines accepted carts.

Company Driver offers claim every pickup/drop-off in a cart together. All stores
must accept first. The route panel groups shared-store pickups across accepted
carts and blocks every drop-off route and delivery confirmation until all
pickups for that customer cart finish, across all its addresses. Other accepted
carts are checked independently.
Batching requires measured combined cargo within vehicle limits; unknown
measurements require a manually chosen single-cart vehicle.

The configured default store receives unaccepted fallback requests from all
storefronts, including unrelated ones. It can claim with matching stock/prices,
reroute, or reject for Admin review; other fallback stores retain family scope.

The Driver delivery dashboard is available to both company and partner accounts.
**Available Delivery Assignments** uses the same
`drivers/me/available-deliveries` list/claim APIs as mobile. Eligible online
drivers can claim any dispatch-ready unassigned cart or legacy delivery, not
only a designated offer. Partner drivers retain the 5 km first-pickup radius and
pre-pickup recipient privacy. The first transactional claim wins the whole cart;
vehicle/capacity, approval, availability and active-ride exclusions are rechecked
on claim, without a socket or second acceptance.

When nobody is available, unclaimed requests persist. Company drivers still see
the backlog on reopening/focus/periodic refresh while offline or full, with Claim
disabled until eligible. Company drivers can Reroute/Reject any ready unclaimed
request, including one without a designated offer. Both actions exclude only
that driver and leave the complete cart available for other eligible company
or partner drivers; it stays queued if nobody is available. Reject also flags it
in Admin's rejected delivery review without pausing delivery; Reroute does not
create a review flag. Neither action cancels the order, reprices delivery or refunds payment.
Assigned carts cannot be released this way. Partner drivers do not gain these
company response actions or company-only passenger ride controls.

Deploy the matching backend first. Existing saved quotes/orders remain on their
legacy rules. The route ordering is a dependency-aware geographic heuristic
priced using actual road legs, not a guaranteed shortest-road-route optimizer.
US-to-Ethiopia shipping uses this for the US pickup-to-hub leg only; international
shipping remains separately priced.

## Tech Stack

- React 19
- Redux Toolkit + React Redux
- React Router
- Vite
- Stripe Elements
- react-hot-toast

## Features

- Website forms use one field per row with aligned labels beside controls on
  desktop (above 640px). At 640px and below the website keeps its existing
  phone form styling rather than applying the desktop redesign. Styling covers
  customer, checkout, ride, delivery and admin forms, with visible field labels,
  consistent spacing and focus states. Checkboxes, radio choices and cart
  quantity controls retain their compact layouts; address suggestions stay
  anchored below the address input. This layout change does not alter the
  native mobile app.
- Product catalog and product details pages
- Mobile-style profile dashboard with a gold account header, edit/service/sign-out
  actions, order and delivery shortcuts, privacy/account rows and support tiles.
  Customer details remain available in an expandable section. Web shortcuts use
  existing order/checkout pages. Security Settings supports the shared mobile
  authenticator/email two-factor authentication and backup-code flows.
- Order history uses expandable cards with named payment methods and a per-order
  Track delivery action. Tracking refreshes every 15 seconds; map routes depend on
  available driver and destination coordinates and a configured browser Maps key.
- Mobile-inspired responsive storefront with category browsing, advanced catalog filters, featured products, and add-to-cart cards
- Store directory and storefront inventory browsing
- Optional store logos on company-store Create/Edit forms: upload a JPEG, PNG or
  WebP (up to 5 MB), paste an HTTPS URL, replace it or remove it. Directory,
  storefront and admin store cards show the logo or initials derived from the
  registered store name (also used if an image fails to load).
- Mobile-style ride booking with labeled saved-address badges, map/stops review,
  regular/shared rides, vehicle selection, and pay-after-ride confirmation
- Authenticated ride quotes, ride requests, ride status, and cancellation
- Cart with quantity management and checkout
- Payment flows:
	- Stripe card checkout
	- Telebirr flow
	- Bank transfer option for Ethio database mode
	- Cash on delivery option for Ethio database mode
- Auth flows:
	- Login/Register
	- Forgot/reset password
	- Email verification
- Admin dashboard:
	- Mobile-style sales control center with 24-hour, 7/30/90/365-day
	  analytics, product/delivery revenue split, payment breakdown, operations,
	  inventory, payouts, lifetime totals, recent sales and searchable tool tiles.
	- Manage categories
	- Manage products (including image upload)
	- Product-list thumbnails use the primary gallery image or legacy image,
	  with a "No image" placeholder for missing or unavailable images.
	- Manage order status and deletion
	- Low-stock alert panel with configurable threshold
	- Runtime maintenance mode ON/OFF toggle (DB-backed, no redeploy)
	- Focused management pages for company stores/drivers, applications,
	  rejected applications, suspensions, role assignments, store-owner access,
	  payouts, push broadcasts, ride pricing/pooling, driver ride verification,
	  ride termination reviews and bank/cash receipt confirmation.
- Inventory safeguards:
	- Checkout is blocked if requested quantity exceeds available inventory
	- Customer gets a clear message to lower quantity
	- Stock is synced during order creation and reflected in product pages
	- Low-stock alerts shown after checkout
	- Best-effort admin low-stock email notification request

## Company store-owner and driver website

The company workflows from the main `easy_shopping` mobile app are available on
the website using the same account, regional database and backend records:

- `/store-owner`: Company Fulfillment business overview, 24-hour and
  7/30/90/365-day sales/earnings, reviews, stock, payout balances, active/recent
  order product details and product ready/reject actions.
- `/store-owner/manage`: location selection, profile/logo editing, branches,
  catalog/category selection, per-location prices and physical stock,
  reservations, low-stock thresholds and listing removal. Stock editing requires
  the existing Admin inventory migration; this does not create shared catalog
  products or categories.
- `/store-owner/assignments`: 15-second refresh, timed accept/reject decisions,
  and no-expiry fallback claim/reroute/reject decisions. Rejecting a fallback
  requests Admin review, not a payment cancellation or refund.
- `/driver` (also `/driver/deliveries`): Delivery Dispatch, rolling income,
  recent/today completions, offers, claim/reroute/reject, ordered pickup/drop-off
  queue, recipient contact, live GPS, road routes and delivery confirmations.
  International assignments include a hub-to-recipient preview. Enable live GPS
  and choose **Show current driving route** for the road route, distance and ETA
  from the driver to the hub; after hub pickup it switches to the recipient.
  Confirm delivery with proof. Verify mapped locations. Customer-collection
  packages are completed separately. Live route calculations require the
  backend Routes API key, and the in-page map requires the browser Maps key.
- `/driver/rides`: the mobile-style Home, My Rides, Earnings and Profile
  sections, expiring offers, passenger trips, service modes, shared intake,
  Admin-verified vehicle changes, driver-photo refresh, safe booking termination
  and cash-received confirmation. `/driver/rides/trip` expands the passenger map
  with start-trip, next-stop confirmation, passenger counts and customer calls.

On phone-sized website screens, **Store Owner replaces Stores only for company
store owners**. **Company Driver is added only for company drivers**. Dual-role
accounts see both. Customers keep Stores; partner and Admin accounts are not
treated as company operators, matching the mobile role rules. Desktop navigation
also links to eligible company dashboards. Authentication and profile edits
preserve company-role flags, and saved sessions refresh their server profile on
startup. Backend authorization remains authoritative for every operation.

This is a website port, not a change to the native apps. Browser GPS needs
permission and HTTPS (or localhost); background tracking is not guaranteed.
Enable GPS and keep the relevant work page open. Stop confirmation/termination
reports a fresh position before submitting. Embedded maps require
`VITE_GOOGLE_MAPS_BROWSER_KEY`; external Google Maps navigation remains available.
Passenger road paths use `/rides/me/route`; no straight-line route is invented
when routing fails. Driver photos use the existing signed Cloudinary upload and
90-day server policy. A phone browser may open its front camera; desktop browsers
offer file selection. Calls use the device's `tel:` handler. Availability and
approval are controlled by Admin, as in the mobile company workflow.

Analytics show server data, not local estimates or fallback zero balances.
Payout balances do not transfer money. Cash confirmation records receipt only
after the driver confirms actual payment. Deploy the shared backend endpoints
before using these pages; Maps, Cloudinary and payment-provider configuration
still apply. Automated fixtures do not perform real deliveries or payments.

## Shared mobile/web administration

`/admin` is the mobile-inspired overview. Its sales figures come from the same
`GET /orders/admin/dashboard` endpoint as mobile, not locally calculated demo
data. Revenue reflects completed orders, split into product sales and delivery
income; order counts use the backend's rolling windows. Figures follow the
selected regional database. The server inventory low-stock metric uses each
product's `minStock`; the Inventory tool's alert threshold is a separate
browser-local preference, as on mobile.

The scrollable admin tool bar and Manage tiles link to focused catalog,
category, order, inventory, bank, service-request, delivery, maintenance and
social sign-in screens under `/admin/tools/:section`, along with:

- `/admin/operations/stores`: company stores, approval queues, nearby inventory,
  rejected applications and inventory migration.
- `/admin/operations/drivers`: company driver creation/editing, onboarding,
  approvals/rejections, suspension/reinstatement, availability and nearby work.
- `/admin/operations/store-owners` and `/admin/operations/roles`: owner onboarding
  and access, plus assignment of existing users to driver/store-owner roles.
- `/admin/operations/payouts`: regional settlement filters, paid/rejected records
  and weekly settlement batches. **Marking payouts paid records settlement; it
  does not move money or trigger a bank transfer.**
- `/admin/operations/broadcast`: push broadcasts through the shared backend.
  This targets registered mobile push tokens, **not web push subscriptions**;
  provider configuration and recipient tokens are required, and delivery is not
  guaranteed. Provider failures are shown instead of reporting false delivery.
- `/admin/rides`: shared ride/pooling pricing, company-driver vehicle class and
  seat verification, termination review, and ride payment receipt confirmation.
- `/admin/delivery`: shared vehicle capacity/pricing, delivery windows,
  packaged product measurements and driver vehicle availability.
- `/admin/international-payments`: FX policy/current-rate/history and USA hub,
  tariff and product export approval; `/admin/delivery-payments` verifies shared
  checkout payments, handles cancellation/refund records and shipment tracking.

All pages require a signed-in admin and use existing admin-protected backend
APIs and the selected database header. There is no separate web admin datastore.
Configuration, approvals and payment actions are shared with mobile. A production
backend exposing these existing mobile endpoints is required. Maps, FX provider
fetches, social sign-in, payment gateways, email and push continue to require
their server/browser credentials and external services. Shipping configuration
does not book carriers or buy labels. No live payouts, broadcasts, approvals or
real payment confirmations are performed by the automated UI checks.

Store logos use the existing shared `Store.logo` field and Cloudinary signing
integration (`eshop/stores` folder); no database migration or new credentials
are needed if product-image uploads already work. Deploy the matching backend
before the clients. A selected image is uploaded first, then saved to the store
only when the form is submitted. Cancelling the form preserves the saved logo;
removing it and saving switches both clients to initials. Old Cloudinary assets
are not automatically deleted, to avoid removing images still in use elsewhere.

## Requirements

- Node.js >= 22.13.0
- npm

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables in a `.env` file (see below).

3. Start the dev server:

```bash
npm run dev
```

## Environment Variables

Create `.env` in the project root:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_ENABLE_TELEBIRR=false
VITE_MAINTENANCE_MODE_PATH=/settings/maintenance
VITE_MAINTENANCE_MODE_METHOD=PUT
VITE_HOME_GENERAL_GRAPHIC_URL=
```

Notes:

- If `VITE_API_BASE_URL` is not set:
	- Dev defaults to `/api/v1`
	- Production defaults to `https://easy-shop-server-wldr.onrender.com/api/v1`
- Stripe card forms load the current publishable key from the backend; configure
  matching backend secret and publishable keys for the selected mode.
- Set `VITE_ENABLE_TELEBIRR=true` only when the backend Telebirr env vars are configured.
- If Telebirr backend env vars are missing, keep `VITE_ENABLE_TELEBIRR=false` so checkout falls back to supported methods.
- Telebirr checkout is live-only: mock Telebirr responses are rejected and orders will not be placed.
- `VITE_MAINTENANCE_MODE_PATH` defaults to `/settings/maintenance` and should match backend route.
- `VITE_MAINTENANCE_MODE_METHOD` defaults to `PUT` for admin updates.
- `VITE_HOME_GENERAL_GRAPHIC_URL` controls the Home page graphic shown above the featured products section.
- If `VITE_HOME_GENERAL_GRAPHIC_URL` is missing or fails to load, Home page falls back to `src/assets/hero.png`.

## Available Scripts

- `npm run dev` - Start local development server
- `npm run start` - Start Vite via npx
- `npm run build` - Build production bundle
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint
- `npm test` - Validate delivery allocation, shared fees, route coordinates, cart recovery, and ride booking contracts

## Shared mobile / web delivery

### Social sign-in and two-factor authentication

Changing the region dropdown signs the customer out and opens `/login` for the
selected region. Both the header and login store selector clear the previous
session and pending social handoff. A full navigation clears in-memory account
data; region-specific carts remain separate and the customer can sign in again.

- Website Login and Register show Google, Apple and Facebook only when the
  existing Admin > Social sign-in provider switch is ON. Settings refresh every
  30 seconds and on window focus; starting a sign-in rechecks the switch. Failed
  settings lookups hide social buttons with an error, leaving email sign-in
  available. The shared backend also enforces switches at start, callback,
  code exchange and social 2FA verification. Turning a provider off does not
  disable password sign-in or revoke existing sessions.
- OAuth uses a full-page redirect through the shared backend, with a random
  per-tab PKCE verifier. Only a short-lived handoff code returns to `/login`;
  provider tokens and client secrets never go into frontend configuration.
  The verifier is removed from session storage at exchange. Unfinished
  handoffs expire after ten minutes; 2FA challenges stay in memory only.
- The server must allow the exact website callback in its existing
  `OAUTH_APP_REDIRECT_URIS` comma-separated allowlist. **Preserve mobile entries**
  such as `addugeneteshop://auth`, and add `https://addugeneteshop.com/login`.
  Add `https://www.addugeneteshop.com/login` only if that hostname serves the
  site. For development add the actual origin and port, for example
  `http://localhost:5173/login` and `http://127.0.0.1:5173/login`.
  These are app handoff URLs, not the provider's authorized redirect URLs.
- Provider dashboards must use the shared backend callback:
  `<OAUTH_CALLBACK_BASE_URL>/users/auth/social/callback/google` (or `apple`,
  `facebook`), with the existing HTTPS API base including `/api/v1`.
  Configure provider credentials **only on the backend**:
  `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, `FACEBOOK_CLIENT_ID` /
  `FACEBOOK_CLIENT_SECRET`, or `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`,
  `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`. Do not alter working mobile credentials
  without verifying their shared callback configuration. Keep each provider OFF
  until credentials, callback URLs, consent/review requirements and real sign-in
  are verified. ON is an availability switch, not a credential-health check;
  unconfigured providers return an explicit error and do not create a session.
- Profile > Security Settings supports authenticator-app enrollment with a
  **locally generated QR code** and manual key, verified-email enrollment,
  enabling/disabling 2FA, email code resend, and replacement backup codes.
  Setup secrets and backup codes are never sent to a third-party QR service or
  persisted by the frontend. Save the displayed single-use backup codes before
  closing their modal. Refreshing or browser navigation can lose unsaved codes;
  the page warns on unload and recovery options can generate replacements.
- Security Settings > Sign-in Providers > **Link Google** safely links a password
  account through the existing authenticated `social/link/start` and
  `social/link/exchange` backend endpoints. Confirm the current password and,
  when enabled, the current second factor or a backup code. Choose the Google
  account with the same email; accounts are never merged solely by email.
  Linking preserves the existing session, region, profile, purchases and 2FA.
  The flow reuses the allowlisted website `/login` callback and per-tab PKCE,
  then returns to Security Settings. Passwords and factor codes are sent only
  to the backend, never stored or included in redirect URLs. Deploy the backend
  linking endpoints before using this control; the Google availability switch
  must be ON.
- Password and social sign-in both stop at the server's 2FA challenge until a
  valid verification or backup code is accepted. No access token or user session
  is stored for a challenge. Verification uses the original sign-in database,
  including automatic password-login region fallback.
- The existing backend auth prerequisites still apply: shared auth collections,
  `AUTH_ENCRYPTION_KEY` configuration and working email delivery for email codes.
  Expired, invalid and rate-limited requests surface server errors. Backend
  verification remains authoritative; do not enable 2FA in production without
  checking code delivery and recovery on a test account.

The website uses the existing Express API from `D:\MERN_COURSE\backend`, also
used by the mobile app at `D:\MERNMobileApp\easy_shopping`. Do not run a second
web-only delivery backend or duplicate inventory, pricing, orders or dispatch.
Point both clients to the same API deployment and select the same regional
database. The existing Vite proxy sends `/api` to `http://localhost:3001`;
start the shared backend on that port for local development, or set
`VITE_API_BASE_URL` to its `/api/v1` URL.

### Ride booking

- `/rides` follows the mobile app's Your trip, Map & stops, Select ride, and
  Trip summary flow. Regular rides support up to 12 ordered stops; shared rides
  have one pickup and one drop-off. The final drop-off passenger count is
  balanced automatically and all passengers must be accounted for.
- Every stop includes a delivery/stop label and contact phone. **Save address
  as badge** persists the address through the shared `/stores/delivery-addresses`
  API, making it reusable on both web and mobile. Selecting a badge fills the
  active stop, including its label. Label/contact edits can update a selected
  saved address; location edits detach it so saving creates a new address.
  The current account address is also offered when available in the region.
- Search suggestions and the interactive route preview use
  `VITE_GOOGLE_MAPS_BROWSER_KEY` (Maps JavaScript, Places and Routes API access).
  Without it, manual entry, saved badges and server-calculated fares still work.
  During Map & stops, clicking the map reverse-geocodes the active stop through
  the shared ride API. **Use my current location for pickup** requests browser
  location permission explicitly; denied/unavailable GPS shows an error and
  leaves manual entry available.
- Changing addresses, passengers, stop order or ride mode invalidates prices.
  The shared backend verifies addresses, calculates road fares and expires
  quotes. Selecting a vehicle or reviewing a summary does not request a driver;
  only **Request driver (pay after ride)** does. No payment is collected during
  booking. Backend ride and saved-address endpoints remain shared with mobile.

### Customer checkout

- Both cart checkout modes share the mobile-style product list: round product
  thumbnails (including gallery images), store labels, minus/plus quantity
  controls, line totals, clear-cart confirmation and a products subtotal.
  Missing or failed images use a local parcel placeholder. Proceed to Checkout
  starts the shared checkout's separate Address, Delivery, Payment and Order
  Summary screens without creating an order or payment. Address quantities are
  validated before delivery; delivery/payment choices use mobile-style cards.
  Reservation happens only after review. Back/edit actions restore this tab's
  address, allocation, currency and delivery-speed draft and require a fresh
  quote after address or speed changes. Prepared payments use their saved state.
  The cart subtotal and Proceed to Checkout button stay visible while scrolling,
  above the mobile navigation bar, so the Address step remains easy to reach
  even with a long cart.
- When `GET stores/delivery-config` returns `enabled: true`, `/cart` uses
  vehicle-based delivery instead of the legacy single-address checkout.
  Errors loading configuration are displayed, never treated as disabled.
  With the gate off, legacy main-catalog checkout remains available.
  Storefront purchases require the shared delivery gate; they cannot silently
  fall back to unconstrained catalog purchases.
- Add up to ten drop-offs, reuse/save/edit/delete private addresses, and allocate
  each cart item's whole quantities across recipients. Every unit must be
  allocated exactly once. ZIP is optional in Ethiopia.
- Standard, Express and Scheduled delivery use the shared server policy and
  saved delivery windows. The server geocodes addresses and calculates Google
  driving distances, selects stock/pickups and returns suitable vehicles.
  Missing domestic package measurements require manual vehicle selection.
- Preview fees follow the mobile nearby-store/vehicle grouping rule, including
  exact cent splitting. Server preparation revalidates and reserves stock
  atomically; the saved reservation total is authoritative.
- Domestic Ethiopia supports bank transfer, configured ETB Telebirr and cash; domestic USA supports
  bank transfer, Stripe card and cash in both development and production.
  Admin > Tools > Payment Methods independently controls cash, bank, card and
  Telebirr for USA and Ethio on both clients. Absent switches default ON.
  Clients refresh availability every 30 seconds and on focus; the backend
  rejects stale/disabled choices. Checkout shows "Payment is temporarily
  unavailable. Please try again later." when no eligible methods remain.
  Settings errors block new submissions and are displayed explicitly.
  FX, international and service payments still do not offer cash.
  Telebirr also supports domestic grouped ETB products and post-ride ETB fares.
  Enabling a switch does
  not supply provider credentials or enable unsupported currencies.
- Deploy the matching backend before either client. Public
  `GET /settings/payment-methods` and Admin-only partial
  `PUT /settings/payment-methods` (`{"methods":{"cash":false}}`) use the
  `x-database-name` region, without changing the Admin's login region.
  Saved grouped reservations, ride payment methods, existing card intents,
  receipts, callbacks and refunds can still reconcile after disabling.
  Legacy order creation is a new submission and is blocked for disabled
  methods; coordinate maintenance around any already-paid legacy orders.
  Customer website ride receipts now support bank, USA card and cash payment.
- Pickup selection ranks all stock/price-eligible stores, including the default
  store, by distance to the verified delivery destination. Whole-cart stock and
  storefront-family rules still apply. Existing orders retain their pickup;
  recalculate an unprepared quote after deploying backend ranking changes.
  Driver pickup navigation starts at live driver GPS and ends at that assigned
  pickup; drop-off navigation goes from driver GPS to the recipient. Driver
  navigation does not silently substitute a store or browser-chosen starting
  point when GPS is unavailable.
- The cart's **Payment currency & destination** selector also offers Ethiopia
  purchases paid in USD, **Pay USD - ship Ethiopia products to USA**, and USA
  products paid in birr and shipped to Ethiopia.
- **Pay USD - deliver in Ethiopia** lets customers in USA pay for Ethiopian
  family without international shipping. Enter the Ethiopian recipient's address;
  ZIP is optional. Address suggestions retain their Google place ID for server
  verification and saved addresses. Card availability still follows Ethiopia's
  Admin switch and dedicated USD merchant configuration.
  Both reuse the mobile API's daily FX policy. New quotes/reservations require
  an enabled rate applied strictly under 24 hours ago; prepared payments retain
  their saved rate and amount even when the policy later expires or is disabled.
- In **Admin > International Payments**, independently switch the two Ethiopia
  product services on or off; switch to the USA shopping region to control
  birr-paid USA-to-Ethiopia shipping. Turning a service off blocks new product
  quotes and reservations, not prepared payments or shipment processing. Each
  enabled service still requires the regional exchange policy and any applicable
  shipping and payment configuration. USD payments for quoted services are separate.
- Ethiopia USD product/service payments support explicitly USD-tagged bank
  accounts and, when enabled by the API, the dedicated Ethiopia USD Stripe
  merchant. Converted card payments never substitute the native merchant key.
  Cash is excluded. Product/service costs stay ETB; USD payments divide by the
  saved birr-per-USD rate.
- Ethiopia-to-USA product checkout accepts USA recipients but routes Ethiopia
  drivers only to an Ethiopian consolidation hub. **Ethiopia > Admin > Intl
  Shipping** configures the independent hub, USD shipping tariff, USA final
  delivery fee and export-approved products. Complete package measurements are
  required. The locked USD total converts goods/hub delivery once, then adds
  exact USD shipping and final-delivery fees; shipping is charged once per
  recipient. Card and USD bank transfer use existing Ethiopia admin switches.
  Bank transfers hold inventory in `bank_review` until verified. Carrier booking
  and USA delivery are Admin-managed, not automatic label purchases. Tracking
  uses `arrived_usa` before final `delivered`; customs/duties are excluded.
  Domestic Ethiopia delivery and the USA-to-Ethiopia flow remain available.
- USA-to-Ethiopia checkout accepts Ethiopian recipients, reserves US inventory
  and routes US pickups only to the consolidation hub. Shipping is charged once
  per recipient using the server's weight/volume tariff, with a separate configured
  Ethiopia final-delivery fee for delivery only, excluding customs/duties. Products, hub route fees and
  shipping remain USD; their combined total is converted to ETB. Payment is
  **ETB bank transfer or live Telebirr gateway**, independently controlled by
  the USA admin payment switches. Bank accounts must be explicitly ETB-tagged
  in the USA database. Telebirr uses the locked total and a saved payment link;
  after paying, return to checkout and check payment status. The server queries
  the gateway before fulfillment; redirects never prove payment. Pending gateway
  orders retain stock until payment succeeds or the gateway confirms closure.
  Submitted bank transfers enter `bank_review`, keep stock reserved, and
  block fulfillment until Admin verifies the actual funds. Never pay again
  while a receipt is under review.
- `/service-requests` offers **Accept Admin quote & pay in USD** for eligible
  ETB-quoted Ethiopia services and a resume link for existing payments. Service
  totals come only from the saved Admin quote, not the cart. Service payments
  never remove cart items. Submitted/paid service cancellation requires support
  review and manual refund handling; no automatic service refund is provided.
- `/delivery-checkouts/:id` resumes a quote/reservation, including one created
  on mobile. The browser saves the quote ID before reservation or payment.
  Before calculating a new route/quote, the browser verifies that saved ID with
  the server. Unreserved quotes can be replaced; missing or cancelled records no
  longer block checkout. Completed purchases reconcile the cart. Unpaid
  reservations and bank transfers under review retain their resume/status link
  and duplicate-payment protection, even when their expiry time has passed.
  Network/authorization failures do not silently discard payment recovery data.
  Checkout errors have a labeled red alert; active previous-checkout notices
  use an amber warning with a clearly marked recovery link.
  On interrupted requests, refresh that checkout rather than start another
  payment. Card payments use the group's existing server PaymentIntent;
  bank transfer submits one combined sender/reference. Only purchased cart
  quantities are removed on placement (or export bank-review submission), with
  persisted completion IDs to prevent repeated cart removal after refresh.
- `/delivery-checkouts` shows saved receipts, child deliveries, cancellations,
  refund status and live driver markers/status (15-second polling).
  It also shows converted payment receipts, saved rates, international recipient
  shipments, carrier/tracking details and milestone history. A US driver
  delivery marked complete means arrival at the hub, not final Ethiopian delivery.

Nearby stores can share a delivery **price**, but fulfillment and tracking
remain per store, exactly as in the current mobile/backend implementation.
This does not introduce a new optimized consolidated multi-stop dispatch model.

### Admin and company driver operations

- `/admin/delivery`: configure shared vehicle activation, capacities and regional
  route rates, delivery-speed policies, optional product package measurements,
  and existing company drivers' vehicle type/assignment availability. Account
  onboarding/approval stays in the existing mobile/Admin API flow.
- `/admin/delivery-payments`: inspect combined bank receipts, confirm actual
  received funds, cancel child deliveries, reconcile Stripe refunds and record
  bank refunds already sent. Confirmation is never proof of payment by itself:
  Admin must verify funds in the actual bank account.
- `/admin/international-payments`: configure this region's independent FX
  enablement/provider/automation, apply or fetch a daily rate, and inspect
  history/failures. Saving settings does not renew a rate. In the USA region,
  also configure the server-geocoded US hub, shipping tariff/limits and explicit
  per-product export approval. Only approve legally shippable products with
  complete accurate measurements. No carrier booking is made automatically.
- Admin bank-account forms explicitly select USD or ETB and list both
  currencies. At `/admin/delivery-payments`, verify/reject international bank
  receipts and advance shipments sequentially:
  `awaiting_hub -> at_hub -> shipped -> arrived_ethiopia -> delivered`.
  The server requires paid orders and completed US hub pickups; export requires
  carrier/tracking and final delivery requires a proof/recipient-confirmation note.
- `/driver/deliveries`: approved company-driver accounts see the same offers and
  ordered active queue as mobile, claim/reroute/reject offers, confirm pickup,
  request Google driving routes for the current leg, and confirm recipient
  drop-off. Server permissions and dispatch eligibility remain authoritative.
  GPS sharing is opt-in and stops when disabled or the page unmounts. It uses
  the mobile company's `rides/me/location` endpoint; keep the page open.
  Browser background tracking is not guaranteed. This is not the partner-driver
  marketplace dashboard.

### Setup and rollout

1. On the shared backend, configure `GOOGLE_MAPS_API_KEY` for **Geocoding** and
   **Distance Matrix**, and `GOOGLE_ROUTES_API_KEY` for **Routes API**, with
   billing and appropriate server restrictions. These keys never belong in
   frontend environment variables. Google failures are displayed; no
   straight-line pricing or route fallback is used.
2. Complete the backend's existing per-store inventory migration in each region
   using its documented Admin/mobile flow (replica-set transactions required).
   Verify approved/open pickup stores, real pickup coordinates and inventory.
   This web implementation does not run migrations or enable production gates.
3. Configure active regional bank accounts, Stripe merchant keys for USA,
   approved company drivers and vehicle compatibility. Enable vehicles and
   shared delivery through Admin only after these prerequisites are ready.
   For Ethiopia USD cards, configure `STRIPE_SECRET_KEY_ETHIOPIA_USD` and
   `STRIPE_PUBLISHABLE_KEY_ETHIOPIA_USD` on the backend with the matching
   `STRIPE_MODE` (live in production)
   USD-capable merchant; the server supplies the public key after reservation.
   For cross-currency purchases, configure the region's FX policy and
   matching-currency bank accounts. For USA exports, also configure hub/tariff,
   complete packaged measurements and explicit product export approvals.
4. Optionally set `VITE_GOOGLE_MAPS_BROWSER_KEY` to a **separate**, HTTP-referrer
   restricted key with **Maps JavaScript API**, **Routes API**, and
   **Places API (New)** enabled,
   and enable billing. The preview uses the current JavaScript Routes library,
   not Directions API (Legacy), which is unavailable to new Cloud projects.
   This adds
   embedded pickup/drop-off/driver markers, in-app driving-route previews and
   the driver's server-returned Google road polyline. Browser previews never
   replace server pricing, and supplied driver polylines avoid another browser
   directions request. Route-preview failures are shown explicitly.
   Without the browser key, external Google Maps navigation links still work;
   they open a new tab. Rebuild/restart the frontend after configuring the key.
   The directions action uses a wrapping block layout so it cannot overlap
   adjacent delivery details on narrow screens.
   Browser GPS requires HTTPS or localhost and location permission.
5. Validate real Google routes, Mongo transaction concurrency, dispatch,
   mobile/web cross-device status updates and live payment/refund recovery in
   staging before rollout. Unit and mocked browser tests do not validate live
   Google authorization, database deployment or bank funds.

### Browser Google Maps setup

Route previews draw the returned Routes API path with a Maps JavaScript
polyline, without depending on the route object's `createPolylines` helper.
Renaming a key's display name in Google Cloud does not change its value.
If production reports "This page didn't load Google Maps correctly", inspect
the browser console for the specific Google Maps error code; route-rendering
errors and key authorization errors are separate problems.

1. In [Google Cloud Console](https://console.cloud.google.com/), create or select
   a project and link a billing account. Enable **Maps JavaScript API**,
   **Routes API**, and **Places API (New)** in APIs & Services > Library.
2. In APIs & Services > Credentials, create an API key for the website only.
   Under **Application restrictions**, select **Websites (HTTP referrers)**.
   For production, allow `https://addugeneteshop.com/*`. Add
   `https://www.addugeneteshop.com/*` only if that hostname serves the website.
   Under **API restrictions**, restrict the key to **Maps JavaScript API**,
   **Routes API**, and **Places API (New)**. Save the restrictions.
3. Prefer a second browser key for development, restricted to the same APIs and
   your actual development addresses, such as `http://localhost:5173/*` and
   `http://127.0.0.1:5173/*`. If Vite chooses another port, explicitly allow that
   origin too. Do not change the mobile or backend keys or their restrictions.
4. Create or edit the Git-ignored `.env.local` in this frontend directory:

   ```dotenv
   VITE_GOOGLE_MAPS_BROWSER_KEY=YOUR_RESTRICTED_DEVELOPMENT_BROWSER_KEY
   ```

   Replace the placeholder locally; do not commit the key or paste it into chat.
   Restart `npm run dev`. For production, set the same variable to the production
   browser key in the frontend hosting provider's **build environment**, then
   rebuild and redeploy. Vite embeds `VITE_` values in the built browser code:
   this key is public, so referrer/API restrictions are essential.
5. Configure billing budget alerts and appropriate API quotas. Budget alerts do
   not impose a spending cap. Open checkout's Delivery stage and confirm that
   both the map and driving route render. If authorization fails, check the
   browser console and Google Cloud metrics without sharing key-bearing URLs.
   Common causes are an unlisted hostname/port, a disabled API, inactive billing,
   or restrictions that have not propagated yet.

### Delivery and ride address suggestions

Each delivery drop-off has a separate **Search delivery address** input above
the editable address fields, matching the mobile app. Type a street, building
or landmark, then select a suggestion to fill the fields below. Searching alone
does not replace the current address. A selected suggestion shows its map location;
apartment/unit and contact details remain editable.

The shared address autocomplete is also available for legacy shipping checkout
and ride pickup/drop-off. Look for "Search pickup location" or
"Search drop-off location". These hints appear when the field is empty;
existing addresses remain visible and editable. Type at least three
characters, then choose a Google suggestion with the mouse or Arrow keys and
Enter. Escape closes suggestions. Selection fills street, city, postal code
and country while preserving apartment/unit and contact details. Delivery and
ride drafts also retain the selected place ID and coordinates; the backend
still verifies destinations and calculates authoritative routes and prices.
Editing address fields clears the selected place metadata to avoid routing
to an old pin. Suggestions are restricted to USA or Ethiopia when the address
country matches those regions, including Ethiopian export recipients.

Enable **Places API (New)** and add it to both browser keys' API restrictions.
Suggestions use debounced requests and a separate billing session per input.
Without a browser key, or when lookup fails, manual entry remains available
with an explicit notice. Google performs the suggestion/detail lookups, so
normal Google Maps usage charges and terms apply.

## Inventory and Low-Stock Behavior

### Purchase Validation

Before payment/order proceeds, checkout validates cart quantities against live inventory.

- If quantity > stock:
	- Transaction is stopped
	- Customer is prompted to lower quantity
	- Payment state is cleared

### Stock Synchronization

On successful order creation, the app:

1. Calculates remaining stock per purchased product
2. Saves stock overrides locally for immediate UI consistency
3. Sends best-effort product stock update requests

### Low-Stock Threshold

- Default threshold: `5`
- Configurable from the admin dashboard low-stock panel
- Persisted in browser localStorage

### Admin Notification (Email)

When low-stock is detected after checkout, the frontend sends a best-effort notification request to one of these backend endpoints:

- `POST /orders/notify-admin-low-stock`
- `POST /notifications/low-stock`
- `POST /users/notify-admin-low-stock`

If none exists on the backend, checkout still succeeds and the app reports that admin email notification could not be confirmed.

## Routing Overview

- `/privacy.html`, `/terms.html`, `/account-deletion.html` - Public static legal pages (no login or API access required)
- `/privacy-policy` - Legacy app route opening `/privacy.html`, including during maintenance
- `/` - Home/Catalog
- `/products/:id` - Product details
- `/cart` - Cart + checkout
- `/stores`, `/stores/:id` - Store directory and storefront product listings
- `/rides`, `/rides/mine` - Ride booking quotes and ride history (sign-in required)
- `/orders` - User order history (auth required)
- `/admin` - Admin dashboard (admin auth required)
- `/login`, `/register`
- `/forgot-password`, `/reset-password`
- `/verify-email`
- `/payment/success`, `/payment/cancel`

Storefront inventory can be browsed on the website, but the existing web checkout does not yet support store-specific inventory reservations. Use the mobile app to purchase those items. Ride booking and status updates use the shared ride API; live map tracking and post-trip payment remain in the mobile app.

## Google OAuth branding links and policy deployment

### Admin social sign-in switches

The Admin Dashboard's **Social sign-in** panel reads and updates
`/settings/social-login`. Google, Apple, and Facebook each have an independent
toggle. Only authenticated admins can save partial boolean maps such as
`{ "providers": { "google": true } }`; omitted providers are unchanged.
Each switch applies across all regions and development/production clients
connected to the same backend, stored in its default database. New settings
default to OFF. Existing shared switch values are inherited until each provider
is explicitly saved, preserving current availability during upgrade.

Deploy the backend setting endpoints before deploying this dashboard and the
matching mobile update. Existing mobile login screens refresh within 30 seconds
while open and on focus/foreground; the backend blocks disabled social flows
for the selected provider at start, callback, handoff exchange, and social-origin 2FA completion. Email
sign-in and existing sessions remain available. The website currently provides
both email and enabled provider sign-in buttons; this panel manages the shared service.
Provider credentials and callbacks must still be configured separately.
Old admin clients can still submit `{ "enabled": true/false }` to set all three
providers together; update both admin clients to use independent toggles. New
clients require the provider-map response, so deploy the backend first.

After reviewing the policy and Terms of Service, run `npm run build` and deploy
the resulting `dist` directory to the existing `addugeneteshop.com` website.
Vite copies the legal pages from `public` into `dist`; deploy the entire output,
not just the JavaScript assets. The existing Apache configuration lets real files
pass through before the SPA fallback. On other hosts, ensure these HTML files
are served before the catch-all SPA rewrite.

Use these exact public URLs in Google Auth Platform > Branding:

- Application home page: `https://addugeneteshop.com/`
- Privacy policy: `https://addugeneteshop.com/privacy.html`
- Terms of service: `https://addugeneteshop.com/terms.html`
- Authorized domain: `addugeneteshop.com` (no scheme or path)

Verify ownership of `addugeneteshop.com` in Google Search Console using an account
associated with the Google Cloud project. Add the requested DNS TXT record at
your DNS provider without replacing existing email, hosting, or verification
records. Hosting these pages on your existing site does not require switching
DNS to GitHub Pages.

Check all URLs in a private browser window after deployment. They must be
publicly accessible over HTTPS, match the app's identity, and show the actual
policy rather than the SPA's not-found page. The homepage footer links to the
policies. Review the terms with the business/legal operator before publishing;
no universal refund deadline, arbitration requirement, or governing jurisdiction
has been invented.

Branding URLs are not OAuth callbacks. Keep the web OAuth client's redirect URI
aligned with the backend's exact Google callback URL. If that backend uses a
different host, verify Google's authorized-domain requirements for that host
separately; do not change callbacks to the policy page.

The mobile app's `assets/common/legalLinks.js` now points to these domain URLs.
Deploy the public pages before releasing the mobile update. The mobile repository
also retains GitHub Pages policy copies; keep shared disclosures consistent when
changing either copy. This deployment does not change backend authentication.

## API Expectations

The frontend expects a backend with categories, products, orders, auth/account, and payment endpoints.

Core examples used by this app:

- `GET /products`, `GET /products/:id`, `PUT /products/:id`
- `POST /orders`, `GET /orders`, `GET /orders/get/userorders/:userId`, `PUT /orders/:id`, `DELETE /orders/:id`
- `POST /stripe/create-payment-intent`
- Auth/account endpoints for login/register/password reset/email verification

## Notes

- API requests are made through `src/api/client.js` to ensure consistent timeout, auth token, and `x-database-name` handling.
- Database selection is stored in localStorage and sent in headers to support multi-database behavior.

## Runtime Maintenance Mode

The app now supports a maintenance switch controlled from the admin dashboard.

- Status endpoint (public): `GET /api/v1/settings/maintenance`
- Toggle endpoint (admin-only): `PUT /api/v1/settings/maintenance` with body `{ "enabled": true|false }`
- Setting is persisted per selected database through `x-database-name`, so each DB can have its own maintenance state.
## Verified reviews and ride participant profiles

**Admin > Reviews** has separate regional product, delivery, ride and service
switches, all off by default. Disabling hides ratings/reviews and blocks new
submissions while preserving records. Availability refreshes every 30 seconds,
on browser focus and navigation. Admin can inspect recent reviews by type.

Delivered orders expose **Review product** and **Review delivery experience**.
Completed ride details expose **Review your driver**; driver completed history
exposes **Review ride customer**. Completed service history exposes fulfillment
reviews. Reviews are immutable: one per participant/transaction/product or subject,
1-5 whole stars, optional text up to 2000 characters. Product details show public
review text without author names. The first verified product review replaces the
previous manually entered card rating with the verified aggregate.

Ride booking prompts for an optional photo with camera/file selection or skip.
Assigned drivers see customer photo, joined date and ride reviews; customers see
assigned driver photo, joined date, reviews, car make/model/type/color and plate.
Historical joined dates derive from the profile record's creation timestamp.
Admins retain operational review access; strangers cannot inspect ride profiles.

Deploy the matching backend first. Its regional partial unique Review index and
MongoDB replica-set transactions are required before enabling reviews.
Validation: `node --test tests/reviews.test.mjs tests/rides.test.mjs`; `npm run build`.

## Visual design direction

Store Income & Payouts uses matching yellow actions, navy balance headings,
currency/period controls, income summary cards, colored balance rows, and payout
history cards. This is UI-only: ETB/USD separation, manual payment confirmation,
request validation, payout access, and admin product/settings tools are unchanged.

Admin individual-store accounts use the reference dashboard arrangement:
section and period controls, last successful refresh, Business Performance,
colored Gross Activity rows, Products & Inventory, then stock and recent activity.
This is presentation-only; account-scoped requests, permissions, calculations,
and product/income/notification workflows are unchanged. Gross totals do not
invent a payout currency; use Income & settings for currency-specific balances.

The shared website palette and store business dashboard follow the mobile
reference: yellow primary and selected actions, navy headings, light backgrounds,
rounded cards, and distinct metric colors. For new and updated screens, reuse
the shared palette and panel styles, retain text labels alongside color, provide
visible keyboard focus, and verify responsive layouts and loading and error
states. Existing page-specific styles still need individual review when
bringing every screen into alignment.

## International inbound hub

Customers can follow destination shipment stages and tracking codes, review customs charges, pay by the available regional method, and confirm released pickup packages from a checkout or delivery history. Admins configure the inbound hub at `/international-hub`; Admins and the configured hub-store owner use that page to receive shipments, record charges, clear customs, release packages, assign drivers, and log pickup handovers. Approved drivers see international assignments in Driver Dispatch and record pickup and delivery proof. Hub/driver operations use the signed-in destination region, while customer charge payments stay in the order's origin region.

For missing package links at customs, a destination Admin can verify and link eligible orders registered in the original checkout using the reconciliation control. This does not record customs collection or waive charges. If no eligible records exist, investigate the original checkout and restore missing order records from a verified backup.

At **Collect from customs**, select the packages received (or select all pending packages) and record collection. The hub can save partial collections, but release stays locked until all active packages have been collected and customs charges are paid or waived.

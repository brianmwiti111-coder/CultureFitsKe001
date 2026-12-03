# CultureFitsKe

Football jerseys and sportswear storefront built on the user-approved Lovable platform: TanStack Start, React, Tailwind v4 and Lovable Cloud.

## Available
- Football-night storefront, original generic jersey photography and seven catalog categories from shared price defaults.
- Database-backed shop filters, product detail, size stock, eight customisation fonts, name/number preview and browser-only cart.
- Customer profiles, account wishlist, reviews, order requests and My Orders.
- Owner dashboard, stock editing, product soft deletion, delivery fees, order status and settings.
- Owner-only shop logo replacement from Admin → Settings, with PNG/JPG/WebP validation, a 2 MB limit and automatic storefront updates.
- Server-validated order fields, server price recomputation and atomic stock reservation in a database transaction.
- Private account data and separate roles protected by database policies. Public registration cannot grant admin.
- Manual M-Pesa or cash on delivery; no payment gateway or promo codes.

## Outstanding setup and unfinished features
This is a working first implementation, not the entire uploaded specification.
- **Phone auth:** currently disabled in hosted auth settings. Enable Phone in More → Users → Auth settings and configure SMS delivery before public signup/sign-in will work. Phone signup/password flows are implemented but not verified against a real SMS provider. Tests used a temporary authenticated account, not the owner’s account.
- **Recovery and phone changes:** the requested phone-code password recovery and verified phone-change flow are not implemented. Forgot password reports that recovery is not configured; it does not pretend to send a code.
- **Cloudinary:** chosen by the owner; cloud name supplied, secure credential connection is outstanding. Product creation, 3–6 photo upload, chosen customisation-photo overlay and customer design upload remain unfinished. Sample catalog products intentionally use one generated front photo each, not a completed 3-photo production listing.
- **WhatsApp/SMS:** the owner confirmed keeping manual WhatsApp confirmations. A prefilled manual WhatsApp link is available after the owner saves a delivery fee. Automatic message sending, delivery callback tracking, approved templates and Africa’s Talking fallback are deferred.
- **Store configuration:** owner must provide Paybill, contact number, address and map link; unset contact/address sections are hidden. No invented contact details.
- **Owner account:** public signup creates customers only. After the owner creates an account, grant its verified user ID an admin row through a privileged database operation; no public promotion endpoint exists.
- **Rate limits:** order creation is limited to 10 per account per hour inside the transaction. The remainder of the exact requested app-specific action limits are not yet implemented; Cloud Auth has its own provider limits. There is no in-memory limiter presented as durable protection.
- **Catalog management:** existing variants can be edited and products soft-deleted. New-item creation, adding missing sizes, editing prices and choosing a customisation photo await the upload integration.
- **Metrics:** dashboard metrics currently cover the most recent 100 orders and 100 products, not unlimited historical aggregates.

## Important behaviour
- Cart is browser-tab session storage only, by design; no database cart table.
- Payment confirmation remains manual. Subtotal is shown with delivery TBC until an owner sets the fee.
- Order numbers use a sequence to prevent collisions under concurrent orders; deletion/test cleanup can leave gaps.
- Cancelling an order does not automatically restore reserved stock; the owner can restore it using stock controls.
- The drawn jersey preview is illustrative; production-photo overlays await product photo setup.
- Deployment is through Lovable publishing. No Next.js, MongoDB, Vercel or Netlify deployment is included.

## Validation
- 19 tests cover routing, default prices, customisation limits, editable fee, jersey sleeve rules, stock threshold, phone normalization and logo upload validation.
- Browser verified test-customer profile saving, catalog filtering, customisation, cart, atomic order creation, order readback, wishlist, customer admin denial, owner delivery fee readback and owner stock saving.
- Browser verified owner logo upload, header/footer/browser-icon updates, fresh-render hydration, non-owner upload denial and restoration of the original logo.
- Desktop and 390px mobile rendering checked; both hero actions fit and images load. Test order and temporary owner role were removed and reserved stock restored.

## Development
Use `bun install` and `bun run dev`. Tests: `bunx vitest run`.

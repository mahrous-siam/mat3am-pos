# Mat3am POS (مطعم POS)

Multi-tenant restaurant system for small cafes and restaurants. Arabic RTL, mobile-first, no build step.

## What it is
Staff side (login required): POS, orders board (4 stages: new / preparing / ready / delivered, live updates), inventory with stock movements, staff page (admin only), attendance (all staff), shift close (admin only: opens a shift, shows live totals, closes it and prints an A4 invoice listing every item sold with quantity, unit price and line total plus the grand total), reports (admin only: sales and profit for any period), kitchen display (full screen, new/preparing/ready, one tap to advance), settings (restaurant name, logo, receipt design with live preview, delivery fee, customer menu link), 80mm receipt print.
Customer side (public, no login): /menu/<slug> shows one restaurant's products with sizes, cart, delivery or pickup, name, mobile, address, notes. Submit creates an order in the "new" column of the board with an "أونلاين" tag. After submitting, the customer gets a tracking page for that order (see Order tracking). It does not use WhatsApp.

## Stack
- Frontend: plain HTML/CSS/JS single page app (index.html, app.js, app.css, menu.js, menu.css), vendored supabase.js, Cairo fonts in fonts/.
- Backend: Supabase (Postgres + RLS + RPC functions + realtime). Project ref: dlpmovqakyblphhhweku (free tier, pauses after about a week idle; owner account marwanyasser.eg@gmail.com).
- Hosting: Surge, domain mat3am-pos.surge.sh. Customer demo link: https://mat3am-pos.surge.sh/menu/elite-cafe

## Demo
Demo tenant: كافيه النخبة (slug elite-cafe). Logins: demo-admin / Admin@1234, demo-staff / Staff@1234. Change before real use.

## SQL (sql/)
Run in order in the Supabase SQL editor (or Management API):
01_schema.sql (tables, RLS, functions), 02_seed.sql (demo tenant), 03_orders.sql (demo orders), 04_cleanup.sql, 05_menu.sql (slug, sizes, get_menu, place_menu_order, orders.source, delivery_fee), 06/07 cleanup scripts for test orders, 08_shift.sql (shifts table, open_shift/close_shift RPCs; both refuse non-admin callers), 09_reports.sql (report_data RPC, refuses non-admin callers), 10_track.sql (track_order RPC for the customer tracking page), 11_signup.sql (self-serve signup: slug_available, create_restaurant, change_slug). logo.svg is the demo logo.
Public RPCs granted to anon: get_menu(p_slug), place_menu_order(...) (3 orders per phone per 10 minutes, validates input, decrements stock), track_order(p_id) and slug_available(p_slug).

## Shift close
Nav item الشيفت, admin only (hidden for staff, route guard sends staff back to POS, and both RPCs check is_admin() server side). One open shift per restaurant (unique partial index). Opening records who and when; closing aggregates orders created between opened_at and closed_at, skipping cancelled ones, grouped by item name and unit price, and stores the summary jsonb on the shift so it can be reprinted from the closed-shift list. Printing uses an A4 page (@page size A4) with its own print container class, separate from the 80mm receipt.

## Reports
Nav item التقارير, admin only (hidden for staff, the route guard sends staff back to POS, and the report_data RPC raises 'غير مسموح' for non-admins server side). One RPC does every aggregation in the database and returns jsonb, so the browser only draws it: totals (orders, subtotal, discount, service, tax, total, average ticket, items sold, item cost, item profit), sales per day, best sellers with quantity/value/share, order types, payment methods, sales per hour.
Period presets: today, yesterday, last 7 days, last 30 days, this month, or a custom from/to date range. Days are Cairo days: the RPC converts the date arguments with at time zone 'Africa/Cairo', so a "day" matches the restaurant's local day and not UTC. Cancelled orders are excluded everywhere.
Profit is item revenue minus item cost (before discounts and tax), labelled ربح الأصناف so it is not confused with the net total.
تصدير CSV downloads the same numbers as a UTF-8 CSV with a BOM (so Excel shows the Arabic correctly): totals, days, items with cost, types, payments.

## Order tracking
After a customer submits from /menu/<slug>, the done screen gets "تابع طلبك خطوة بخطوة" which opens /menu/<slug>#/track/<order-id>. The tracking page shows a four-step bar (اتسجل / في التحضير / جاهز / اتسلم) with the time each step happened, the items, the total, and a call-the-restaurant button. It refreshes itself every 15 seconds and stops once the order is delivered or cancelled.
The order id is the key: it is a random uuid (v4), and track_order only returns that one order (number, status, type, items, total, restaurant name and phone). It never returns the customer's phone, address, cost, or anything from other orders. The id is saved in the customer's browser (localStorage, per slug), so coming back to the menu shows a banner "عندك طلب شغال #12 · في التحضير" that links straight to the tracking page.
Note: hash links inside the menu must be written with location.pathname in front (e.g. `${location.pathname}#/track/<id>`), because index.html sets <base href="/"> and a bare "#/track/..." would jump to the staff app at the site root.

## Kitchen display
Route #/kitchen, open from the button "شاشة المطبخ" in the orders page header (opens in a new tab). Open to every role: it is the kitchen's screen, not an admin page.
Full screen dark layout: the app sidebar, top bar and bottom nav are hidden (body gets class kds), and three columns show جديد / في التحضير / جاهز. Each card shows the order number, table or order type, a live timer, the items with quantities, item notes in red, order notes in a yellow strip, and one big button that moves the order to the next stage (ابدأ التحضير / جاهز / تم التسليم).
The timer counts up every second and turns red after 15 minutes; past an hour it shows hours, past a day it shows days. New orders arrive over the existing realtime channel, the column counts update with them, and the same beep as the orders board plays. The screen has its own sound toggle and an exit link back to the board.

## Deploy
1. Make a folder: copy index.html, app.css, app.js, menu.js, menu.css, vendor/, fonts/.
2. Add 200.html (a copy of index.html) so Surge serves the app for /menu/<slug>. index.html has <base href="/">.
3. surge --project <folder> --domain mat3am-pos.surge.sh (Surge login and token are in the owner's account, not in this folder).
Bump the ?v= numbers on app.js, menu.js and the css files in index.html when you change them.

## Signup and slug
Self-serve signup lives on the login screen ("مطعم جديد؟ افتح حساب"). The form takes the restaurant name, the menu slug (checked live against slug_available), the owner's name, a username and a password.
Login is username based: the app maps a username to <username>@rstpos.app, so signup calls supabase.auth.signUp with that address and then create_restaurant(p_name, p_slug, p_full_name) once. Because those addresses cannot receive mail, email confirmation is turned off on the project (Auth settings, mailer_autoconfirm = true). Turning it back on would break signup.
create_restaurant is security definer, needs a logged-in user with no profile yet, validates the name, slug and owner name, refuses a slug that is taken or reserved, refuses a second restaurant for the same account, and allows at most 5 new restaurants per hour as a light abuse guard. It creates the restaurant with starter settings and the owner's admin profile.
Slug rules: lowercase letters, digits and dashes, 3 to 40 characters, no leading/trailing dash, no double dash, and a reserved list (admin, api, app, login, signup, menu, pos, kitchen, www, mail, static, assets, dashboard, restaurant).
Changing the slug: Settings, منيو العملاء, كود المطعم في اللينك, admin only (change_slug RPC also checks is_admin server side). Changing it breaks the old link and any printed QR code, which the field warns about.
A new restaurant starts empty: POS shows "مفيش أصناف — ضيف منتجاتك من المخزون" and the customer menu shows "المنيو لسه فاضي".

## Add a new restaurant
Fastest way: the signup form on the login screen (see Signup and slug); the owner gets an admin account and an empty tenant. By SQL instead (for a demo or a client you set up yourself): insert into restaurants (name, slug, ...) with a unique lowercase slug (letters, digits, dashes), create the admin user and profile the same way 02_seed.sql does for the demo, then add products (sizes is a jsonb array, e.g. وسط / كبير with prices). Set the delivery fee in restaurants.settings.delivery_fee. The customer link is https://mat3am-pos.surge.sh/menu/<slug> (also shown in Settings).
To change a slug: update restaurants set slug='new-slug' where id=...; (unique, case-insensitive).

## Testing
Node scripts (puppeteer-core): serve.js (local server, port 8099), menu-test.js (places a customer order, BASE env var sets the site), reportstest.js / reportstest2.js (reports page: numbers, presets, CSV download, staff guard and RPC refusal), tracktest.js / tracktest2.js / tracktest3.js (customer tracking: place order, banner, step changes, delivered state, missing id), signtest.js / signtest2.js (signup, taken slug, duplicate username, slug change, empty menu), kdstest.js / kdstest2.js (kitchen display: columns, advance, timers, phone, staff access), shot.js, flow.js, final.js, dbg.js. shots/ has screenshots. After tests, run sql/07_cleanup_all.sql style cleanup to remove test orders and restore stock.

## Known open items
- No online payment. Payment is cash on delivery/pickup.
- Anonymous spam is limited only by the per-phone rate limit.
- Product cost is readable through the API by staff.
- Printing uses the browser dialog. Logo is stored as a data URL.
- Free Supabase project pauses after a week idle.
- Demo passwords must change before real use.
- Menu is a client-rendered SPA (no SEO, needs JS).

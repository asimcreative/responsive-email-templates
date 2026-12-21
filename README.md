# Responsive Email Templates: 10 free HTML email templates for e-commerce and SaaS

[![CI](https://github.com/asimcreative/responsive-email-templates/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/responsive-email-templates/actions/workflows/ci.yml)

Responsive Email Templates is a free, open-source set of ten responsive HTML email templates for **online stores and SaaS products**, built by [Muhammad Asim Saleem](https://www.asimsaleem.dev): order confirmation, shipping update, **cash on delivery confirmation**, invoice receipt, welcome, password reset, email verification, abandoned cart, newsletter and review request.

They use the techniques that still matter in 2026 email clients: tables for layout, CSS inlined into every element, a 600px fluid container with an Outlook ghost table, padded table-cell buttons, hidden preheader text and dark mode for clients that support it. Dynamic content uses `{{handlebars}}` placeholders, so the files drop into Handlebars-based senders as they are.

**What has been checked, and what has not.** Every template passes the automated tests in [Tests](#tests): structure, `role="presentation"` tables, alt text, inlined CSS, documented placeholders, sample data rendered with Handlebars, and size (11 to 18 KB each, under Gmail's 102 KB clipping limit). The previews were also rendered in headless Chromium. They have **not** been tested in real email clients, so before you use them for real sends, test them in the clients your audience uses, ideally with a rendering service such as [Litmus](https://www.litmus.com) or [Email on Acid](https://www.emailonacid.com). Rendering reports are welcome.

**Live demo and viewer:** <https://asimcreative.github.io/responsive-email-templates/>

```bash
git clone https://github.com/asimcreative/responsive-email-templates.git
```

![Responsive Email Templates gallery with live previews of the order confirmation, shipping update and cash on delivery emails](docs/screenshot.png)

| | |
|---|---|
| Layout | Table-based, `role="presentation"`, 600px max width, stacks on phones |
| CSS | Written once in a `<style>` block, inlined with [juice](https://github.com/Automattic/juice) |
| Dark mode | `color-scheme` meta, `prefers-color-scheme` rules and Outlook.com `[data-ogsc]` / `[data-ogsb]` rules |
| Buttons | Padded table cells with `bgcolor` and `mso-padding-alt`, so Outlook on Windows still shows a coloured button |
| Branding | One brand colour in `brand.config.json`; text colours are derived and contrast-checked |
| Accessibility | `lang`, `role="article"`, alt text, real data table for invoice lines, descriptive links |
| Size | 11 to 18 KB each, far below Gmail's 102 KB clipping limit |

## Templates

| Template | Use it for | Files |
|---|---|---|
| Order confirmation | Right after checkout | [preview](preview/order-confirmation.html) · [dist](dist/order-confirmation.html) · [src](src/templates/order-confirmation.html) |
| Shipping update | When the parcel is handed to the courier | [preview](preview/shipping-update.html) · [dist](dist/shipping-update.html) · [src](src/templates/shipping-update.html) |
| Cash on delivery confirmation | Asking COD customers to confirm before dispatch | [preview](preview/cod-confirmation.html) · [dist](dist/cod-confirmation.html) · [src](src/templates/cod-confirmation.html) |
| Invoice receipt | Subscription or one-off payment receipts | [preview](preview/invoice.html) · [dist](dist/invoice.html) · [src](src/templates/invoice.html) |
| Welcome | After sign-up | [preview](preview/welcome.html) · [dist](dist/welcome.html) · [src](src/templates/welcome.html) |
| Password reset | Reset links | [preview](preview/password-reset.html) · [dist](dist/password-reset.html) · [src](src/templates/password-reset.html) |
| Email verification | One-time code and magic link | [preview](preview/verify-email.html) · [dist](dist/verify-email.html) · [src](src/templates/verify-email.html) |
| Abandoned cart | Reminder with optional discount code | [preview](preview/abandoned-cart.html) · [dist](dist/abandoned-cart.html) · [src](src/templates/abandoned-cart.html) |
| Newsletter | Monthly product or store news | [preview](preview/newsletter.html) · [dist](dist/newsletter.html) · [src](src/templates/newsletter.html) |
| Review request | A few days after delivery | [preview](preview/review-request.html) · [dist](dist/review-request.html) · [src](src/templates/review-request.html) |

The cash on delivery template exists because COD is still the most common payment method for online stores in Pakistan and much of South Asia. Asking customers to confirm before dispatch cuts fake orders and returned parcels.

## Quick start

You only need the files in `dist/`. Copy one into your sending service and map the placeholders to your data.

To change the brand colour, edit the templates or run the previews locally (Node 22.12 or newer):

```bash
npm install
npm run build   # src/ -> dist/ (inlined) and preview/ (filled with sample data)
npm start       # http://127.0.0.1:8080/ gallery and viewer
npm test        # checks everything described under "Tests"
```

## How the files fit together

```
brand.config.json        The one brand colour
src/templates/*.html     Editable source: readable HTML with a <style> block
dist/*.html              Built: brand colours applied, CSS inlined. Send these.
samples/*.json           Example data for each template
preview/*.html           dist rendered with the sample data (what the gallery shows)
preview/img/             Placeholder product illustrations for the previews
index.html, viewer.html  The gallery and viewer published on GitHub Pages
scripts/build.mjs        The build (juice + Handlebars)
scripts/brand.mjs        Derives the colour palette and checks contrast
scripts/serve.mjs        Local preview server
test/                    node:test checks
```

Every source template has the **same `<head>`**. The first `<style>` block is inlined by the build. The second one, marked `data-embed`, is kept in the `<head>` because it holds rules that cannot be inlined: the phone layout, dark mode and client fixes. Because the head is shared, any section can be copied from one template to another and keep its styling.

## Using the templates with your sender

The placeholders are standard Handlebars: `{{field}}`, `{{#if field}}...{{/if}}` and `{{#each list}}...{{/each}}`.

- **Handlebars-based services** accept the files as they are: SendGrid dynamic templates, Mailgun templates, Amazon SES stored templates, and Mailchimp Transactional once its merge language is set to Handlebars.
- **Mustache is not enough.** The templates use `{{#if}}` and `{{else}}`, which Mustache does not have: mustache.js stops with `Unclosed section "if logo_url"`. Postmark's Mustachio has `{{#each}}` but writes conditions as `{{#field}}...{{/field}}` and `{{^field}}...{{/field}}`, and classic Mailchimp campaigns use `*|MERGE|*` tags. For these, convert the placeholders, or render the file with Handlebars yourself and send the finished HTML.
- **Node.js** (Nodemailer and similar): `Handlebars.compile(html)(data)`, exactly as `scripts/build.mjs` does for the previews.
- **PHP, Laravel, Python and others:** use a Handlebars port for your language, or search and replace the `{{ }}` syntax with your own template language (Blade, Twig, Jinja). The HTML does not depend on Handlebars.
- **Values are HTML-escaped** by Handlebars. Pass plain text, not HTML. Amazon SES is the exception: it [does not escape values](https://docs.aws.amazon.com/ses/latest/dg/send-personalized-email-advanced.html), so escape names and other customer input before you pass them.
- **Money and dates are passed pre-formatted** (`"Rs 6,370"`, `"16 December 2026"`), so you control currency and locale.
- **Optional blocks** (`discount`, `cod_fee`, `whatsapp_url`, `discount_code`, `reward_text`, `trial_end_date`, `logo_url`) disappear when the value is empty or missing.
- **Images** must be absolute `https://` URLs to PNG, JPG or GIF files. The previews use local SVG illustrations, but SVG is not supported by Gmail or Outlook.
- **Subject lines** are up to you. Each template's `<title>` is a good starting point.

## Customise

### Brand colour

Change one value and rebuild:

```json
{ "brand": "#4f46e5" }
```

```bash
npm run build
```

The source CSS uses `var(--brand...)` tokens, and the build replaces them with literal colours because most email clients do not support CSS custom properties. From your colour the build derives:

| Token | Used for | Rule |
|---|---|---|
| `--brand` | Accent bar, progress steps, dashed code border | Your exact colour |
| `--brand-button` | Button background | Your colour, darkened or lightened only if the button text would be under 4.5:1 |
| `--brand-text` | Button text | White or near-black, whichever contrasts better |
| `--brand-ink` | Links, badges, eyebrows on white and on the tint | At least 4.5:1 on both |
| `--brand-soft` | Tinted panels in light mode | 10% of your colour on white |
| `--brand-on-dark` | Links and badges in dark mode | At least 4.5:1 on the dark card and dark tint |
| `--brand-soft-dark` | Tinted panels in dark mode | 20% of your colour on the dark card |

The tests check these ratios for nine very different colours, including yellow, cyan and white.

### Logo

Set `logo_url` to a hosted PNG, ideally 280px wide for sharp display at 140px. When it is empty, the company name is shown as a text wordmark, which also works in dark mode and when images are blocked.

### Copy, sections and fonts

Edit `src/templates/<name>.html` and run `npm run build`. Classes such as `t-main`, `t-muted`, `bg-soft`, `callout`, `badge`, `panel`, `stack` and `btn-cell` are defined in the shared head; using them gives you light and dark colours and phone stacking for free. Put `wrap` on values that can be one long word, such as an email address, so they break instead of widening the phone layout. The font stack is the system UI stack, with Arial for Outlook on Windows.

### Add a template

1. Copy a file in `src/templates/` and keep the `<head>` unchanged.
2. Add `samples/<name>.json` with a value for every placeholder.
3. Document its placeholders in this README under [Placeholder reference](#placeholder-reference).
4. Add it to `index.html` and `viewer.html`, then run `npm run build` and `npm test`.

## Placeholder reference

### Shared placeholders

Used in the header and footer of every template.

| Placeholder | Example | Notes |
|---|---|---|
| `company_name` | Kapas & Co | Shown as the wordmark when there is no logo, and in the footer |
| `company_address` | Plot 14, Block 6, PECHS, Karachi | A postal address in the footer is required by anti-spam laws for marketing email |
| `logo_url` | https://cdn.example.com/logo.png | Optional. Empty shows the text wordmark |
| `website_url` | https://example.com | Wordmark and footer link |
| `support_email` | hello@example.com | Used by the order, shipping, invoice and review emails |
| `year` | 2026 | Footer copyright |

### Order confirmation

`dist/order-confirmation.html`

| Placeholder | Example | Notes |
|---|---|---|
| `first_name` | Ayesha | |
| `order_number` | #KC-10482 | |
| `order_date` | 16 December 2026 | |
| `order_url` | https://example.com/account/orders/10482 | "View your order" button |
| `items` | list | One entry per line item |
| `items[].name` | Block-print cotton kurta | Also the image alt text |
| `items[].variant` | Indigo / M | Size, colour or option |
| `items[].quantity` | 1 | |
| `items[].price` | Rs 3,450 | Line total, formatted |
| `items[].image_url` | https://cdn.example.com/kurta.jpg | Square image, shown at 72px |
| `subtotal` | Rs 6,800 | |
| `discount` | Rs 680 | Optional, the row is hidden when empty |
| `shipping` | Rs 250 | Use "Free" if there is no charge |
| `total` | Rs 6,370 | |
| `payment_method` | Visa ending in 4242 | |
| `shipping_name` | Ayesha Khan | |
| `shipping_line1` | House 22, Street 5, F-7/2 | |
| `shipping_city` | Islamabad 44000 | |
| `estimated_delivery` | 19 to 21 December | |

### Shipping update

`dist/shipping-update.html`

| Placeholder | Example | Notes |
|---|---|---|
| `first_name` | Ayesha | |
| `order_number` | #KC-10482 | |
| `order_url` | https://example.com/account/orders/10482 | |
| `courier` | Rahbar Express | |
| `tracking_number` | RX 7781 2045 PK | Shown in a monospace font |
| `tracking_url` | https://example.com/track?id=RX77812045PK | Button, plus a plain-text fallback link |
| `estimated_delivery` | Fri, 19 Dec | |
| `items` | list | Items in this parcel |
| `items[].name` | Block-print cotton kurta, Indigo / M | |
| `items[].quantity` | 1 | |
| `shipping_name` | Ayesha Khan | |
| `shipping_line1` | House 22, Street 5, F-7/2 | |
| `shipping_city` | Islamabad 44000 | |

The progress steps (Ordered, Packed, Shipped, Delivered) are static HTML with "Shipped" active. Swap the `step-on` and `step-off` classes to reuse the layout for "Out for delivery".

### Cash on delivery confirmation

`dist/cod-confirmation.html`

| Placeholder | Example | Notes |
|---|---|---|
| `first_name` | Bilal | |
| `order_number` | #KC-10517 | |
| `confirm_url` | https://example.com/orders/10517/confirm?token=... | Use a signed, single-use token |
| `cancel_url` | https://example.com/orders/10517/cancel?token=... | |
| `confirm_by` | within 24 hours | Completes "Please confirm ..." |
| `whatsapp_url` | https://example.com/whatsapp/confirm/10517 | Optional. A link that opens a WhatsApp chat, hidden when empty |
| `items` | list | |
| `items[].name` | Peshawari chappal | Also the image alt text |
| `items[].variant` | Tan / 42 | |
| `items[].quantity` | 1 | |
| `items[].price` | Rs 4,200 | |
| `items[].image_url` | https://cdn.example.com/chappal.jpg | Shown at 56px |
| `subtotal` | Rs 7,650 | |
| `shipping` | Rs 200 | Shown as "Delivery" |
| `cod_fee` | Rs 100 | Optional, hidden when empty |
| `total` | Rs 7,950 | The amount to pay the rider, shown large |
| `shipping_name` | Bilal Ahmed | |
| `shipping_line1` | Flat 3B, Al-Noor Heights, Gulshan-e-Iqbal | |
| `shipping_city` | Karachi 75300 | |
| `shipping_phone` | 0300 0000000 | The number the rider will call |

### Invoice receipt

`dist/invoice.html`

| Placeholder | Example | Notes |
|---|---|---|
| `customer_name` | Omar | Greeting |
| `plan_name` | Team plan | |
| `invoice_number` | DFT-2026-0193 | |
| `paid_date` | 16 Dec 2026 | |
| `payment_method` | Mastercard •••• 5100 | |
| `billing_name` | Omar Siddiqui | |
| `billing_company` | Siddiqui Design Studio FZ-LLC | |
| `billing_address` | Office 12, Building 4, Dubai Media City, UAE | |
| `company_tax_id` | PK-0000000-0 | Your tax or registration number |
| `items` | list | Rows of the line-item table |
| `items[].description` | Team plan, 5 seats | |
| `items[].period` | 16 Dec 2026 to 15 Jan 2027 | Billing period or a short note |
| `items[].quantity` | 5 | |
| `items[].amount` | $95.00 | |
| `subtotal` | $103.00 | |
| `discount` | $10.30 | Optional, hidden when empty |
| `tax_label` | VAT (5%) | |
| `tax` | $4.64 | |
| `total` | $97.34 | |
| `amount_paid` | $97.34 | |
| `balance_due` | $0.00 | |
| `invoice_url` | https://example.com/billing/invoices/DFT-2026-0193.pdf | "Download PDF invoice" |
| `billing_url` | https://example.com/settings/billing | |
| `next_amount` | $97.34 | |
| `next_billing_date` | 16 Jan 2027 | |

The line items are a real data table with a `<caption>` and `<th scope="col">` headers, so screen readers announce the column for each value. Every other table is a layout table with `role="presentation"`.

### Welcome

`dist/welcome.html`

| Placeholder | Example | Notes |
|---|---|---|
| `first_name` | Sana | |
| `workspace_name` | Sana Creative Agency | |
| `dashboard_url` | https://example.com/app | Main button |
| `trial_end_date` | 30 December 2026 | Optional, the trial notice is hidden when empty |
| `help_url` | https://example.com/help | |
| `onboarding_url` | https://example.com/onboarding-call | |
| `sender_name` | Hamza Qureshi | Sign-off |
| `sender_title` | Customer success lead | |

The three onboarding steps are plain text in the template. Rewrite them for your product.

### Password reset

`dist/password-reset.html`

| Placeholder | Example | Notes |
|---|---|---|
| `first_name` | Sana | |
| `account_email` | sana@example.com | |
| `reset_url` | https://example.com/reset-password?token=... | Button and copyable fallback link |
| `expires_in` | 60 minutes | |
| `request_time` | 16 Dec 2026, 9:42 pm PKT | |
| `request_device` | Chrome on Windows | |
| `request_location` | Lahore, Pakistan (approximate) | |
| `security_url` | https://example.com/settings/security | |

### Email verification

`dist/verify-email.html`

| Placeholder | Example | Notes |
|---|---|---|
| `first_name` | Sana | |
| `account_email` | sana@example.com | |
| `verification_code` | 482 913 | Also in the subject-style `<title>` and preheader, so it is visible in notifications |
| `verify_url` | https://example.com/verify?token=... | One-click alternative to the code |
| `expires_in` | 10 minutes | |

### Abandoned cart

`dist/abandoned-cart.html`

| Placeholder | Example | Notes |
|---|---|---|
| `first_name` | Zainab | |
| `cart_url` | https://example.com/cart?restore=9f2e | Should restore the cart on any device |
| `items` | list | |
| `items[].name` | Ajrak print shawl | Also the image alt text |
| `items[].variant` | Indigo and madder red | |
| `items[].price` | Rs 5,800 | |
| `items[].image_url` | https://cdn.example.com/shawl.jpg | Shown at 96px |
| `discount_code` | COMEBACK10 | Optional, the whole offer block is hidden when empty |
| `discount_text` | 10% off | |
| `discount_expiry` | Sunday, 20 December | |
| `returns_window` | 7 days | |
| `free_shipping_threshold` | Rs 3,000 | |
| `unsubscribe_url` | https://example.com/unsubscribe?list=cart | Required for marketing email |

### Newsletter

`dist/newsletter.html`

| Placeholder | Example | Notes |
|---|---|---|
| `newsletter_name` | The Daftar Digest | Footer |
| `issue_label` | Issue 12 · December 2026 | |
| `headline` | Close the year with every invoice paid | Also the `<title>` |
| `preheader_text` | Recurring invoices, a year-end checklist and ... | Inbox preview text |
| `intro` | This month we shipped ... | |
| `hero_image_url` | https://cdn.example.com/hero.png | 1072 × 480 px or similar, shown at 536px |
| `hero_image_alt` | Illustration of a stack of invoices marked paid | Describe the image, do not repeat the headline |
| `feature_title` | Recurring invoices are here | |
| `feature_summary` | Set an invoice to repeat ... | |
| `feature_cta` | Set up a recurring invoice | Button label |
| `feature_url` | https://example.com/blog/recurring-invoices | |
| `articles` | list | "Also in this issue" |
| `articles[].label` | Guide | Small badge |
| `articles[].title` | A ten-step checklist for closing your books | |
| `articles[].summary` | Reconcile, chase what is overdue ... | |
| `articles[].url` | https://example.com/blog/year-end-checklist | |
| `tip_title` | Ask for a deposit | Left column |
| `tip_text` | Projects with a 30% upfront deposit ... | |
| `event_title` | Daftar meetup, Lahore | Right column |
| `event_text` | 10 January, 6 pm. Talks, chai and Q&A. | |
| `event_url` | https://example.com/events/lahore-meetup | |
| `sender_name` | The Daftar team | |
| `view_online_url` | https://example.com/newsletter/12 | |
| `preferences_url` | https://example.com/settings/emails | |
| `unsubscribe_url` | https://example.com/unsubscribe?list=digest | Required for marketing email |

### Review request

`dist/review-request.html`

| Placeholder | Example | Notes |
|---|---|---|
| `first_name` | Bilal | |
| `order_number` | #KC-10517 | |
| `delivered_on` | on Monday | Completes "was delivered ..." |
| `product_name` | Peshawari chappal | Heading, `<title>` and image alt text |
| `product_variant` | Tan / 42 | |
| `product_image_url` | https://cdn.example.com/chappal.jpg | Shown at 96px |
| `review_url` | https://example.com/reviews/new/peshawari-chappal | The stars link to `review_url?rating=1` to `?rating=5`, so use a URL without a query string |
| `reward_text` | every published review earns 200 loyalty points | Optional, hidden when empty |
| `unsubscribe_url` | https://example.com/unsubscribe?list=reviews | |

## Compatibility notes

The markup follows long-standing practice for the clients people actually use: Apple Mail and iOS Mail, Gmail (web, Android, iOS), Outlook for Windows (2016 to 2021 and classic 365, which render with Word), new Outlook and Outlook.com, Yahoo Mail and Samsung Email.

What to expect:

- **Dark mode.** Apple Mail and iOS Mail apply the template's own dark palette. Outlook.com uses the `[data-ogsc]` and `[data-ogsb]` rules. Gmail apps ignore `prefers-color-scheme` and apply their own colour inversion. The design uses solid backgrounds and no text baked into images, so it stays readable either way.
- **Outlook for Windows** ignores `border-radius`, so corners are square. The button cell is coloured and padded via `mso-padding-alt`, but only the text inside it is clickable. Fonts fall back to Arial.
- **Phone layout** uses a `max-width: 620px` media query to stack columns. Clients that drop `<style>` (some older Android mail apps and non-Google accounts in the Gmail app) still get a readable single column, because the container is fluid up to 600px.
- **Images** need absolute HTTPS URLs, and PNG or JPG rather than SVG. Every image has alt text and a fixed width so the layout holds when images are blocked.
- **Preheader** text is hidden with several techniques at once and padded with zero-width characters so inboxes do not pull body text into the preview.

How these templates were checked: automated tests on every file (below), and renders of every preview in headless Chromium at 640px and 375px, in light and dark mode, looking for overflow and visual bugs. They have **not** been run through a paid client-rendering service such as Litmus or Email on Acid. Before a large send, send yourself a test in the clients your audience uses.

## Tests

`npm test` runs Node's built-in test runner. It checks that:

- **`dist/` and `preview/` are in sync** with `src/`, `brand.config.json` and `samples/`. If you edit a source file without rebuilding, the test fails.
- every template, in both `src/` and `dist/`, has `lang`, charset, viewport, `color-scheme` and `supported-color-schemes` metas and a `<title>`;
- every template has a **hidden, non-empty preheader** as the first element of the body;
- **layout tables use `role="presentation"`**, including the Outlook ghost tables inside conditional comments. The only other kind allowed is a data table with a `<caption>` and `<th scope>` headers;
- there is **no external CSS or JavaScript**: no `<script>`, `<link>`, `@import`, `@font-face`, `url()`, inline event handlers, forms or iframes;
- every `href` and `src` is a placeholder, so no hard-coded URLs slip in;
- **every image has non-empty alt text** and a width, and every link has readable text;
- buttons sit in a padded cell with a `bgcolor` fallback and `mso-padding-alt`;
- the 600px container, the Outlook ghost table and the dark-mode rules are present;
- all brand tokens are resolved in `dist/` and every source template shares the same `<head>`;
- **every placeholder is documented in this README** in its template's section, or in the shared table;
- the sample data matches each template's placeholders exactly, renders with Handlebars in strict mode and leaves no `{{ }}` behind;
- every built file is under Gmail's 102 KB clipping limit;
- the brand palette meets WCAG AA contrast for nine very different colours;
- the fixed text greys (main, body, muted and footer links) meet WCAG AA contrast on the page, card and panel backgrounds in light and dark mode;
- the gallery and viewer link every template, use relative paths and load nothing from other hosts.

## FAQ

### Are these HTML email templates free?

Yes. All ten templates are MIT licensed, so you can use them in personal and commercial projects.

### Do they work in Outlook and Gmail?

They use Outlook fallbacks (a ghost table and padded table-cell buttons) and every file is 11 to 18 KB, far below Gmail's 102 KB clipping limit. They have **not** been tested in real email clients yet, so send yourself a test in the clients your audience uses, or use a rendering service such as Litmus or Email on Acid, before a large send.

### Do the templates support dark mode?

Yes, in clients that support it. Each email has a `color-scheme` meta tag, `prefers-color-scheme` rules and Outlook.com dark mode rules; Gmail apps apply their own colour inversion instead. See [Compatibility notes](#compatibility-notes).

### How do I use them with Laravel, Mailchimp or SendGrid?

Pick a file from `dist/`, where the CSS is already inlined, and fill its `{{handlebars}}` placeholders. SendGrid, Mailgun, Amazon SES and Mailchimp Transactional (with Handlebars as the merge language) read them as they are. Classic Mailchimp campaigns, Postmark, plain Mustache and Laravel Blade use another syntax for conditions, so convert the placeholders or render the file with Handlebars first. [Using the templates with your sender](#using-the-templates-with-your-sender) and the [placeholder reference](#placeholder-reference) list the details.

### How do I change the brand colour?

Set your colour in `brand.config.json` and run `npm run build`. Text colours are derived from it and contrast-checked so they stay readable.

### Is there a cash on delivery email for Pakistani stores?

Yes. The cash on delivery confirmation asks COD customers to confirm or cancel before dispatch and shows the amount to keep ready.

## Contributing

Issues and pull requests are welcome, especially rendering reports from real clients (include the client, version, platform and a screenshot).

1. Fork the repository and create a branch.
2. Edit files in `src/templates/` (never `dist/` or `preview/` directly), then run `npm run build`.
3. Run `npm test` and make sure it passes.
4. Describe what changed and which clients you checked.

Please keep templates free of tracking pixels, external fonts and third-party images.

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem · [asimsaleem.dev](https://www.asimsaleem.dev)

# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Security

- The local preview server (`npm start`, `scripts/serve.mjs`) served hidden files such as `/.git/config` and `/.git/HEAD`, also when the dot was hidden behind an encoded backslash (`/%5C.git%5Cconfig`). Any path with a segment that starts with a dot now gets 404. The server already listened on 127.0.0.1 only, so this was reachable from the same machine, not the network.

## 1.0.2 - 2026-12-21

### Fixed

- Muted text and footer links (`#6b7280`) had a contrast of 4.39:1 on the light page background, below WCAG AA (4.5:1). They are now `#646b79` (4.87:1 on the page background, 5.36:1 on the card). A new test checks every fixed text colour against every background in light and dark mode.
- A long email address made the password reset, email verification, order, shipping, invoice and review emails wider than a phone screen, because an address is one unbreakable word. Addresses, tracking numbers and the abandoned cart discount code now wrap (new `wrap` class in the shared head).
- The README and the gallery page said the templates work in any sender that supports Mustache, and named Mailchimp and Postmark. They use `{{#if}}` and `{{else}}`, which Mustache, Postmark and classic Mailchimp campaigns do not have. The docs now say which services read the files as they are, what to do for the others, and that Amazon SES does not HTML-escape values.

## 1.0.1 - 2026-12-16

### Changed

- Removed "production-ready", "bulletproof" and "Outlook-safe" from the README, the gallery page and `package.json`: the templates have not been tested in real email clients. The README now says what was checked (the automated tests, including sizes of 11 to 18 KB, under Gmail's 102 KB clipping limit) and recommends testing in real clients, for example with Litmus or Email on Acid, before real sends. A test keeps those claims out.

## 1.0.0 - 2026-12-16

### Added

- Ten templates: order confirmation, shipping update, cash on delivery confirmation, invoice receipt, welcome, password reset, email verification, abandoned cart, newsletter and review request.
- Shared style block with light and dark palettes, phone stacking and Outlook fixes.
- Build script that applies the brand colour and inlines CSS with juice into `dist/`, and renders `preview/` from sample data with Handlebars.
- Brand palette derived from one colour, with WCAG AA contrast for links, badges and button text.
- Gallery page with live scaled previews, and a viewer with desktop and phone widths, forced light or dark mode and a raw placeholder view.
- Tests for build sync, markup safety, accessibility, README placeholder coverage, brand contrast and the gallery.

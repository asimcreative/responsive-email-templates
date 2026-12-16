# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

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

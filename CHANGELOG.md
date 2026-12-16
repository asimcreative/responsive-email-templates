# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## 1.0.0 - 2026-12-16

### Added

- Ten templates: order confirmation, shipping update, cash on delivery confirmation, invoice receipt, welcome, password reset, email verification, abandoned cart, newsletter and review request.
- Shared style block with light and dark palettes, phone stacking and Outlook fixes.
- Build script that applies the brand colour and inlines CSS with juice into `dist/`, and renders `preview/` from sample data with Handlebars.
- Brand palette derived from one colour, with WCAG AA contrast for links, badges and button text.
- Gallery page with live scaled previews, and a viewer with desktop and phone widths, forced light or dark mode and a raw placeholder view.
- Tests for build sync, markup safety, accessibility, README placeholder coverage, brand contrast and the gallery.

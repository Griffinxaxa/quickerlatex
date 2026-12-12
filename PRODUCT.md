# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

static HTML/CSS/JS — no build step; plain files as needed

## Users

Primary: the maker and other students who need a LaTeX equation as an image they can paste into Google Docs (and similar documents). Situation: writing a paper, assignment, or notes and needing math that Docs will not render natively.

## Product Purpose

QuickerLaTeX renders LaTeX in the browser, lets the user crop and scale the result, then export or copy it as SVG, PNG, or JPG so the equation can go straight into a document without a download-only workflow.

Success: open the page, type or paste LaTeX, frame the output, copy or save the image, paste into Google Docs — without leaving the browser or needing a network after first load.

## Positioning

A single offline-capable page that turns LaTeX into a document-ready image with crop, scale, multi-format export, and clipboard copy — not a full TeX IDE and not a cloud renderer.

## Operating Context

Used while writing in Google Docs (or similar), often with another tab open. Equations are typically short to medium display or inline math. Output must be pasteable as an image. No accounts, no server round-trip for rendering after assets are local.

## Capabilities and Constraints

- Render LaTeX in the browser
- Crop and scale the rendered result
- Save as vector (SVG), PNG, and JPG
- Copy image to clipboard without requiring a download
- Must work offline (local assets; no required network after load)
- Undecided: exact math engine (KaTeX vs MathJax) — choose for offline static delivery and quality

## Brand Commitments

Product name from the project: QuickerLaTeX / quickerlatex. No other binding brand assets or voice constraints.

## Evidence on Hand

No existing UI, assets, or customer proof. Demonstration equations may be authored for the product; do not invent third-party testimonials or benchmarks.

## Product Principles

1. Document-ready first — the path from LaTeX to a pasteable image is the product.
2. Offline by design — everything needed to render and export ships with the page.
3. Framing is part of the job — crop and scale are first-class, not afterthoughts.
4. Copy when download is friction — clipboard is equal to save.
5. Stay a single tool — no accounts, no cloud, no IDE sprawl.

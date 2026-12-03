---
title: "Groundwork"
area: agents
rank: 3
summary: "A local-first app that explains research papers and checks every claim against the source."
status: "In progress"
badge: "In progress"
year: "2026"
started: "November 2026"
kind: "Desktop app"
stack: ["Python", "LLMs", "Evals"]
preview: groundwork
previewAlt: "Example: a sentence from an explanation is highlighted and marked as checked against section 4.2 of the paper."
---

## Problem

Explanations of research papers are easy to find, but nobody shows whether an explanation actually matches the paper. A confident summary that gets one step wrong is worse than no summary for someone learning the topic.

## Approach

Groundwork is a local-first app: you pick a paper and get a walkthrough at your level, and every claim in the walkthrough links to the passage in the paper that supports it. Claims that cannot be matched are flagged instead of shown as fact.

## Key decisions

- **Verification is the product.** Plain summaries are a crowded space; checking each claim against the source is the gap.
- **Evals before features.** A golden set of papers and an eval plan were written and accepted before the first line of code, and every change is measured against them.
- **Runs locally** as a downloadable app, so papers and notes stay on your machine.

## Status

In active development. The repository is private until it is ready to release.

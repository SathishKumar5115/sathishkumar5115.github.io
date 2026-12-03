---
title: "YANT"
area: tools
rank: 5
summary: "A workbench for translating Chinese and Korean web novels with an LLM, keeping names consistent through a glossary."
status: "In progress"
badge: "In progress"
year: "2026"
started: "November 2026"
kind: "Personal tool"
stack: ["Python", "FastAPI", "SvelteKit", "LLMs"]
preview: yant
previewAlt: "Example: a Chinese sentence translated into English, with a glossary entry keeping the name consistent."
---

## Problem

Machine translation of web novels drifts: a character's name comes out three different ways in three chapters, and nobody wants to fix that by hand for hundreds of chapters.

## Approach

YANT is a small workbench (FastAPI and SvelteKit) that fetches chapters, finds the names in each one, and translates it with an LLM in a single call, using a per-novel glossary so names stay consistent.

## Key decisions

- **One call per chapter** for names and translation together, which keeps the cost per chapter low and measurable.
- **The glossary is the source of truth** for names; the model is told to follow it.
- **Never work around a site's bot checks or copy protection.**

## Status

In regular use. The repository is private.

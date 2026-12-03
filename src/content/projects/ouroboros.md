---
title: "Ouroboros"
area: security
rank: 2
summary: "An SSH honeypot where an LLM answers any command an attacker types, so it is hard to fingerprint."
status: "In progress"
badge: "In progress"
year: "2025"
started: "October 2025"
kind: "SSH honeypot"
stack: ["Python", "Paramiko", "Gemini", "React", "D3.js", "Flask"]
links:
  repo: https://github.com/Gin5115/Ouroboros
featured: 2
preview: ouroboros
previewAlt: "Example terminal session: an attacker types commands and the honeypot replies with believable output written by an LLM."
cover:
  src: /images/projects/ouroboros-dashboard.png
  alt: "Ouroboros dashboard showing login attempts, unique IPs, the attack kill chain, password strength, and the top usernames and passwords attackers tried."
home:
  kicker: "Security · In progress"
  text: "An SSH honeypot where an LLM answers any command an attacker types. Canned honeypots are spotted on the first unknown command; this one keeps the attacker talking."
---

## Problem

Traditional honeypots answer a fixed set of commands with hardcoded output. Attackers notice quickly: an unknown command returns nothing useful, and the session ends before you learn anything about their techniques.

## Approach

- **Custom SSH server** built from scratch with Python and Paramiko, posing as a production database host.
- **Adaptive responses:** commands without a static response go to Gemini 2.5 Flash-Lite, which generates realistic terminal output in real time.
- **Automatic classification:** every session is labelled by attack type, skill level and severity, and techniques are mapped to MITRE ATT&CK.
- **Live dashboard** in React and D3.js: world map, heatmap, kill chain and session replay, backed by a Flask API.

## Key decisions

- **Static first, LLM second.** Common commands and the fake filesystem are configured statically; the model only fills the gaps, which keeps responses fast and consistent.
- **Structured logs.** Every event is written as NDJSON, so sessions can be analysed and replayed without the dashboard.
- **Run it isolated.** The honeypot is meant for a separate VM or server, never a machine that matters.

## What I would change

Add an evaluation of how often the model's output gives the honeypot away, instead of judging realism by eye.

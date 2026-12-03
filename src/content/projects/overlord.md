---
title: "Overlord"
area: tools
rank: 12
summary: "A Discord bot with an economy, games and moderation tools across 20+ servers."
status: "Completed"
badge: "6,000+ users"
year: "2022"
started: "June 2022"
kind: "Discord bot"
stack: ["Python", "discord.py", "MongoDB", "Flask"]
links:
  repo: https://github.com/SathishKumar5115/Discord_Py_Overlord
preview: overlord
previewAlt: "Example Discord chat: a user types daily and the bot replies with their coins and balance."
---

## Problem

Small Discord communities want fun features (games, a currency to earn and spend) and moderation help, without stitching together several bots.

## Approach

- One bot built with Python and discord.py: a virtual currency system, games like tic-tac-toe, GIFs and moderation tools.
- MongoDB for user data and balances; hosted on Heroku with a small Flask service.
- At its peak it served 6,000+ users across 20+ servers, handling around 50,000 commands a day with 99.8% uptime.

## Key decisions

- **Open source for beginners.** The repository doubles as a starting point for people learning to contribute to open source, with step-by-step setup instructions.
- **One bot, many features.** Communities install one thing instead of several.

## What I would change

I would add automated tests and structured logging; most bugs were found by users, not by me.

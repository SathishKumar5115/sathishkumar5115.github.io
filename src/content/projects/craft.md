---
title: "CRAFT"
area: research
rank: 1
summary: "A defence for federated intrusion detection that scores each client update class by class on a trusted probe."
status: "Published"
badge: "NCSET paper"
year: "2026"
started: "September 2025"
kind: "M.Tech research"
stack: ["Python", "TensorFlow", "Federated learning"]
links:
  paper: https://drive.google.com/file/d/1U8JQmp3BYteuLf2pUWf57FomA6q4MwWL/view
featured: 1
fact: "−10% worst-case recall loss, against −92% for FedAvg"
preview: craft
previewAlt: "Bar chart: worst-case recall loss is 92% for FedAvg, 17% for FLTrust and 10% for CRAFT."
---

## Problem

Several organisations want to train one intrusion detection model without sharing their network traffic. Federated learning allows that, but a single compromised organisation can poison the shared model. Most defences flag updates that look statistically unusual. In network security every organisation really does see different traffic, so honest updates already look unusual, and those defences either miss the attacker or punish honest clients.

## Approach

CRAFT ignores what an update looks like and measures what it does, class by class, on a small trusted sample held by the server. It asks two questions of every client: is it competent overall, and does its update damage any single attack class compared with the current global model? Clearly weak clients are excluded, the rest are clipped and weighted by how harmless they are.

## Results

With 30% of clients attacking on UNSW-NB15, the worst-case loss of detection on the attacked class falls to 10%, against 17% for FLTrust and 92% for FedAvg. The design was fixed on validation data and then evaluated once on the official held-out test set across fresh seeds, over 438 federated training runs in total.

## What it costs

About 0.7 macro-F1 points and 3.5 points of extra false alarms on clean data, and the suspect list also flags about half of the honest clients. The harm weighting needs roughly 10,000 flows per client; below that, the exclusion-only variant is safer. All of this is reported in the paper.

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
stack: ["Python", "TensorFlow", "Kaggle T4"]
links:
  paper: https://drive.google.com/file/d/1U8JQmp3BYteuLf2pUWf57FomA6q4MwWL/view
featured: 1
preview: craft
previewAlt: "Bar chart: worst-case recall loss is 92% for FedAvg, 17% for FLTrust and 10% for CRAFT."
kicker: "Research · M.Tech project, VIT Chennai"
lede: "A defence for federated intrusion detection that judges each client update by what it does to every attack class, not by how unusual it looks."
citation:
  title: "Byzantine-Robust Federated Learning Framework for Network Intrusion Detection Under Non-IID Data"
  authors: "Sathishkumar R and Prasad M, VIT Chennai"
  venue: "NCSET"
facts:
  - { k: "venue", v: "NCSET" }
  - { k: "when", v: "2026" }
  - { k: "type", v: "M.Tech research" }
  - { k: "stack", v: "Python, TensorFlow, Kaggle T4" }
  - { k: "data", v: "UNSW-NB15, deduplicated" }
  - { k: "setup", v: "10 clients, 3 compromised" }
figure: craft-bars
fact:
  value: "−10%"
  label: "worst-case loss of detection, against −92% for FedAvg"
home:
  kicker: "Research · NCSET paper · 2026"
  text: "A defence for federated intrusion detection. It judges each client update by what it does to every attack class, not by how unusual it looks."
---

## The problem

Several organisations want to train one shared intrusion detection model without sharing their traffic. Federated learning allows that: each one trains locally and sends only a model update. But if one organisation is compromised, it can send a poisoned update and quietly blind the shared model to one kind of attack.

## Why existing defences fail

Most defences flag updates that look statistically unusual. In network security every organisation genuinely sees different traffic: a campus sees scans, a hosting provider sees exploits, an enterprise sees mostly normal flows. Honest updates already look unusual, so the "outlier" assumption breaks.

Defences that do test updates on server-held data, such as FLTrust and Zeno, reduce each client to **one number**. A targeted attacker that destroys one attack class while behaving normally on the other five barely moves it.

## How CRAFT works

Every round, the server runs each returned model on a small trusted probe of 600 flows, 100 per class, and asks two separate questions.

1. **Is this client competent overall?** Sort clients by mean per-class accuracy and find the largest gap. Drop the lower group only if it is at most half as good as the upper one, so honest but different clients are never thrown out.
2. **Does this update damage any one class?** Compare each client with the current global model, class by class: lost confidence in the true class, and traffic pushed towards "Normal". Differences smaller than the probe's noise allowance are ignored.
3. **Aggregate.** Clip what remains and weight each client by how harmless it is. Clients that score low are listed as suspects for the operator to investigate.

## Results

Under every attack I tested, CRAFT kept the highest recall on the attacked class, 5 to 10 points above the best baseline. It flagged attackers in **99.7%** of client-rounds. None of the gradient-space baselines produce any detection output at all.

## What it costs

The defence is not free, and the paper says so. On clean data, macro-F1 drops from `0.648` to `0.641` and the false-alarm rate rises by 3.5 points. The suspect list also flags about half of the honest clients, so it is a pointer for investigation, not a verdict. The harm weighting also needs roughly 10,000 flows per client; below that, the exclusion-only variant is safer.

## How I tested it

UNSW-NB15, cleaned first: about 30,000 conflicting rows, 46,000 exact duplicates and 954 rows leaking into the test partition were removed. Ten clients, three compromised, 30 rounds, Dirichlet α = 0.5 label skew. Every design choice was made on three seeds with a validation split; the design was then frozen and run once on three new seeds against the official held-out test file. 438 training runs in total.

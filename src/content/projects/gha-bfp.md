---
title: "GHA-BFP+"
area: data
rank: 6
summary: "A GitHub Actions bot that predicts whether a pull request will break the build."
status: "Completed"
badge: "Completed"
year: "2026"
started: "March 2026"
kind: "ML service"
stack: ["Python", "scikit-learn", "SHAP", "FastAPI", "GitHub Actions"]
links:
  repo: https://github.com/Gin5115/gha-bfp-plus
preview: gha-bfp
previewAlt: "Example pull request comment from the bot predicting that the change will fail the build."
---

## Problem

Continuous integration runs are slow, and a pull request that is going to fail wastes everyone's time. Earlier warning lets an author fix things before the build runs.

## Approach

A GitHub Actions workflow runs on every pull request. It collects 26 features about the change (files and lines changed, the repository's recent failure rate, the author's history, the workflow configuration) and sends them to a small prediction service. A random forest trained on a public build-history dataset returns the chance of failure, SHAP picks the features that drove the prediction, and the bot posts a short explanation as a comment on the pull request.

## Key decisions

- **Time-ordered training split,** so the model is never evaluated on builds older than the ones it learned from.
- **Explain, don't just score.** A probability alone is easy to ignore; the comment says which factors raised the risk.
- **Free hosting** for the service, with a retry and wake-up ping to handle cold starts.

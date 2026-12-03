---
title: "AirSense"
area: iot
rank: 9
summary: "An indoor air-quality monitor: ESP32 sensors stream to a Flutter app with live graphs and alerts."
status: "Completed"
badge: "Team of 3"
year: "2024"
started: "April 2024"
kind: "Air-quality monitor, team project"
team: 3
stack: ["ESP32", "DHT11", "MQ-135", "Flutter", "Firebase"]
links:
  repo: https://github.com/Aravind011464/AirSense
preview: airsense
previewAlt: "Example app readings: 29 degrees, 64% humidity, poor air, with a tip to open a window."
---

## Problem

Poor indoor air quality is invisible until people feel unwell. We wanted a cheap way to measure it in a room and tell people what to do about it.

## Approach

A team project with two classmates. An ESP32 reads temperature and humidity from a DHT11 sensor and pollutants from an MQ-135 sensor; LEDs and a buzzer warn on the spot. Readings stream through Firebase Realtime Database to a Flutter app with live graphs, alerts and simple recommendations such as opening a window.

## What I would change

Calibrate the MQ-135 against a reference meter; its raw readings are only good for relative trends.

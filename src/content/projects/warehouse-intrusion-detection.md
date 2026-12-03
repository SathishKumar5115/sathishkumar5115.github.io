---
title: "Warehouse Intrusion Detection"
area: iot
rank: 10
summary: "A low-cost warehouse alarm: an ESP32 motion sensor sends real-time alerts to a Flutter app."
status: "Completed"
badge: "Completed"
year: "2024"
started: "January 2024"
kind: "Hardware alarm"
stack: ["ESP32", "C++", "MQTT", "Flutter", "Firebase"]
links:
  repo: https://github.com/SathishKumar5115/Warehouse-Intrusion-Detection
preview: warehouse-intrusion-detection
previewAlt: "Example phone notification: motion detected in Bay 2 at 02:14."
---

## Problem

Many warehouses in India still rely on locks and keys. A break-in is often discovered only the next morning, and commercial alarm systems are too expensive for small operators.

## Approach

- **Hardware:** an ESP32 with a PIR motion sensor, buzzer and LED at each entry point.
- **Alerts:** break-ins trigger the local alarm and a notification to the owner's phone over MQTT (EMQX cloud).
- **App** in Flutter with Firebase: login, admin registration, entry-point navigation, and an unlock button so authorised entries don't trigger the alarm.

## Key decisions

- **Cheap, off-the-shelf parts,** so a small warehouse can afford it.
- **MQTT for alerts:** lightweight and reliable on poor connections.
- **Built as a team** with two collaborators.

## What I would change

It was never tested in a real warehouse. A field trial would show false alarms and battery life, which the lab setup could not.

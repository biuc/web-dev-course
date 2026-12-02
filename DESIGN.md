---
name: 识题
description: A quiet course workbook for Web frontend practice.
colors:
  primary: "#295841"
  primary-deep: "#1d4432"
  selected: "#e0ecdf"
  masthead: "#203b33"
  on-masthead: "#f4fbf3"
  ground: "#eef1ec"
  paper: "#ffffff"
  ink: "#202b25"
  muted-ink: "#4f5e56"
  control-line: "#7b8d81"
  correction: "#992f37"
typography:
  display:
    fontFamily: "Workbook Serif, Songti SC, SimSun, Noto Serif SC, serif"
    fontSize: "41px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0px"
  headline:
    fontFamily: "Microsoft YaHei, PingFang SC, Noto Sans SC, system-ui, sans-serif"
    fontSize: "31px"
    fontWeight: 700
    lineHeight: 1.32
  body:
    fontFamily: "Microsoft YaHei, PingFang SC, Noto Sans SC, system-ui, sans-serif"
    fontSize: "15px"
    lineHeight: 1.55
  index:
    fontFamily: "Cascadia Mono, SFMono-Regular, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1
rounded:
  control: "6px"
  index: "4px"
spacing:
  close: "8px"
  grouped: "12px"
  section: "30px"
  desktop-gutter: "38px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "7px 13px"
  button-primary-hover:
    backgroundColor: "{colors.primary-deep}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "7px 13px"
  button-danger:
    backgroundColor: "{colors.correction}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "7px 13px"
  answer-index-current:
    backgroundColor: "{colors.masthead}"
    textColor: "{colors.on-masthead}"
    typography: "{typography.index}"
    rounded: "{rounded.index}"
    height: "41px"
---

# Design System: 识题

## Overview

**Creative North Star: "The course workbook"**

The interface brings the useful parts of a printed workbook to the browser: a course index, numbered questions, and a separate place to check answers. The masthead is distinctive; the reading surface is quiet enough for long practice sessions.

**Key Characteristics:**
- A small serif wordmark and workbook title, with familiar sans-serif reading and controls.
- Numbered indexes reflect the order of real chapters or questions.
- Progress and corrections have visually distinct states.

## Colors

### Primary
- **Forest ink:** primary actions, navigation and the current question. Pale sage marks an active selection or groups the featured test.

### Secondary
- **Correction red:** incorrect answers and destructive actions. Keep a text label or symbol alongside the color.

### Neutral
- **Workbook ground and white paper:** gray-green for the surrounding workspace, white for question sheets, previews, and fields.
- **Reading ink and control lines:** high-contrast text, quieter metadata, and visible field boundaries.

## Typography

The locally bundled Noto Serif SC subset is exposed as Workbook Serif and used for the wordmark and home title. Headlines, body copy, and controls use the system Chinese sans-serif stack. Monospaced tabular numbers belong to chapter and question indexes, not general labels.

## Layout

Pages share a centered shell, with a 1216px maximum including gutters. Keep work first and secondary information adjacent to it. At 700px and below, the answer card and secondary sections flow below the reading area; mobile navigation has its own row outside the scroll region.

## Elevation & Depth

Use tonal separation and borders on the page. Reserve the soft shadow for dialogs that interrupt the current task.

## Shapes

Controls and framed reading surfaces use a modest 6px radius. The numbered answer buttons use a tighter 4px radius and keep their footprint when state changes.

## Components

- **Buttons:** filled forest for the main command, a white outlined treatment for secondary actions, and correction red for destructive confirmation.
- **Fields:** white surfaces, readable boundaries, and a visible focus outline. Options use native radio buttons and checkboxes with a full-width text label.
- **Navigation:** the active route uses an underline on desktop and a top border on mobile.
- **Answer card:** the current question is filled in dark forest. An answered question carries a check independently of whether it is current. Correctness is not shown before a test is submitted.

## Do's and Don'ts

- **Do** number actual sequences and keep the current position stable.
- **Do** give errors and selected states a second signal besides color.
- **Don't** turn chapter lists into uniform dashboard cards or use a shadow to separate every panel.
- **Don't** use the correction treatment as a decorative accent.

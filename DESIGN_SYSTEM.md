# GESTUS Design System

Visual language & UI token specification for **GESTUS** (Interactive BISINDO Sign Language Learning & AI Hand Tracking).

---

## 1. Color Palette

### Core Surfaces & Ink
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F9F8F6` | Primary screen background (warm off-white) |
| `--bg-surface` | `#FFFFFF` | Elevated cards, modals, bottom sheets |
| `--bg-surface-subtle` | `#F1EFEA` | Secondary containers, inactive progress tracks |
| `--ink-primary` | `#18181B` | Headings, primary body text |
| `--ink-secondary` | `#6B7280` | Subtitles, helper copy, secondary links |
| `--ink-muted` | `#A1A1AA` | Inactive dots, disabled states |
| `--cta-black` | `#0A0A0A` | Solid pill primary CTA background |
| `--cta-black-hover` | `#222225` | Hover / pressed state for solid pill CTA |
| `--cta-text` | `#FFFFFF` | Text & icons inside solid pill CTA |

### Pastel Glow Accents (Mascot & Status)
| Variant | Gradient Start | Gradient End | Glow Shadow (RGBA) | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `orange` | `#FF7E67` | `#FFC371` | `rgba(255, 148, 102, 0.42)` | Hero mascot, warm welcome |
| `lime` | `#5EE36E` | `#D4F542` | `rgba(126, 232, 92, 0.40)` | AI Hand Tracking badge, active recognition |
| `blue` (`sky`) | `#4FACFE` | `#7BE3FF` | `rgba(91, 184, 255, 0.40)` | Guidance, camera/tips |
| `pink` | `#FF6FD8` | `#FFA3E3` | `rgba(255, 111, 216, 0.38)` | Playful accent, milestones |

### Badge / Pill Accent
- **AI Hand Tracking Pill**: Background `#C8F36B`, Text `#182608`, `rounded-full`.

---

## 2. Typography

- **Display / Headings**: `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`
- **Body / UI**: `'Inter', system-ui, -apple-system, sans-serif`

| Role | Size | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| `display-lg` (Brand / Hero) | `32px` (`2rem`) | `800` (ExtraBold) | `1.1` | `-0.02em` |
| `heading-md` (Screen Title) | `24px` (`1.5rem`) | `700` (Bold) | `1.2` | `-0.015em` |
| `body-md` (Subtitle) | `15px` (`0.9375rem`) | `400` (Regular) | `1.5` | `0em` |
| `label-cta` (Button) | `15px` (`0.9375rem`) | `600` (SemiBold) | `1.2` | `0em` |
| `label-badge` (Pill Tag) | `12px` (`0.75rem`) | `600` (SemiBold) | `1.2` | `0.01em` |

---

## 3. Border Radius

| Token | Value | Usage |
| :--- | :--- | :--- |
| `radius-pill` | `9999px` | `PillButton`, status badges, `ProgressBar`, mascot eyes |
| `radius-card` | `24px` (`1.5rem`) | Main content cards, camera viewport frame |
| `radius-inner` | `16px` (`1rem`) | Nested list items, option tiles |
| `radius-sm` | `10px` (`0.625rem`) | Compact chips, icon containers |

---

## 4. Spacing & Layout

- **Base Grid**: `4px` unit (`4, 8, 12, 16, 20, 24, 32, 40, 48`).
- **Screen Horizontal Gutter**: `24px` (`px-6`).
- **Card Internal Padding**: `20px`–`24px` (`p-5` / `p-6`).
- **Vertical Section Rhythm**: `24px`–`32px` between mascot stage, copy block, and bottom CTA dock.
- **CTA Height**: `52px` (`h-[52px]`) minimum touch target for `PillButton`.
- **Motion Principles**:
  - Pure CSS keyframes (no Lottie).
  - Organic breathing (`4.2s ease-in-out infinite`) + natural double/single blink (`4.8s infinite`) on `GlowBlob`.
  - Respect `@media (prefers-reduced-motion: reduce)`.

# Visual Guide - Metadata Display

## Form Input (Updated)

```
┌─────────────────────────────────────────┐
│  PROMPT TITLE                           │
│  ┌─────────────────────────────────┐   │
│  │ Marketing Email Generator       │   │
│  └─────────────────────────────────┘   │
│                                         │
│  MODEL NAME                             │
│  ┌─────────────────────────────────┐   │
│  │ GPT-4                           │   │ ← NEW FIELD
│  └─────────────────────────────────┘   │
│                                         │
│  PROMPT CONTENT                         │
│  ┌─────────────────────────────────┐   │
│  │ Write a professional marketing  │   │
│  │ email for a new product launch  │   │
│  │ targeting small business owners │   │
│  └─────────────────────────────────┘   │
│                                         │
│     [ Save Prompt ]                     │
└─────────────────────────────────────────┘
```

## Prompt Card (Before Metadata)

```
┌─────────────────────────────────────────┐
│  Marketing Email Generator              │
│                                         │
│  Write a professional marketing         │
│  email for a new product...             │
│                                         │
│  ★★★★☆ 4.5 ★ (12 ratings)             │
│                                         │
│  [ Delete ]                             │
└─────────────────────────────────────────┘
```

## Prompt Card (With Metadata) ⭐ NEW

```
┌─────────────────────────────────────────┐
│  Marketing Email Generator              │
│  ┌───────────────────────────────────┐ │
│  │ 📊 METADATA                       │ │ ← NEW SECTION
│  │                                   │ │
│  │ Model:    GPT-4                   │ │
│  │ Created:  Jan 27, 2026, 03:30 PM │ │
│  │ Tokens:   85 - 127  [HIGH]       │ │ ← Color-coded
│  └───────────────────────────────────┘ │
│                                         │
│  Write a professional marketing         │
│  email for a new product...             │
│                                         │
│  ★★★★☆ 4.5 ★ (12 ratings)             │
│                                         │
│  [ Delete ]                             │
└─────────────────────────────────────────┘
```

## Confidence Badge Colors

### High Confidence (<1000 tokens)
```
┌─────────────────────┐
│ Tokens: 85 - 127    │
│         ┌──────┐    │
│         │ HIGH │    │ ← Green background
│         └──────┘    │   #4caf50
└─────────────────────┘
```

### Medium Confidence (1000-5000 tokens)
```
┌─────────────────────┐
│ Tokens: 2,450 - 3,200│
│         ┌────────┐   │
│         │ MEDIUM │   │ ← Yellow background
│         └────────┘   │   #ffc107
└─────────────────────┘
```

### Low Confidence (>5000 tokens)
```
┌─────────────────────┐
│ Tokens: 7,250 - 9,800│
│         ┌─────┐      │
│         │ LOW │      │ ← Red background
│         └─────┘      │   #f44336
└─────────────────────┘
```

## Metadata Section Detail

```
╔═══════════════════════════════════════╗
║ 📊 METADATA CONTAINER                 ║
║ Background: rgba(0, 212, 255, 0.05)  ║
║ Border: 1px solid rgba(0, 212, 255, 0.2) ║
╠═══════════════════════════════════════╣
║                                       ║
║  Model: ➜ GPT-4                       ║
║  ↑        ↑                           ║
║  Cyan     Amber (highlighted)         ║
║                                       ║
║  Created: ➜ Jan 27, 2026, 03:30 PM   ║
║  ↑           ↑                        ║
║  Cyan        White text               ║
║                                       ║
║  Updated: ➜ Jan 27, 2026, 04:15 PM   ║
║  (Only shown if different)            ║
║                                       ║
║  Tokens: ➜ 85 - 127  [HIGH]          ║
║  ↑         ↑          ↑               ║
║  Cyan      Gray       Green badge     ║
║                                       ║
╚═══════════════════════════════════════╝
```

## Complete Prompt Card Layout

```
┌─────────────────────────────────────────────┐
│                                             │
│  📝 Marketing Email Generator               │ ← Title (large, cyan)
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │ 📊 METADATA                           │ │
│  │ ─────────────────────────────────────│ │
│  │ Model:    GPT-4                       │ │ ← Model (amber)
│  │ Created:  Jan 27, 2026, 03:30 PM     │ │ ← Timestamp (white)
│  │ Tokens:   85 - 127  [HIGH]           │ │ ← Range + badge
│  └───────────────────────────────────────┘ │
│                                             │
│  Write a professional marketing email for  │ ← Preview (gray)
│  a new product launch targeting small...   │
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │ ⭐ RATING                             │ │
│  │ ─────────────────────────────────────│ │
│  │ ★★★★☆                               │ │ ← Interactive stars
│  │ 4.5 ★ (12 ratings)                   │ │
│  └───────────────────────────────────────┘ │
│                                             │
│  [ Delete ]  [ + Add Note ]                │ ← Action buttons
│                                             │
└─────────────────────────────────────────────┘
```

## Sorting Visualization

### Before (Random Order)
```
┌─────────────┬──────────────────────┐
│ Prompt 1    │ Created: Jan 20      │
├─────────────┼──────────────────────┤
│ Prompt 2    │ Created: Jan 27      │ ← Newest
├─────────────┼──────────────────────┤
│ Prompt 3    │ Created: Jan 15      │ ← Oldest
└─────────────┴──────────────────────┘
```

### After (Sorted by createdAt DESC)
```
┌─────────────┬──────────────────────┐
│ Prompt 2    │ Created: Jan 27      │ ← Newest (top)
├─────────────┼──────────────────────┤
│ Prompt 1    │ Created: Jan 20      │
├─────────────┼──────────────────────┤
│ Prompt 3    │ Created: Jan 15      │ ← Oldest (bottom)
└─────────────┴──────────────────────┘
```

## Color Palette

```
┌─────────────────────────────────┐
│ METADATA SYSTEM COLOR PALETTE   │
├─────────────────────────────────┤
│ Background:  #1e1e2e (dark)     │
│ Container:   rgba(0,212,255,0.05)│
│ Border:      rgba(0,212,255,0.2)│
│ Labels:      #00d4ff (cyan)     │
│ Model Name:  #ffc107 (amber)    │
│ Text:        #e0e0e0 (white)    │
│ Gray Text:   #a0a0b0 (gray)     │
├─────────────────────────────────┤
│ CONFIDENCE BADGES:              │
│ High:        #4caf50 (green)    │
│ Medium:      #ffc107 (yellow)   │
│ Low:         #f44336 (red)      │
└─────────────────────────────────┘
```

## Responsive Behavior

### Desktop (>968px)
```
┌──────────────┬─────────────────────┐
│   FORM       │    PROMPT CARDS     │
│   (Sticky)   │    (Scrollable)     │
│              │                     │
│  [Title]     │  ┌───────────────┐  │
│  [Model]     │  │ Prompt 1      │  │
│  [Content]   │  │ + Metadata    │  │
│  [Save]      │  └───────────────┘  │
│              │  ┌───────────────┐  │
│              │  │ Prompt 2      │  │
│              │  │ + Metadata    │  │
│              │  └───────────────┘  │
└──────────────┴─────────────────────┘
```

### Mobile (<968px)
```
┌─────────────────────┐
│      FORM           │
│                     │
│  [Title]            │
│  [Model]            │
│  [Content]          │
│  [Save]             │
├─────────────────────┤
│   PROMPT CARDS      │
│                     │
│  ┌───────────────┐  │
│  │ Prompt 1      │  │
│  │ + Metadata    │  │
│  └───────────────┘  │
│  ┌───────────────┐  │
│  │ Prompt 2      │  │
│  │ + Metadata    │  │
│  └───────────────┘  │
└─────────────────────┘
```

## Interactive States

### Hover on Metadata
```
Before:
┌───────────────────────────┐
│ Model: GPT-4              │
└───────────────────────────┘

On Hover:
┌───────────────────────────┐
│ Model: GPT-4              │ ← Slightly brighter
└───────────────────────────┘
```

### Missing Metadata (Backward Compatible)
```
┌─────────────────────────────────────────┐
│  Old Prompt (No Metadata)               │
│  ┌───────────────────────────────────┐ │
│  │ ⚠️ No metadata available          │ │ ← Fallback message
│  └───────────────────────────────────┘ │
│                                         │
│  This is an old prompt without...       │
└─────────────────────────────────────────┘
```

## Token Estimation Visual Examples

```
┌─────────────────────────────────────┐
│ SHORT PROMPT (< 1000 tokens)        │
│ Tokens: 12 - 18  [HIGH] 🟢         │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ MEDIUM PROMPT (1000-5000 tokens)    │
│ Tokens: 2,450 - 3,200  [MEDIUM] 🟡 │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ LONG PROMPT (> 5000 tokens)         │
│ Tokens: 7,250 - 9,800  [LOW] 🔴    │
└─────────────────────────────────────┘
```

## Animation & Transitions

All metadata elements use smooth transitions:
- Fade-in when prompt card loads
- Hover effects (0.3s ease)
- Color transitions for badges
- Smooth scrolling for prompt list

## Accessibility

✅ Semantic HTML structure
✅ Color contrast ratios met (WCAG AA)
✅ Keyboard navigation support
✅ Screen reader friendly labels
✅ Clear visual hierarchy

---

This visual guide shows how the metadata tracking system integrates seamlessly into the existing UI! 🎨

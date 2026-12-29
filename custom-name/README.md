# 3D Name Designer - Project Description

## Overview

**3D Name Designer** is a web application that enables users to create personalized 3D objects ready for 3D printing. The platform provides an intuitive visual editor with real-time 3D preview, allowing users to customize designs and export print-ready STL files.

The initial product launch focuses on **personalized children's door name signs** — a popular item for nurseries, kids' rooms, and gifts.

---

## Product Vision

Create an accessible tool that bridges the gap between design and 3D printing, empowering users without CAD experience to produce professional-quality personalized objects.

---

## First Product: Children's Door Name Sign

### Description

A decorative two-piece name sign designed to be mounted on bedroom doors. The design consists of:

1. **Initial Letter (Back Layer)** — A large serif capital letter representing the first letter of the child's name
2. **Full Name (Front Layer)** — The complete name in an elegant script font, positioned to overlay the initial

Both pieces are printed separately, allowing for different colors and materials, then assembled together for a layered 3D effect.

### Design Examples

| Name | Initial Color | Name Color | Style |
|------|---------------|------------|-------|
| Andrea | Gold/Beige | White | Serif A + Script overlay |
| Valeria | Soft Pink | White/Mint | Serif V + Script overlay |
| Guille | Mint/Turquoise | White | Serif G + Script overlay |

---

## Core Features

### 1. Real-Time 3D Preview

- Interactive 3D canvas showing the assembled design
- Rotate, zoom, and pan controls
- Toggle between assembled view and exploded view (separate pieces)
- Light/dark background options to visualize different wall colors

### 2. Name Input & Configuration

- **Name Input Field** — User types the child's name
- **Automatic Initial Detection** — First letter is automatically used for the back piece
- **Name Validation** — Handle special characters, accents (é, ñ, ü), and edge cases

### 3. Font Selection

#### Initial Letter (Back Piece)
- Font family: Serif fonts
- Suggested options:
  - Times New Roman
  - Georgia
  - Playfair Display
  - Cormorant Garamond
  - Libre Baskerville

#### Full Name (Front Piece)
- Font family: Script/Calligraphy fonts
- Suggested options:
  - Great Vibes
  - Dancing Script
  - Pacifico
  - Allura
  - Sacramento

### 4. Size Configuration

| Parameter | Default | Min | Max | Unit |
|-----------|---------|-----|-----|------|
| Initial Height | 150 | 80 | 300 | mm |
| Initial Thickness | 10 | 5 | 20 | mm |
| Name Height | 40 | 20 | 80 | mm |
| Name Thickness | 5 | 3 | 15 | mm |

### 5. Position Adjustment

- Vertical offset of the name relative to the initial
- Horizontal offset for fine-tuning alignment
- Visual guides showing optimal placement zones

### 6. Export Options

- **STL Export** — Industry-standard format for 3D printing
  - Separate files for each piece (initial.stl, name.stl)
  - Combined file option for preview purposes
- **Print Settings Recommendations** — Suggested layer height, infill, supports

---

## User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  1. Landing Page                                                │
│     - Example gallery showcasing finished products              │
│     - "Start Designing" CTA                                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. Design Editor                                               │
│     ┌─────────────────────┬─────────────────────────────────┐  │
│     │                     │  Controls Panel                 │  │
│     │                     │  ├─ Name Input                  │  │
│     │   3D Preview        │  ├─ Initial Font Selector       │  │
│     │   Canvas            │  ├─ Name Font Selector          │  │
│     │                     │  ├─ Size Sliders                │  │
│     │                     │  ├─ Position Adjustments        │  │
│     │                     │  └─ Color Preview (visual only) │  │
│     └─────────────────────┴─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  3. Export & Download                                           │
│     - Preview final dimensions                                  │
│     - Download STL files (ZIP with both pieces)                 │
│     - Print instructions PDF                                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Technical Architecture

### Frontend

- **Framework**: React with TypeScript
- **3D Rendering**: Three.js with React Three Fiber
- **State Management**: Zustand or React Context
- **UI Components**: Tailwind CSS + Radix UI
- **Font Loading**: Google Fonts API + opentype.js for geometry generation

### 3D Generation Pipeline

1. **Text to Path** — Convert font glyphs to vector paths using opentype.js
2. **Path to Geometry** — Extrude 2D paths into 3D geometry
3. **Geometry Optimization** — Ensure manifold meshes suitable for printing
4. **STL Export** — Generate binary STL files client-side

### Key Libraries

| Purpose | Library |
|---------|---------|
| 3D Scene | three.js |
| React Integration | @react-three/fiber |
| 3D Controls | @react-three/drei |
| Font Parsing | opentype.js |
| STL Export | three-stdlib or custom exporter |
| UI | Tailwind CSS, Radix UI |

---

## Data Model

```typescript
interface NameSignDesign {
  id: string;
  name: string;
  
  initial: {
    letter: string;
    fontFamily: string;
    height: number;      // mm
    thickness: number;   // mm
  };
  
  fullName: {
    text: string;
    fontFamily: string;
    height: number;      // mm
    thickness: number;   // mm
    offsetX: number;     // mm, relative to initial center
    offsetY: number;     // mm, relative to initial center
  };
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Future Expansion

### Additional Products (Post-MVP)

1. **House Number Signs** — Street numbers with decorative frames
2. **Wedding Cake Toppers** — Names and dates with stand bases
3. **Desk Name Plates** — Professional name signs with stands
4. **Pet Tags** — Bone or circle shapes with pet names
5. **Holiday Ornaments** — Names in festive shapes (stars, trees, etc.)

### Platform Features (Post-MVP)

- User accounts to save designs
- Design sharing via unique URLs
- Order fulfillment integration (print and ship)
- Material/filament color recommendations
- Multi-language support
- Mobile-responsive editor

---

## Success Metrics

| Metric | Target (MVP) |
|--------|--------------|
| Design completion rate | > 60% |
| STL download rate | > 40% of completed designs |
| Average session duration | > 3 minutes |
| Return visitor rate | > 20% |

---

## MVP Scope

### In Scope

- [x] Single product: Door name sign
- [x] Real-time 3D preview
- [x] Name input with automatic initial detection
- [x] Font selection (3 serif + 3 script options)
- [x] Size customization (height and thickness)
- [x] Position adjustment for name overlay
- [x] STL export (two separate files)
- [x] Responsive design (desktop-first)

### Out of Scope (MVP)

- [ ] User accounts / saved designs
- [ ] Payment processing
- [ ] Print fulfillment service
- [ ] Mobile-optimized editor
- [ ] Additional product types
- [ ] Social sharing features

---

## References

- Attached images showing finished 3D printed examples (Andrea, Valeria, Guille)
- Similar products on Etsy for market research
- Three.js text geometry documentation

---

*Document Version: 1.0*  
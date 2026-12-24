# Design System

## Visual source

The system translates the supplied burgundy, blue-gray and warm-stone references into a tactile editorial interface. It does not reuse the original Birthday Experience identity.

The primary asset is `public/images/tarjeta-hbd-schnauzer.png`, copied from the updated reference. It includes the schnauzer and preserves the supplied proportions and artwork without text overlays.

## Foundations

| Token | Value | Use |
|---|---|---|
| `--wine` | `#441317` | Primary actions, headings, dark bands |
| `--wine-bright` | `#6A1D26` | Secondary burgundy accent |
| `--blue` | `#9AA7BA` | Cool highlight surfaces |
| `--stone` | `#D2CCC6` | Shadows, secondary surfaces |
| `--paper` | `#F3EFE8` | Main page background |
| `--ink` | `#1B1A1F` | Deep dark surfaces and text |
| `--white` | `#FFFAF4` | Text on dark surfaces |

## Typography

- Script/accent: Brush Script MT or Segoe Script when available.
- Interface and non-script headings: Helvetica, with Arial and sans-serif fallbacks.

The exact client-approved typefaces are not available in the references. The system uses broadly available fallbacks until licensed fonts can be selected.

## Scale

Desktop headings range from 44 px to approximately 104 px. Mobile headings begin at 44 px and use viewport-responsive variants. Body copy remains at 16 px or larger on small screens.

## Spacing

The primary content shell is 1180 px wide with 20 px side gutters. Mobile gutters are 16 px. Major sections use 60 px to 90 px of vertical rhythm.

## Borders and surfaces

- Buttons use 4 px corners.
- Cards use shallow, intentional shadows rather than layered glass effects.
- The principal card retains its transparent edges and original 1414:2100 proportions.
- The nostalgia postcard and cheers panel span the content width on desktop and adapt to mobile.
- Decorative sticker images occupy their own space so they do not obscure text.
- The letter form uses a centered heading, a warm paper panel, a blue informational band and an accessible preview dialog; its two-column fields stack on small screens.

## Buttons

Primary buttons use solid burgundy and warm-white text. Outline buttons preserve a border and do not rely on color alone. Touch targets are at least 44 px.

## Components

- `SiteHeader`
- `CardEntrance`
- `WishForm`
- Guest, private and album route layouts

## Motion

- Card entrance: restrained fade, vertical movement and slight rotation.
- Buttons: 2 px upward movement on hover.
- Landing opening: a short confetti animation using the wine, blue and stone tokens.
- Reduced motion: the card entrance has no transition, CSS transitions resolve immediately, and the confetti is hidden.

## Accessibility

- Semantic landmarks and labels.
- Visible keyboard focus.
- Text alternatives for visual assets.
- Minimum 44 px interactive targets.
- No motion dependency for content availability.
- Private and guest experiences remain clearly identified.

## Pending

- Select and license final display fonts.
- Verify contrast for every palette combination.
- Replace demonstration messages and copy when approved client content is available.
- Replace any placeholder private-access logic with server authorization.

# Visual Reference Analysis

## 1. Inventory of analyzed images

| File | Dimensions | Type | Direct role |
|---|---:|---|---|
| `references/moodboard.jpeg` | 1920 x 1080 | Main moodboard | Primary source for art direction, palette, typography and landing composition |
| `references/tarjeta-hbd.png` | 1414 x 2000 | Birthday card artwork | Required principal visual for the landing page |
| `references/background1.jpeg` | 1080 x 1920 | Portrait-oriented background/texture | Possible full-page or section background |
| `references/balloon.jpeg` | 1024 x 1536 | Balloon number | Decorative asset for a two-year or number-based moment |
| `references/color-palette.jpeg` | 1000 x 897 | Palette reference | Authoritative palette swatches and approximate HEX values |
| `references/font-style.jpeg` | 577 x 282 | Typography reference | Reference for script/display typography |
| `references/mural-phrase.jpeg` | 1200 x 1600 | Mural typography/phrase | Inspirational graphic copy treatment |
| `references/stickers.png` | 1415 x 2000 | Transparent-style sticker sheet | Decorative source for celebration motifs |
| `references/stickers2.png` | 1414 x 2000 | Transparent-style sticker sheet | Decorative source for illustration and wine motifs |
| `references/stickers3.jpeg` | 1200 x 800 | Celebration illustration | Decorative clinking-glasses artwork |

## 2. Description of each reference

### Moodboard

The moodboard presents a burgundy editorial birthday concept. It combines dark wine red, pale stone, handwritten script, strong mixed-case type, print-like annotation, red-cloth or burgundy surfaces, aged paper, and celebration objects. A web landing mockup occupies the central area and demonstrates a large two-column composition: editorial copy on the left and a framed card/portrait area on the right.

The moodboard also includes explicit art-direction notes:

- "Una celebracion hecha de recuerdos"
- "Un año más, Mil recuerdos"
- "For the love of nostalgia"
- "Una nota, una foto, un recuerdo"
- "Reemplazar el martini por esas copas de vino y poner 'Cheers por una nueva etapa'"
- "Poner esa schauzer en la parte arriba de esa imagen"
- "Older, wiser, & hotter than ever"
- "Colocar esa frase"
- "Números"

It is a working art-direction board, not a complete interface specification. The notes and the interface layout should be interpreted separately.

### `tarjeta-hbd.png`

This is a 2:3 portrait card in an approximately 1414 x 2000 proportion. It has a dense burgundy background, white and pale-blue typography, a large centered script treatment for "Para Fabiola", cutout-style birthday text and a framed childhood photograph.

The card is the strongest supplied visual asset and must remain visually intact. It includes:

- Fixed red/burgundy background.
- Large script name treatment.
- "UNA EDICIÓN MUY ESPECIAL" small heading.
- Mixed block letters spelling "FELIZ CUMPLEAÑOS".
- A vertical photograph frame.
- "DE TODOS LOS QUE TE QUEREMOS" bottom text.
- Additional party-hat, confetti and clinking-glasses decorations.

The image should be used as a complete primary graphic. It should not be rebuilt as HTML/CSS, redrawn, or substituted with an AI-generated alternative.

### `background1.jpeg`

A 1080 x 1920 pale textured background with an entire lower and middle field that can support a vertical photographic or editorial composition. The visible surface is neutral with subtle grain. It is suitable as a mobile-first background or content underlay, but should be checked for contrast before use.

### `balloon.jpeg`

A 1024 x 1536 transparent-looking burgundy balloon with the number 2. The number is prominent and dimensional. It is a useful anniversary/age asset only if the age or number is confirmed. It should not be assumed to be correct for the final celebration until the client confirms that 2 is required.

### `color-palette.jpeg`

This image declares three named swatches:

- Lazy Blue: `#9AA7BA`
- Dark Sienna: `#441317`
- Swirl: `#D2CCC6`

It also provides small RGB and CMYK values. The palette combines cool gray-blue, dark burgundy and warm pale gray.

### `font-style.jpeg`

A 577 x 282 typography sample. It shows a red banner with a white brush/script wordmark and a "DESIGN" descriptor. It establishes that mixed display styles are acceptable: expressive script, a serif-like or classical component in the moodboard, and a clean sans serif for interface copy.

The exact typeface is not identifiable with certainty from this image.

### `mural-phrase.jpeg`

A vertical 1200 x 1600 mural-style phrase in dark, hand-rendered red lettering on a warm textured wall: "OLDER, WISER, & HOTTER THAN EVER." It is a strong tonal and typographic reference for confident, irregular, hand-painted copy. It is not proposed as public website copy; it is inspiration only unless the client approves it.

### `stickers.png`

A 1415 x 2000 vertical sheet with a dark background and cream/white line-art stickers: cake, wine/champagne glasses and a party hat. The high-contrast ink style is useful for decorative motifs and print-like details.

### `stickers2.png`

A 1414 x 2000 sheet with cream/white party illustrations. It contains celebratory objects and line-art details that can support small accents, although this is not the primary visual.

### `stickers3.jpeg`

A 1200 x 800 celebration image of two clinking wine glasses on a dark navy or black background. It can serve as a cropped decorative moment or end-section visual. It is not a photograph of the person being celebrated and should not be presented as such.

## 3. Complete moodboard analysis

### Direction artistique

The identity is an editorial, intimate celebration piece with a wine-and-ink mood. It feels festive but nostalgic rather than bright or childish. The strongest visual logic is "a special edition" or "printed keepsake," supported by:

- Dark burgundy backgrounds.
- Pale, warm paper surfaces.
- Script and serif-like display type.
- Dark blue-gray secondary areas.
- Illustrated party objects.
- Framed family photographs.
- Mixed editorial layout and decorative annotations.

### Personality

Warm, elegant, personal and slightly irreverent. The tone is not corporate or minimalist. It expects a meaningful, memorable reveal and a tactile feeling.

### Palette

The authoritative extracted palette is:

- Dark Sienna/Burgundy: `#441317`
- Lazy Blue: `#9AA7BA`
- Swirl/Warm Stone: `#D2CCC6`
- Warm paper: `#F3EFE8` as a reasonable implementation approximation
- Wine accent: `#6A1D26` as an adjacent interface accent, not claimed as an original exact swatch
- Ink/Navy: `#1A1A24` or a dark neutral derived for readable text, not identified directly as a reference value

### Typography

- Primary script: closest to a connected brush/calligraphy style.
- Secondary display: a strong editorial serif or slab-like type with personality.
- Body text: a clean serif or humanist sans.
- Interface controls and labels: restrained sans serif for legibility.

Exact fonts cannot be identified from the images. The next phase should select licensed or openly licensed fonts and verify a close visual relationship. The supplied card must not be altered to match selected fonts.

### Textures and composition

The board alternates smooth solid fields with grain, paper and coarse wall textures. Composition is editorial rather than application-like: one dominant subject, asymmetrical text blocks, framed image, handwritten-style annotations and occasional cutout illustrations.

### Photography

The photograph treatment is intimate and direct: a single-person or family image inside a clean frame. The landing page should not use generic stock portraits. The supplied card and future real photographs should determine the photographic language.

## 4. Reusable graphic elements

- The complete supplied `tarjeta-hbd.png`.
- The burgundy, blue-gray and warm-stone palette.
- Party hats, cake, glasses, confetti and line-art sticker motifs.
- Grain/paper texture concepts.
- Framed portrait/card presentation.
- Script-over-serif type hierarchy.
- Balloon numbers only after confirming the relevant number.
- Print-cutout and small-annotation details.

The rest of the interface should use these elements sparingly. The background should not be the same as a watermark field across every section.

## 5. Use of `tarjeta-hbd.png`

- Keep the original file and do not crop, stretch or recolor it.
- Present it with `width: 100%; height: auto; object-fit: contain`.
- Use its full 2:3 proportion as the principal landing visual.
- On mobile, place it below the opening copy or beside it as a tall but fully visible card.
- On desktop, use a fixed visual column and reserve surrounding space for a restrained editorial composition.
- Do not add text over the card; the card itself contains all required lettering and artwork.
- Do not replace the baby/child photograph or the supplied name.

## 6. Differences from the original project

The new project must not reuse the original project's yellow/beige/olive identity, names, dates, passwords or personal media. Compared with the probable original experience:

- The principal palette is burgundy, blue-gray and warm stone.
- The visual language is more printed/editorial and nostalgic.
- The main asset is a fixed portrait card rather than an originally generic product illustration.
- The decoration is more tactile: stickers, cutouts, grain and line work.
- The interface should remain quiet around the card so it can dominate.

The first card/landing page is the visual anchor. The rest of the experience should preserve the asset's exact identity and rhythm.

## 7. Proposed landing-page design

1. A compact opening with a concise celebratory heading and one clear call to action.
2. A large display of `tarjeta-hbd.png` in a framed, but not synthetic or overly polished, presentation.
3. A small supporting explanation in plain language.
4. Separate guest and private-recipient entry actions without exposing private content.
5. A message section that later accepts submissions and clearly states validation/preview behavior.
6. A reveal/album section that becomes available only when the configured reveal conditions are met.
7. A restrained footer with privacy and access information.

The exact public copy must be approved before implementation. It should not invent a person, date, event detail or promise.

## 8. Mobile-first adaptation

- Define the card first and set its intrinsic ratio before surrounding layout.
- Keep text below or above the card instead of layering it over an image.
- Use 16 px or larger body copy and a minimum 44 px touch target.
- Avoid horizontal sticker or balloon overflow.
- Place the primary action after the opening copy or alongside it on larger screens.
- Use a one-column flow from 320 px upward and expand to two columns only when both columns are readable.
- Respect `prefers-reduced-motion`.
- Test with 200% text, narrow portrait and landscape viewports.

## 9. Pending decisions

- Confirm the intended age/number before using `balloon.jpeg`.
- Confirm the exact celebrant name and relationship; `tarjeta-hbd.png` already contains visible copy.
- Define the reveal date, timezone and private recipient access method.
- Confirm whether each decorative asset has the necessary usage permission.
- Determine exact public copy and the guest form fields.
- Select the final licensed fonts after approved art direction.

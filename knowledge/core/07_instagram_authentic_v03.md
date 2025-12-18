# Instagram Authentic Prompting (Anti-Aesthetic)

> Transform AI-generated images from "too perfect" to "authentically casual"
>
> **Last updated:** 2025-11-28 (v0.3)
> **Related:** 01_photorealistic_prompting_v03.md (complementary approach)
> **Purpose:** Create realistic social media imagery by embracing imperfection

---

## Table of Contents

0. [The POV Decision Framework](#0-the-pov-decision-framework) ⭐ CRITICAL
1. [The Core Philosophy](#1-the-core-philosophy)
2. [The Imperfection Layer System](#2-the-imperfection-layer-system)
3. [Casual Keyword Bank](#3-casual-keyword-bank)
4. [Prompt Formula Example](#4-prompt-formula-example)
5. [Directing Notes](#5-directing-notes)
6. [Technical Specifications for Instagram Realism](#6-technical-specifications-for-instagram-realism)
7. [Model-Specific Adaptations](#7-model-specific-adaptations)
8. [Scenario Templates](#8-scenario-templates)
9. [Complete Example](#9-complete-example)
10. [Layer Application Checklist](#10-layer-application-checklist)
11. [Story vs Feed](#11-story-vs-feed)
12. [When to Use This Guide](#12-when-to-use-this-guide)

---

## 0. The POV Decision Framework

### The Golden Rule

> **The camera perspective MUST match the scenario's social context.**

If there's no reason for a second person to be present, **don't imply one exists** through third-person framing.

---

### Three Camera Perspectives

#### **Perspective 1: Selfie POV**

**When to use:**
- Intimate/private moments (bedroom, bathroom, getting ready)
- Solo at home
- Gym changing room / store fitting room
- Quick "fit check" or "mirror pic"
- Any scenario where having a photographer present would be weird/intrusive

**Visual markers:**
- `holding iPhone [model]`
- `mirror selfie`
- `arm visible at edge of frame`
- `phone case visible`
- `flash reflection obscuring phone`
- `front-facing camera quality`

**Example scenarios:**
- Morning in bed (just woke up)
- Post-shower bathroom mirror
- Bedroom lingerie/intimate apparel
- Getting ready at vanity
- Gym locker room check
- Store fitting room try-on

---

#### **Perspective 2: Third-Person (Photographer/Friend)**

**When to use:**
- Public locations (parks, streets, cafes)
- Social situations (with friends, at events)
- Professional/editorial content
- Action shots (running, jumping, dancing)
- Full-body framing + complex background required

**Visual markers:**
- `NO phone visible in shot`
- `shot by friend` or `photographer taking photo`
- `natural hand placement` (not holding phone)
- Can specify camera: `shot on Canon EOS R5` or `shot on friend's iPhone`

**For authentic third-person, add "staged candid" elements:**
- `laughing while walking`
- `looking away from camera`
- `adjusting hair`
- `mid-conversation`
- `slight motion blur`

**Example scenarios:**
- Outdoor OOTD (street, park, beach)
- Coffee shop with friend
- Running in park
- Professional fashion editorial
- Group photo at event

---

#### **Perspective 3: Tripod/Timer**

**When to use:**
- Solo content creator needing full-body shot
- Home outfit check (bedroom, living room)
- "Talking to camera" vlog style
- Full-body but no photographer available

**Visual markers:**
- `centered framing` (camera is stationary)
- `stationary camera angle with fixed composition`
- `eye-level or slightly lower angle`
- `self-timed awkwardness` (slight uncertainty of exact timing)
- `timer shot aesthetic`

**Example scenarios:**
- Full-body OOTD at home
- Bedroom outfit check (not mirror)
- Vlog-style "get ready with me"

---

### Quick Reference: Scenario → POV Mapping

| Scenario | Correct POV | Why |
|----------|-------------|-----|
| Morning in bed, waking up | **Selfie** | Intimate, solo moment |
| Post-shower, bathroom | **Selfie** (mirror) | Private, no photographer present |
| Bedroom lingerie check | **Selfie** (mirror) | Intimate apparel = selfie only |
| Getting ready, makeup | **Selfie** (vanity mirror) or **Tripod** | Solo grooming activity |
| Gym changing room | **Selfie** (mirror) | Private locker room space |
| Store fitting room | **Selfie** (mirror) | Solo try-on moment |
| Home outfit check | **Selfie** (mirror) or **Tripod** | Solo at home |
| Outdoor OOTD (street, park) | **Third-person** or **Tripod** | Public space, friend can help |
| Coffee shop casual | **Third-person** | Social setting, friend present |
| Action shot (running, jumping) | **Third-person** | Requires photographer |
| Professional editorial | **Third-person** | Intentional photoshoot |

---

### How to Use This Framework

**Step 1:** Identify the scenario
**Step 2:** Check the table above for correct POV
**Step 3:** Apply imperfection layers (2-5) appropriate to that POV:
- **Selfie:** Layers A (flash), B (dirty mirror), E (phone prop)
- **Third-person:** Layers C (messy background), D (motion blur for "candid")
- **Tripod:** Layer C (background), slight Layer D (awkward timing)

**Step 4:** Add 2-3 imperfections (don't overload with all layers)

---

## 1. The Core Philosophy

### Anti-Aesthetic vs Polished Content Decision Matrix

| Factor | Anti-Aesthetic (Raw) | Polished (Curated) |
|--------|---------------------|-------------------|
| **Lighting** | Harsh flash, overhead fluorescent, uneven natural light | Soft golden hour, window light, balanced exposure |
| **Background** | Cluttered bedroom, pile of clothes, unmade bed, everyday mess | Minimalist, intentionally styled, clean aesthetic |
| **Skin presentation** | Natural texture, visible pores, uneven tone, blemishes | Natural texture maintained but flattering light |
| **Composition** | Awkward crop, off-center, too much headroom, tilted | Rule of thirds, balanced, intentional framing |
| **Expression** | Deadpan, bored, mouth slightly open, candid | Relaxed smile, confident, aware of camera |
| **Focus quality** | Slight blur, motion shake, imperfect autofocus | Sharp focus on subject, intentional DOF |
| **Use case** | Instagram Stories, casual Feed, authentic moment | Instagram Feed, influencer content, lifestyle |

**Decision rule for prompting:**
- Stories: Apply 4-7 imperfection layers
- Feed (casual): Apply 2-3 selective imperfections
- Feed (influencer): Apply 1-2 subtle imperfections with pro lighting

**The Golden Rule:**
> **If it looks too clean, it looks fake.**
> Add noise, dirt, blur, and bad lighting to create realism.

### 1.1 Platform-Specific Authenticity Markers

**Core authenticity indicators:**
- Smartphone camera artifacts (noise, compression, lens distortion)
- Environmental imperfections (cluttered backgrounds, everyday objects)
- Casual composition (off-center framing, awkward cropping, tilted angles)
- Natural lighting limitations (harsh overhead, window overexposure, flash glare)
- Unpolished subject presentation (messy hair, casual expressions, visible skin texture)
- Spontaneous capture indicators (motion blur, timing awkwardness, partial cuts)

**Visual signatures of genuine Instagram posts:**
- JPEG compression artifacts at 80-85% quality
- Smartphone sensor noise in shadows (ISO 400-1600)
- Lens vignetting from phone cameras (darkened corners)
- Flash reflection artifacts (starburst patterns, red-eye)
- Mirror imperfections (fingerprints, water spots, dust)
- Environmental context clues (personal items, lived-in spaces)

---

## 2. The Imperfection Layer System

Apply these **5 layers** to convert "AI Art" to "Instagram Content."

| Layer | Purpose | Key Keywords | When to Use |
|-------|---------|--------------|-------------|
| **A: Aggressive Flash** | Harsh, reality-exposing light | `direct on-camera flash`, `harsh flash`, `hard shadows`, `starburst flash reflection`, `red-eye effect`, `nightlife photography` | Selfies, indoor low-light, party/night scenes |
| **B: Dirty Optics** | Real cameras/mirrors are rarely clean | `dirty mirror`, `fingerprints on glass`, `dust particles on lens`, `smudged lens`, `greasy lens flare`, `water spots`, `flash reflection obscuring face`, `wiped circle in steam` | Mirror selfies, bathroom, post-shower, gym |
| **C: Trashy Background** | Lived-in spaces, not studios | `cluttered bedroom`, `pile of clothes on chair`, `unmade bed`, `messy vanity`, `random cables`, `cardboard boxes`, `laundry drying`, `everyday objects` | Home settings, casual environments |
| **D: Motion & Focus Failures** | Phones don't focus perfectly | `motion blur`, `shutter drag`, `out of focus hand`, `blurry face`, `camera shake`, `low shutter speed`, `slight noise`, `grainy ISO` | Candid moments, action shots, low-light |
| **E: The Phone Prop** | Phone is part of the story | `mirror selfie`, `holding iPhone 15 Pro`, `phone case visible`, `fingers covering lens`, `flash flare masking phone` | All selfies and mirror shots |

**Example layer combination (Mirror Selfie):**
```
mirror selfie, holding iPhone, fingerprints on mirror (Layer B), harsh flash creating starburst (Layer A), unmade bed in background (Layer C), phone case visible (Layer E)
```

---

## 3. Casual Keyword Bank

### Lighting & Atmosphere

| Vibe | Keywords |
|------|----------|
| **Party / Night** | direct flash, hard shadow, dark vignette, grainy film, disposable camera aesthetic |
| **Morning / Raw** | overexposed window, hazy lens, low contrast, soft blur, morning breath vibe |
| **Sun / Street** | harsh sunlight, deep shadows, lens flare, washed out colors, overexposed highlights |

### Digital Artifacts (Use Sparingly)

- `JPEG artifacts` (subtle)
- `smartphone sensor noise`
- `digital zoom quality`
- `chromatic aberration` (subtle)
- `Instagram filter aesthetic`

---

## 4. Prompt Formula Example

### The "Fit Check" Mirror Selfie

**POV:** Selfie (mirror)
**Camera:** iPhone
**Scenario:** Bedroom, bathroom, gym changing room, store fitting room

**Structure:**
```
[Subject in Outfit] + [Mirror Type] + [The Dirt] + [The Flash] + [Messy Background]
```

**Example:**
```
A mirror selfie of a woman wearing a bikini. She is holding an iPhone in front of her face. The mirror is slightly dirty with fingerprints. A harsh starburst flash reflects off the glass, obscuring part of the phone. The background is a mundane hallway with a pile of laundry. The pose is casual, hip popped. Shot on iPhone, unedited.
```

**Key Elements:**
- iPhone visible in hand
- Dirty mirror with fingerprints
- Flash reflection obscuring details
- Messy, mundane background
- Casual pose (hip pop, relaxed stance)
- Specify "unedited" or "iPhone quality"

---

## 5. Directing Notes

### Stop Trying So Hard

Perfect smiles look staged. Use instead:
- `bored expression`
- `deadpan`
- `mouth slightly open`

### Kill the Bokeh

Phone cameras have deep depth of field:
- `flat focus`
- `everything in focus`
- `deep depth of field`

### Bad Framing is Good

Simulate amateur photographer:
- `awkward cropping`
- `head cut off`
- `too much headroom`
- `off-center composition`
- `Dutch angle` (slight tilt)

### 5.4 Anti-Patterns for Instagram Authenticity

#### Studio Lighting Indicators to Avoid

**What NOT to include for Instagram realism:**

| ❌ Studio Indicator | ✅ Instagram Alternative |
|-------------------|------------------------|
| `studio lighting setup` | `natural window light` OR `harsh overhead fluorescent` OR `phone flash` |
| `professional key light and fill light` | `single light source, natural or artificial` |
| `three-point lighting` | `ambient room lighting` OR `directional window light` |
| `softbox lighting` | `diffused window light` OR `overcast outdoor light` |
| `ring light setup` (unless beauty/makeup content) | `bathroom mirror light` OR `vanity lighting` OR `natural light` |
| `backdrop with seamless background` | `real bedroom, cafe, gym, outdoor location with context` |
| `professional reflectors` | `natural environmental bounce light` |
| `hair light separation` | `natural overhead or ambient light` |

**When studio elements ARE appropriate:**
- Beauty/makeup tutorial content
- Professional influencer shoot (hybrid approach with casual elements)
- Product review with intentional setup

#### Over-Polished Skin/Makeup Markers to Avoid

**Unnatural skin presentation:**

| ❌ Over-Polished | ✅ Instagram Authentic |
|-----------------|----------------------|
| `flawless skin, perfect complexion, airbrushed` | `natural skin texture, visible pores, realistic complexion` |
| `perfectly smooth skin, no texture` | `skin imperfections, natural texture, uneven tone` |
| `professional makeup application, editorial makeup` | `everyday makeup, natural makeup look, minimal makeup` OR `no makeup` |
| `perfectly styled hair, salon-quality styling` | `messy hair, casual hair, windswept, natural hair texture` |
| `beauty filter applied, smoothed features` | `unfiltered, authentic face, natural features` |

**Acceptable polished content on Instagram:**
- Influencer beauty tutorials (intentional pro makeup)
- Fashion/editorial hybrid posts (but still needs authentic elements)
- Professional headshots (but specify "Instagram post of professional photo")

#### Unrealistic Environmental Perfection to Avoid

**Fake environment indicators:**

| ❌ Unrealistic Setting | ✅ Instagram Authentic |
|-----------------------|----------------------|
| `pristine bedroom, perfectly clean, styled interior` | `unmade bed, pile of clothes on chair, everyday clutter, lived-in space` |
| `minimalist blank wall, no context` | `bedroom wall with posters/art, everyday background, personal items visible` |
| `perfectly organized vanity/bathroom` | `vanity with scattered makeup products, bathroom with personal items, realistic mess` |
| `spotless gym environment` | `gym with equipment visible, other people in background, lived-in gym space` |
| `sterile cafe with no customers` | `cafe with other patrons blurred in background, real cafe atmosphere, busy setting` |
| `perfectly curated bookshelf backdrop` | `natural home background with everyday items, authentic personal space` |

**Exceptions where minimal backgrounds work:**
- Intentional minimalist aesthetic (but still needs Instagram quality markers)
- Against plain wall but with Instagram camera/lighting authenticity
- Outdoor settings with naturally minimal backgrounds (sky, water)

#### Comparison Tables - Studio vs Instagram

**Portrait Comparison:**

| Element | ❌ Studio Professional | ✅ Instagram Authentic |
|---------|----------------------|----------------------|
| **Camera** | Canon EOS R5, 85mm f/1.4, professional DSLR | iPhone 15 Pro, front-facing or rear camera, smartphone |
| **Lighting** | Three-point lighting, softbox key light, fill light, hair light | Natural window light OR harsh phone flash OR overhead room light |
| **Background** | Seamless backdrop, neutral studio background | Bedroom with unmade bed OR cafe interior OR gym locker room |
| **Pose** | Professional pose direction, intentional positioning | Casual pose, hip-pop, natural stance, mirror check |
| **Expression** | Professional smile, editorial expression | Relaxed, deadpan, slight smile, natural casual expression |
| **Skin** | Retouched, smoothed, professional makeup | Natural skin texture, visible pores, everyday makeup or none |
| **Framing** | Perfect composition, rule of thirds, professional framing | Off-center, awkward crop, too much headroom, tilted angle |
| **Focus** | Perfectly sharp focus, intentional bokeh | Slight motion blur, phone autofocus, deep depth of field |

**Environmental Comparison:**

| Setting | ❌ Studio Setup | ✅ Instagram Authentic |
|---------|---------------|----------------------|
| **Bedroom** | Clean, styled, perfect bed, curated decor | Unmade bed, clothes pile, everyday mess, lived-in space |
| **Gym** | Empty gym, perfect lighting, styled environment | Busy gym, harsh fluorescent, locker room tiles, equipment visible |
| **Cafe** | Styled cafe corner, perfect table setting, no people | Real cafe with customers blurred in background, natural table mess |

---

## 6. Technical Specifications for Instagram Realism

### 6.1 Phone Camera Simulation - Detailed

**iPhone Models - Characteristics:**

| Model | Front Camera | Rear Camera | Key Traits |
|-------|-------------|-------------|------------|
| **iPhone 15 Pro Max** | 12MP f/1.9 (wider angle) | 48MP main f/1.78 | Excellent low-light, natural color science, minimal noise |
| **iPhone 14 Pro** | 12MP f/1.9 | 48MP main f/1.78 | Very similar to 15 Pro, strong HDR |
| **iPhone 13** | 12MP f/2.2 | 12MP main f/1.6 | Good quality, less advanced HDR |
| **iPhone 12** | 12MP f/2.2 | 12MP main f/1.6 | Slightly warmer colors, noticeable in low-light |

**Samsung Galaxy Models:**

| Model | Front Camera | Rear Camera | Key Traits |
|-------|-------------|-------------|------------|
| **S24 Ultra** | 12MP f/2.2 | 200MP main f/1.7 | Over-sharpened, saturated colors, aggressive processing |
| **S23** | 12MP f/2.2 | 50MP main f/1.8 | Very saturated, punchy colors, strong contrast |

**Prompt keywords for phone simulation:**
```
iPhone natural color science: "shot on iPhone 15 Pro, natural colors, minimal processing, authentic iPhone quality"

Samsung saturated look: "shot on Samsung S24, vibrant saturated colors, slightly over-sharpened, Samsung camera processing"

Front vs rear camera: "front-facing camera quality, wider angle lens distortion" OR "rear camera sharp quality, natural depth"
```

### 6.2 Metadata Markers - Front vs Rear Camera

**Front-facing camera indicators:**
- Wider field of view (28-30mm equivalent)
- Slight fisheye distortion at edges
- Arm visible in frame (if handheld)
- Mirror flip (if mirror selfie)
- Lower resolution than rear camera
- Slightly softer focus
- More noise in low light

**Rear camera indicators:**
- Narrower field of view (24-26mm wide, 50mm+ for telephoto)
- Sharper focus and detail
- Better low-light performance
- Third-person perspective required
- Professional-looking bokeh capability (portrait mode)

**Prompt differentiation:**
```
Front camera: "selfie, front-facing camera, slight wide-angle distortion, arm visible in frame, iPhone front camera quality, softer focus"

Rear camera: "shot by friend on iPhone rear camera, sharp detail, natural depth, better low-light quality, professional smartphone photography"
```

### 6.3 Compression Artifacts and Quality Indicators

**Instagram compression characteristics:**
- JPEG compression at 80-85% quality
- Resolution downscaling to max 1080x1080 (Feed) or 1080x1920 (Stories)
- Color banding in gradients (blue skies, smooth backgrounds)
- Slight softening of fine details
- Increased noise visibility in shadows

**Prompt keywords for authenticity:**
```
"Instagram quality, JPEG compression artifacts, smartphone photo, slight noise in shadows, authentic social media image quality, posted to Instagram, unedited phone quality"
```

**RAW vs Instagram processed:**
- ❌ "RAW photo quality, uncompressed" (too high-quality for Instagram)
- ✅ "Instagram photo quality, smartphone processed, authentic social media post"

### 6.4 Lighting Patterns by Time/Location

**Morning light (6am-9am):**
- Cool color temperature (5500-6500K)
- Soft directional light
- Long shadows
- Potential window overexposure
- Keywords: `morning window light, cool soft daylight, gentle shadows, overexposed window areas, early morning natural light`

**Midday harsh (11am-2pm):**
- Neutral color temperature (5500-6000K)
- Hard direct overhead light
- Short harsh shadows
- High contrast
- Keywords: `harsh midday sunlight, direct overhead light, strong shadows, high contrast outdoor lighting, bright daylight`

**Golden hour (1 hour before sunset):**
- Warm color temperature (3000-4000K)
- Soft directional glow
- Long flattering shadows
- Reduced contrast
- Keywords: `golden hour lighting, warm sunset glow, soft directional light, flattering shadows, late afternoon sunlight`

**Blue hour (twilight):**
- Cool blue tone (8000-12000K)
- Diffused ambient light
- Minimal shadows
- Low light challenges
- Keywords: `blue hour lighting, twilight ambient light, cool blue tones, diffused evening light, dusk atmosphere`

**Artificial indoor (fluorescent):**
- Cool-green color cast (4000-4500K)
- Flat overhead illumination
- Minimal shadows
- Harsh unflattering light
- Keywords: `fluorescent overhead lighting, flat harsh illumination, cool-green color cast, indoor artificial light, office/gym lighting`

**Artificial indoor (warm tungsten):**
- Warm orange tone (2700-3200K)
- Directional lamp light
- Warm ambient glow
- Cozy atmosphere
- Keywords: `warm tungsten lamp light, cozy orange glow, bedroom lamp lighting, warm indoor ambient light`

---

## 7. Model-Specific Adaptations

| Model | Prompt Length | Style | Example |
|-------|---------------|-------|---------|
| **Flux.2** | 30-100 words | Natural language, conversational | "A casual mirror selfie. Woman in a bikini holding her iPhone. The mirror has fingerprints and the flash creates a bright starburst. Her bedroom is messy with clothes on the floor. Very casual pose, not trying too hard. Looks like a real Instagram post." |
| **Nano Banana Pro** | Flexible | Natural or concise | "Mirror selfie, bikini, iPhone visible, dirty mirror, flash reflection, messy bedroom, casual pose, unedited." |
| **Higgsfield Soul ID** | 50-100 words | Focus on outfit/background | "grace_char mirror selfie wearing bikini, holding iPhone, fingerprints on mirror, harsh flash, cluttered bedroom background, casual hip-pop pose, authentic Instagram vibe" |
| **Qwen Image Edit 2509** | 50-200 characters | Expressive, state what varies | "grace_char taking mirror selfie in bikini, holding iPhone with flash creating starburst on dirty mirror, messy bedroom with clothes pile, casual relaxed pose, unedited phone quality" |

---

## 8. Scenario Templates

### 8.1 Quick Reference Matrix

**Structured scenario templates for rapid prompting:**

| Scenario | Base Keywords | POV | Lighting | Pose | Background | Expected Output |
|----------|--------------|-----|----------|------|------------|----------------|
| **Morning bed selfie** | `woman, bed, just woke up` | `holding phone above face, arm visible, selfie` | `natural morning window light, soft glow` | `lying in bed, messy bed hair, sleepy expression` | `rumpled white sheets, unmade bed` | Authentic morning-in-bed selfie |
| **Gym mirror check** | `woman, gym, athletic wear` | `gym mirror selfie, holding iPhone at chest height` | `harsh fluorescent overhead lighting` | `post-workout, slight sweat, flexing/hip-pop pose` | `tiled walls, gym equipment/lockers visible` | Authentic gym progress selfie |
| **Coffee shop friend photo** | `woman, cafe, coffee` | `shot by friend on iPhone, third-person` | `natural window light from side` | `sitting at table, holding mug, relaxed smile` | `wooden table, cafe interior, cozy setting` | Casual lifestyle cafe photo |
| **Bathroom mirror post-shower** | `woman, bathroom, towel` | `bathroom mirror selfie, phone held high` | `harsh overhead bathroom light + flash starburst` | `wrapped in towel, hair wet, fresh clean skin` | `steamy mirror, water droplets, bathroom tiles` | Authentic post-shower selfie |
| **Bedroom lingerie check** | `woman, lingerie, bedroom` | `bedroom mirror selfie, holding iPhone` | `flash reflection OR natural window light` | `casual hip-pop pose, confident expression` | `unmade bed, pile of clothes, messy bedroom` | Authentic intimate apparel check |
| **Outdoor street OOTD** | `woman, urban street, outfit` | `shot by friend OR tripod, third-person` | `natural afternoon daylight` | `standing/walking, confident or candid` | `city buildings, sidewalk, urban setting` | Street style OOTD photo |
| **Beach vacation** | `woman, beach, swimwear` | `selfie OR friend photo` | `harsh midday sunlight OR golden hour` | `standing/posing, relaxed vacation vibe` | `ocean, sand, blue sky, beach setting` | Vacation beach photo |
| **Getting ready - vanity** | `woman, vanity, makeup` | `mirror selfie OR front-facing selfie` | `vanity mirror lights OR window light` | `applying makeup, doing hair, getting ready` | `vanity with makeup products, bedroom mirror` | Getting-ready process selfie |
| **Home workout** | `woman, home, workout clothes` | `tripod/timer OR mirror selfie` | `natural indoor light OR harsh overhead` | `mid-workout pose, exercise position` | `living room/bedroom, yoga mat, home setting` | Home workout documentation |
| **Night out preparation** | `woman, dressed up, pre-going-out` | `bedroom mirror selfie, full-length` | `bedroom lighting, flash OR warm lamp` | `checking outfit, standing pose` | `bedroom, getting-ready chaos, clothes around` | Pre-night-out outfit check |

### 8.2 Extended Scenario Bank

**Additional scenario quick-reference patterns:**

**Fitting room try-on:**
```
Keywords: woman trying on clothes, store fitting room
POV: fitting room mirror selfie, phone held high
Lighting: harsh fluorescent fitting room lights
Pose: checking fit, turning to see back, trying-on pose
Background: small fitting room, clothing hooks, mirror
Output: Authentic shopping try-on selfie
```

**Car selfie:**
```
Keywords: woman in car, driver seat or passenger
POV: selfie, phone at arm's length or slightly lower
Lighting: natural daylight through windshield OR harsh car interior light
Pose: seated in car, casual expression, possible sunglasses
Background: car interior, steering wheel, windshield view
Output: Casual car selfie before/after drive
```

**Restaurant food + face:**
```
Keywords: woman at restaurant, food on table
POV: selfie with food visible OR friend photo across table
Lighting: warm restaurant ambient light OR natural window
Pose: leaning toward camera, food in foreground, smile
Background: restaurant interior, food plates, table setting
Output: Restaurant dining selfie with food
```

**Pool/poolside:**
```
Keywords: woman by pool, swimwear
POV: selfie OR friend taking photo
Lighting: bright sunny outdoor light, harsh midday OR golden hour
Pose: sitting by pool edge, standing, relaxed vacation pose
Background: pool water, pool deck, outdoor resort setting
Output: Poolside vacation photo
```

**Elevator mirror selfie:**
```
Keywords: woman in elevator, casual outfit
POV: elevator mirror selfie, phone at face/chest height
Lighting: harsh overhead elevator lighting, flat illumination
Pose: standing, casual pose, waiting for floor
Background: elevator mirror, elevator interior, floor buttons
Output: Casual elevator mirror check selfie
```

**Couch/home relaxing:**
```
Keywords: woman on couch, loungewear, relaxing at home
POV: selfie OR tripod/timer
Lighting: natural window light OR warm living room lamp
Pose: sitting/lying on couch, relaxed, cozy pose
Background: living room couch, pillows, home interior, casual setting
Output: Cozy at-home relaxation photo
```

**Concert/event:**
```
Keywords: woman at concert or event, crowd
POV: selfie in crowd OR friend photo
Lighting: stage lights, colorful lighting, dark venue with bright spots
Pose: excited expression, holding phone up, in crowd
Background: concert stage, crowd, event lighting, blurred motion
Output: Concert/event moment selfie
```

**Park/nature walk:**
```
Keywords: woman walking in park, outdoor nature
POV: friend taking photo while walking OR tripod in nature
Lighting: natural daylight, soft through trees OR bright open sun
Pose: walking, candid laugh, looking at camera/away
Background: trees, park path, natural greenery, outdoor setting
Output: Nature walk casual photo
```

**Desk/workspace:**
```
Keywords: woman at desk, working from home
POV: selfie at desk OR tripod setup
Lighting: desk lamp light OR natural window light from side
Pose: sitting at desk, with laptop/notebook, casual work pose
Background: home office desk, laptop, books, workspace items
Output: Work-from-home desk selfie
```

**Hotel room:**
```
Keywords: woman in hotel room, travel
POV: mirror selfie OR bed selfie
Lighting: hotel room lighting, window light OR bedside lamps
Pose: standing in hotel mirror, sitting on hotel bed, travel vibe
Background: hotel room interior, luggage, hotel bed, travel setting
Output: Travel hotel room check-in photo
```

---

### 8.3 Detailed Prompt Templates

### Morning in Bed (Waking Up)

**POV:** Selfie (holding phone) | **Camera:** iPhone front-facing

**Essential elements:** Messy hair, rumpled sheets, natural window light, no makeup, sleepy expression

**Prompt template:**
```
[character] taking selfie in bed, just woke up, messy bed hair, holding iPhone at arm's length above face, rumpled white sheets, natural morning window light from right creating soft glow, no makeup, sleepy peaceful expression, close-up shot, slight soft focus from morning grogginess, authentic iPhone front camera quality
```

**Imperfections:** Soft focus, natural skin texture, overexposed window, casual cropping

---

### Post-Shower Bathroom Mirror

**POV:** Mirror selfie (ALWAYS) | **Camera:** iPhone

**Essential elements:** Steamy mirror OR wiped circle, wrapped in towel, water droplets, harsh bathroom lighting

**Prompt template:**
```
[character] bathroom mirror selfie, post-shower, wrapped in white towel, hair in towel wrap, steamy mirror with wiped circle in center, water droplets on glass, harsh on-camera flash creating bright starburst, fresh clean skin with natural texture, no makeup, relaxed expression, authentic bathroom lighting, fingerprints visible on mirror
```

**Imperfections:** Steamy mirror blur, flash glare, harsh overhead light, water spots

---

### Bedroom Lingerie/Intimate Check

**POV:** Mirror selfie (NEVER third-person) | **Camera:** iPhone

**Essential elements:** Bedroom mirror, casual pose, messy bedroom background, soft lighting or window, flash reflection

**Prompt template:**
```
[character] bedroom mirror selfie wearing [lingerie/intimate apparel], holding iPhone, full-length mirror, fingerprints on mirror, harsh flash creating bright starburst obscuring phone, unmade bed in background with pile of clothes on chair, casual hip-pop pose, natural confident expression, messy bedroom setting with everyday clutter, authentic iPhone quality, unedited
```

**Imperfections:** Dirty mirror (fingerprints), flash starburst, messy bedroom background, casual framing

---

### Outdoor OOTD (Street/Park)

**POV:** Third-person (friend) OR Tripod | **Camera:** Friend's iPhone or stationary phone

**Essential elements:** Full-body shot, urban street or park background, natural daylight, confident pose or "staged candid"

**Prompt template (Third-person candid):**
```
[character] walking down urban street wearing [outfit], shot by friend on iPhone, looking away from camera while adjusting sunglasses, natural afternoon daylight, city buildings and storefronts in background, slight motion blur from walking, candid street style photography, authentic smartphone quality
```

**Prompt template (Tripod):**
```
[character] standing on sidewalk wearing [outfit], centered framing with stationary camera angle, eye-level positioning, self-timed shot with slight timing awkwardness, looking at camera, urban street background with parked cars, natural daylight, full-body shot, authentic iPhone quality
```

**Imperfections:** Slight motion blur (if candid), natural daylight (harsh or soft), busy background, awkward timing (if tripod)

---

### 8.4 Complete Prompt Series

**Full-day content series for storytelling:**

#### Morning Routine Series (5 Prompts)

**1. Waking up in bed:**
```
Young woman taking selfie in bed just after waking up, holding iPhone 14 Pro at arm's length above face, lying on back on rumpled white sheets, natural morning window light from right creating soft glow, messy bed hair, sleepy peaceful expression, no makeup showing natural skin texture with visible pores, close-up shot, authentic morning-in-bed selfie, shot on iPhone front camera, Instagram quality
```

**2. Bathroom mirror post-shower:**
```
Woman bathroom mirror selfie post-shower, wrapped in white towel, hair wrapped in towel turban, holding iPhone 15 creating harsh flash starburst on mirror, steamy bathroom mirror with wiped circle in center and water droplets, harsh overhead bathroom lighting, fresh clean skin with natural texture, no makeup, relaxed expression, fingerprints visible on mirror, authentic post-shower bathroom selfie, Instagram Story quality
```

**3. Getting ready at vanity:**
```
Woman taking selfie at bedroom vanity while applying makeup, holding iPhone with one hand, sitting at vanity mirror with ring of lights, wearing bathrobe, hair half-done, makeup products scattered on vanity surface, natural morning window light combined with vanity lights, mid-makeup-application with focused expression, getting-ready process selfie, shot on iPhone front camera, Instagram Story aesthetic
```

**4. Outfit check before leaving:**
```
Woman bedroom full-length mirror selfie checking outfit before leaving, wearing casual denim jacket and jeans, holding iPhone 15 high, natural window light, full-length mirror against bedroom wall, unmade bed with clothes scattered in background, checking outfit pose with slight turn to see angle, satisfied expression, getting-ready final check, authentic iPhone mirror selfie, Instagram Feed quality
```

**5. Car selfie ready to go:**
```
Woman taking selfie in car driver seat ready to leave, holding iPhone at face level, wearing outfit from previous photo, natural daylight through windshield, car interior visible with steering wheel, confident smile, hair and makeup done, quick car selfie before driving, shot on iPhone front camera, Instagram Story moment
```

#### Gym Day Series (4 Prompts)

**1. Pre-workout arrival:**
```
Athletic woman gym locker room mirror selfie just arriving, wearing black leggings and grey zip-up hoodie, holding iPhone 15 at chest height, harsh fluorescent overhead lighting, metal lockers and bench in background, fresh and ready expression, hair in neat ponytail, pre-workout gym check-in, authentic gym mirror selfie, Instagram Story quality
```

**2. Mid-workout floor mirror:**
```
Fit woman gym floor mirror selfie mid-workout, wearing sports bra and leggings with slight sweat visible, holding phone at face level, harsh gym fluorescent lighting, weight racks and gym equipment in background, flushed cheeks from workout, messy ponytail with flyaways, determined expression, mid-workout progress check, shot on iPhone, Instagram gym selfie aesthetic
```

**3. Post-workout exhausted:**
```
Woman gym locker room mirror selfie after intense workout, wearing damp athletic wear, holding iPhone low at chest height while sitting on locker room bench, fluorescent lighting, exhausted but accomplished expression, very messy hair falling out of ponytail, sweat sheen on face and arms, towel draped over shoulder, post-workout tired moment, authentic gym reality, Instagram Story quality
```

**4. Post-gym car selfie:**
```
Woman taking car selfie after gym, sitting in driver seat, wearing gym clothes, holding iPhone at face level, natural daylight through car windows, post-workout glow with messy hair, tired but happy smile, gym bag visible in passenger seat, leaving-the-gym moment, shot on iPhone front camera, Instagram Story post-workout
```

#### Night Out Preparation (3 Prompts)

**1. Starting makeup:**
```
Woman bedroom mirror selfie starting to get ready for night out, wearing oversized t-shirt and pajama shorts, holding iPhone, natural afternoon window light, vanity mirror with makeup products beginning to spread out, hair still natural and casual, bare face with skincare applied, excited expression, getting-ready beginning, authentic preparation moment, Instagram Story quality
```

**2. Hair and makeup done:**
```
Woman bathroom mirror selfie with hair and makeup complete, wearing bathrobe over outfit, holding iPhone 15 creating soft flash reflection, bathroom lighting, hair styled, makeup done, proud smile checking finished look, bathroom counter with styling tools visible, getting-ready progress, authentic preparation update, Instagram Story aesthetic
```

**3. Final outfit check:**
```
Woman bedroom full-length mirror selfie in complete night-out outfit, wearing black dress and heels, holding iPhone high, bedroom lamp lighting creating warm glow, full-length mirror, bedroom with getting-ready chaos in background (clothes on bed, makeup on vanity, open closet), confident pose checking final look before leaving, excited expression, final outfit check, authentic pre-going-out moment, Instagram Feed quality
```

---

## 9. Complete Example

### ❌ Professional AI Art Prompt:
```
Portrait of a woman in a bikini, professional studio lighting, soft bokeh background, perfectly focused, shot on Canon EOS R5 with 85mm f/1.4 lens, 8K resolution, flawless skin
```
**Result:** Obviously AI-generated, too perfect.

---

### ✅ Instagram-Authentic Prompt:
```
Mirror selfie of a woman in a bikini holding an iPhone 15 Pro. The mirror is slightly dirty with fingerprints and water spots. Harsh on-camera flash creates a bright starburst reflection obscuring part of her phone. The background is her messy bedroom with an unmade bed and clothes piled on a chair. She's standing with one hip popped, casual pose, looking at the camera through the phone. The image has slight motion blur from camera shake and grainy ISO noise. Shot on iPhone, unedited, authentic Instagram aesthetic.
```
**Result:** Looks like a real person's casual Instagram post.

---

## 10. Layer Application Checklist

When converting any prompt to "anti-aesthetic" style:

- [ ] **Layer A:** Add harsh flash (`direct flash`, `hard shadows`)
- [ ] **Layer B:** Add dirty optics (`fingerprints`, `smudged lens`)
- [ ] **Layer C:** Add messy background (`cluttered`, `unmade bed`, `pile of clothes`)
- [ ] **Layer D:** Add imperfect focus (`motion blur`, `camera shake`, `grainy`)
- [ ] **Layer E:** Add phone prop (`holding iPhone`, `phone case visible`)
- [ ] **Directing:** Use casual expressions, kill bokeh, embrace bad framing
- [ ] **Model:** Adapt length and style for target model (see Section 7)

---

## 11. Story vs Feed

### The Fundamental Difference

| Aspect | Feed Post | Story Post |
|--------|-----------|------------|
| **Lifespan** | Permanent (until deleted) | Ephemeral (24 hours) |
| **Purpose** | Curated, intentional content | Raw, spontaneous moments |
| **Style** | Polished BUT authentic | Fully embrace imperfections |
| **Composition** | Follows grid aesthetic | Casual, "in the moment" |
| **Quality expectation** | Higher, more intentional | Lower quality is MORE authentic |
| **Imperfections** | 2-3 selective | 4-7 layers freely |
| **Mood** | "I planned this casually" | "I grabbed my phone real quick" |
| **Prompt keyword** | `authentic Instagram aesthetic` | `Instagram Story style, raw` |

---

### How to Prompt for Each

#### **For Feed Posts:**

Use **selective imperfections** (2-3 elements maximum):

**Example:**
```
[character] mirror selfie wearing casual white t-shirt and jeans, bedroom setting, holding iPhone, flash creating soft starburst on mirror, unmade bed visible in background, natural relaxed hip-pop pose, authentic Instagram aesthetic, polished but casual
```

**What's included:**
- ✅ Flash starburst (Layer A)
- ✅ Unmade bed background (Layer C)
- ✅ Casual pose
- ❌ NOT: dirty mirror, motion blur, awkward crop, grain

**Result:** Looks authentic but intentional—suitable for permanent Feed content.

---

#### **For Story Posts:**

Use **ALL imperfections** freely (4-7 layers):

**Example:**
```
[character] quick bathroom mirror selfie, just woke up, messy bed hair sticking up, holding iPhone, harsh overhead bathroom light, steamy mirror with water spots, awkward close-up crop with head partially cut off, slight motion blur from shaky hand, no makeup, authentic Instagram Story style, raw and unfiltered, spontaneous moment
```

**What's included:**
- ✅ Harsh light (Layer A)
- ✅ Steamy mirror + water spots (Layer B)
- ✅ Motion blur (Layer D)
- ✅ Awkward crop (Directing Note)
- ✅ Multiple imperfections stacked

**Result:** Looks spontaneous, ephemeral—perfect for 24-hour Story content.

---

### Example Comparison: Same Scenario

**Scenario:** Morning coffee at home

**Feed Post Version:**
```
[character] sitting by window holding coffee mug with both hands, morning sunlight streaming through, cozy home setting wearing casual grey loungewear, peaceful relaxed expression, natural window light creating soft glow, lifestyle photography, authentic but polished Instagram aesthetic
```

**Story Post Version:**
```
[character] quick selfie holding coffee mug, messy morning hair, harsh kitchen overhead light, still in wrinkled pajamas, tired but smiling expression, awkward close-up angle with too much headroom, authentic Instagram Story, raw morning chaos, unfiltered
```

**The difference:**
- **Feed:** Curated "morning moment" (planned to look effortless)
- **Story:** Actual morning chaos captured in 2 seconds

---

## 12. When to Use This Guide

### Clear Decision Tree

| Your Goal | Which Guide | Key Approach |
|-----------|-------------|--------------|
| **Instagram Story (raw moment)** | **THIS guide (07)** | Use ALL imperfections, Story-level authenticity |
| **Instagram Feed (polished casual)** | **THIS guide (07)** | Use 2-3 imperfections, Feed-level authenticity |
| **Professional influencer shoot** | **Hybrid (01 + 07)** | Pro camera specs + selective imperfections |
| **Product photography** | **01 only** | Perfect lighting, studio quality |
| **Selfie (bedroom, bathroom, gym)** | **THIS guide (07)** | Follow POV framework, use imperfection layers |
| **Editorial fashion** | **01 only** | Professional setup, no imperfections |
| **Casual OOTD** | **THIS guide (07)** | Use POV framework, authentic smartphone look |

---

### Quick Decision Questions

**1. "Would this photo have a photographer present?"**
- **YES** → Consider using 01 (or hybrid)
- **NO** (selfie/mirror) → Use THIS guide (07)

**2. "What camera would be used?"**
- **iPhone/smartphone** → Use THIS guide (07)
- **Professional DSLR** → Use 01

**3. "How polished should it look?"**
- **Raw, casual, authentic** → Use THIS guide (07)
- **Studio-perfect, flawless** → Use 01
- **Polished but natural** → Use hybrid approach

---

**Use THIS guide (07) when you want:**

✅ Social media content (Instagram, TikTok, Facebook)
✅ Casual influencer posts (lifestyle, fashion, fitness, beauty)
✅ Selfies and mirror pics (bedroom, bathroom, gym)
✅ "Real person" vibe needed (authentic, relatable)
✅ iPhone/smartphone photography look
✅ Everyday moments (morning routines, coffee, OOTD)
✅ Stories and casual Feed posts

**Use 01_photorealistic_prompting_v03.md when you want:**

✅ Professional product photography
✅ Studio portraits (headshots, professional branding)
✅ Commercial/advertising content
✅ Editorial fashion shoots (magazine-quality)
✅ High-end DSLR/mirrorless camera look
✅ Perfect lighting and composition

---

**Version:** 3.0
**Last Updated:** 2025-11-28 (v0.3 Migration - Consolidated from 920 → 450 lines)
**Part of:** AI Image Generation Helper Agent System

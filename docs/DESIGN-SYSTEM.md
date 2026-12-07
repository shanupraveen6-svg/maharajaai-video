# TryFocus design system

Every surface (TryFocus admin, client workspace, Go Live player, TV, tablet, phone) follows these rules.
Shared components live in `src/components/ui.tsx`; colour and type tokens live in `src/app/globals.css`.

## Packages

TryFocus sells two packages, TV and Tablet (or both). Each includes the customer's phone:
- TV: Try-On, AI Video (the portrait on the TV, the video made on the customer's phone) and Live Try-On on the
  showroom TV, plus the Wall QR phone Try-On.
- Tablet (run by the store's team): Try-On only, at the counter, plus the Wall QR phone Try-On.
AI Video only starts on the TV, so a Tablet-only store does not have it; buying the TV is what adds it.
There is no Phone-only package and no November offer.

## Choice hierarchy (customer surfaces)

Choices are always asked in this order, and each level has its own control. A control type is never
reused for another level, so a shopper can always tell which choice matters more.

| Level | Question | Options | Control |
|---|---|---|---|
| 0 | Which experience? | TV: Try-On · AI Video · Live Try-On. Tablet: Catalogue Try-On · Own-outfit Try-On · Wall QR | Solid buttons in the header (`tv-mode-button`, `NavTabs`): the open one filled dark, the others white with a border |
| 1 | Who is it for? | Try-On and Live Try-On: Women · Men · Kids (Kids then Boys · Girls). AI Video: Women · Men · Boys · Girls | Try-On and Live Try-On: `WhoCards`, three cards stacked vertically (3 × 1) with an age line (Women and Men "13 and above", Kids "Up to 12"); Kids picks Boys or Girls with `KidsSwitch` before the photo (Try-On and AI Video: on the Who screen, under the cards; Live Try-On: above the camera). AI Video uses the same `WhoCards` (Women · Men · Kids, then Boys · Girls); the phone's AI Video keeps `AudienceCards`, four cards 2 × 2. Nothing pre-selected; the two-line `PhotoGuide` box under them. On the portrait TV the store's logo fills the bottom of this screen |
| 2 | What are you trying? | Store collection · My own outfit | Two large picture cards on the TV and the phone |
| 3 | Which category / what is it? | Sarees, Kurtis… or the own-outfit type | Solid category buttons, the selected one filled dark (side menu on TV and tablet, a row of buttons on Live Try-On, a list on phone). Never an underline. On Try-On, My own outfit is a highlighted card above the store's categories |
| 4 | Which piece? | Product cards | Image cards with a 1–3 badge, the only image tiles. Try-On and AI Video: a 3-column grid beside the category side menu, about 15 (3 × 5) on the first screen, scrolling for more (no pages), every photo of that audience preloaded once Who is known. Live Try-On: one row that scrolls sideways under the camera (`GarmentRail`) |

There is no step progress bar on any surface. Each screen has one title, one next action and a small Back to the step before it. Categories and outfit types are listed in the order South Indian shoppers wear them most (men and boys start with shirt and pant).

The tablet's own two Try-On tabs stand in for level 2 there: picking Catalogue Try-On or Own-outfit Try-On
already answers "what are you trying?", so that step never appears on the tablet; Who (level 1) still comes
first inside whichever tab is open.

TV, three tabs:
- Try-On: Women · Men · Kids (Kids: Boys | Girls under the cards) → the camera full screen (a child's photo
  is confirmed with Retake or "I'm the parent · Use photo") → the outfits: category side menu (My own outfit first on
  the TV, then Trending, New arrivals and the categories; a category shows how many of its outfits are picked)
  and the 3 × 5 grid; up to 3 picks, numbered 1–3, kept in the bottom bar beside Generate (tap one to remove it) →
  Your looks, full screen, one at a time with side arrows, the QR in the corner (tap to enlarge; Try again
  when it could not be made), then Try more outfits and End session under the look. Kids only see kids' garments. The picks can come from any category of the
  chosen Who; each is one garment and its own look, all made at the same time.
- AI Video (store collection only): (the last 4 digits of the bill on a large on-screen number pad, when the store
  set a minimum bill; 0 = a free gift) → Women · Men · Boys · Girls → the camera full screen → Pick a piece
  (side menu and the 3 × 5 grid, with its price) → Pick a scene (one of 3 for that audience) → Generate image →
  Your portrait, with the QR that makes the video on the phone, where the customer can also Go Live.
- Live Try-On: the store's own short list of western-cut garments (shirts, tops, gowns, trousers…) — the
  real-time engine (Decart Lucy 2.1 VTON on fal.ai, made for try-on; Lucy 2.5 as the automatic fallback) does not handle draped or ethnic wear well, so the store picks a few of its
  best western pieces for it. The store switches garments on per garment, or a whole category at once, in
  the Image Try-On table. Women · Men · Kids → the camera on the top 60% of the screen; under it Boys | Girls
  (Kids only), the category tabs (only those with a garment) and one row of garment cards that scrolls
  sideways → tap a garment to pick it (one) → Start Live Try-On appears in the centre of the camera → 6
  seconds to step back → 20 seconds live. In the first 15 seconds the category tabs and their garments sit
  over the live view ("Tap to change"): a new dress, or a bottom added, swaps on the same live connection and
  the clock keeps running (the swap's loading time counts in the 20). The last 5 seconds are the buffer that
  lets the last piece show ("Your last look"); no more changes then (Boys or Girls also tells Lucy it is a child) → the recording
  plays back with Replay and a large End session,
  and the next customer starts from the first screen. No QR and no download: the video exists only for this
  viewing.
- End session (TV): a large End session (white, red text) under every result (Try-On looks, AI Video's
  portrait, Live Try-On's playback; the header drops its own there). It always takes two taps: the first
  turns it red, "Tap again to end", for 4 seconds. The same tab starts again.
- Back (TV, tablet) is always one step and never clears the customer: outfits → retake photo (the picks
  stay) → Who. The full-screen camera has its own Back. Only End session clears. Only the AI Video portrait has a clock
  above it: 2 minutes to download or Go Live on the phone, the last minute in red, then the session ends on
  its own; Retry sits beside its End session.

Tablet, run by the store's team, three tabs: Catalogue Try-On, Own-outfit Try-On, Wall QR. Each Try-On tab
is its own source, decided by the tab, not by an in-flow "What would you like to try?" step — Who still
asks first. End session sits in the header on either Try-On tab (Wall QR has none); there is no AI Video
tab here, and no clock on the tablet:
- Catalogue Try-On: the TV's one-screen Try-On (Women · Men · Kids → camera → outfits under the photo → looks),
  without the My own outfit card.
- Own-outfit Try-On: the same screen: Women · Men · Kids → your photo → the outfit camera in the same box,
  the outfit types as tabs → look. The team takes
  the customer's photo either way and shows them the result.
- Wall QR: the store's permanent Try-On QR, shown large to scan at the counter, and a poster with the
  store's name to download, print and paste anywhere in the store.

AI Video only starts on the TV, never the tablet. On the TV: Who → Your photo → Pick a piece → Pick a
location → Your portrait → Generate video (this also approves the portrait) → the QR. Scanning the QR on
the phone starts the video immediately, with its own animated progress screen — no "Make my video" tap,
since the TV already approved it. If a video comes out wrong, the customer retries it privately on their
own phone, where no one else sees it (the portrait retry stays on the TV). Then Download or Go Live, which plays it on the store's Go Live player. Either asks once for
WhatsApp, name and city, then saves both the portrait and the video on the phone; Go Live also shows the
queue status. While the video is made (2–3 minutes) the phone shows the loading animation and "Keep this
page open; you can lock your phone. If it closes, scan the same QR again within 1 hour."

Phone: Try-On only, opened from the store's permanent Wall QR (downloaded from the workspace and pasted in
the store). (A photo of the bill, Camera or Upload, read on the server, when the store set a Try-On minimum)
→ Who (Women · Men · Kids, 3 × 1) → Your photo (Camera or Upload; Kids picks Boys | Girls under it) → Store collection or My own outfit → What type (the store's
categories; own outfit adds Other) → pick a piece, or Your outfit (Camera or Upload) → Your look. TV and
tablet never ask for a bill on Try-On. One free look per phone, counted from the phone's first scan, plus one retry asked
from Help. Nothing is stored; Download asks for WhatsApp, then offers Follow us on Instagram and Share on
WhatsApp (the same after downloading from the TV/tablet look QR).

Each workspace chooses the categories customers see, per audience (Catalogue → Categories customers see);
TV, tablet and phone all follow that list.

Prices: only AI Video shows a piece's price (to move the customer to buy it). Try-On and Live Try-On never
show prices.

The Catalogue tab (TryFocus admin and the store see the same one) has three sections: Image Try-On, Live
Try-On and AI Video. One Who (Women · Men · Boys · Girls) at the top of the section drives everything under it:
Categories, Upload garments and the table. Category tabs show only categories with garments, with the count,
e.g. Shirts (20).
- Image Try-On is the whole collection, with no prices. Categories: hide or show, add the store's own.
  Upload: pick a category, add photos, switch Who or category and add more, then Submit once. Table:
  photo · name · Live Try-On switch · ✕ (delete). Above the table, one switch puts every garment of that
  category on Live Try-On (or takes them off); new uploads into the category follow it. Any garment can be
  switched on by itself (a hoodie, a sweatshirt…).
- Live Try-On lists the garments switched on in Image Try-On; ✕ takes one off (it stays in Image Try-On).
  It has its own Upload garments, offering only non-ethnic categories (ethnic wear — sarees, kurtas,
  lehengas, veshti… — never goes on Live Try-On); what is uploaded there goes on Image Try-On and Live Try-On.
- AI Video is the short list of premium pieces, with its own category list and its own upload: pick a
  category, add photos, type a price on every row, Save (blocked until every row has one). Table: photo ·
  name · price · ✕ (takes the piece off AI Video). AI Video is its own catalogue: only pieces uploaded to AI
  Video are on it, and an Image Try-On garment is never moved onto AI Video (it takes its own photo).
Boys and Girls carry a small Kids mark (the customer's Kids card). A photo already in the catalogue for the
same audience is skipped on upload and named, so nothing is saved twice; a unisex kids' piece may be uploaded
once under Boys and once under Girls. Tick rows to
remove several at once. The workspace is used on a computer or tablet, so the table may scroll sideways.

The TV lists New arrival and Trending garments under New arrivals and Trending (Trending only when something is
tagged for that audience). Newest uploads come first.

**One garment per Try-On (TryFocus rule).** Every Try-On dresses the customer in exactly one garment, sent to
the engine as one piece: a shirt, a veshti, a saree, a kurti… never a shirt-and-veshti set in one photo. The
outfit step says so in a guide box ("One garment at a time, not a full set." / "Hold it up, lay it flat or hang
it, the whole piece in the frame, in good light."; a held garment is cut out of the photo before it is sent,
so no engine sees the person holding it), own-outfit types are single garments, and a customer photo that
shows more than one garment is refused before anything is made (no credit used). The outfit's type and title
follow what is actually in the photo, not only the category tapped.

On the TV and tablet, Try-On's camera opens inside the 60% box as soon as Who is picked; AI Video's photo and
the phone's camera open full screen. Either way the shutter is 112 px. The captured (or
phone-sent) photo is confirmed in that same full-screen view — Retry or Use this photo — never on a second
preview page; an adult goes straight on, a child's photo still waits on the guardian-consent tick. The
customer's photo has an upload QR beside the camera (send a photo from the phone), confirmed the same way;
the outfit photo is taken with the camera only, no QR and no file upload, since it is a store garment in hand.
The phone page that the upload QR opens offers two buttons, Camera and Gallery; Gallery asks for photo files in a
way that opens Android's full chooser (Gallery, Files) rather than the Google Photos-style picker.

Retry is never a button on the page, except Retry beside End session on the TV's AI Video portrait. The result's header has a Help button (`HelpRetry`, Try-On looks,
AI Video portrait and video). It asks "Do you need to retry this image?" (or portrait, look, video) with
Cancel and Yes, retry, one line on what the retry does (on Try-On looks: only the look on screen, once, with
the same photo; a look marked Not created has its own Try again), and three tips for a better photo (full-length, not a
selfie; good light, facing the camera; one garment at a time). With no retry left, or none on that screen
(the TV looks link on the phone), it shows the tips and who can help. There is no ⋯ menu anywhere.

Retention: everything generated with a QR (Try-On looks, AI Video portraits and videos) is kept for 1 hour, and
scanning the same QR again within that hour shows it (a phone's Wall QR look opens straight on the look). Live
Try-On's video is never uploaded or QR'd at all — they exist only in that session's camera view, gone the
moment End session is tapped. Only a video sent to Go Live is kept for 1 day, for the Go Live screen. Then
everything else is deleted. While TryFocus is testing with Maharaja (before the first client is onboarded),
Go Live videos are kept so the Go Live player and the TV's idle loop keep playing them
(`GO_LIVE_KEEP_WHILE_TESTING` in retention.ts; set it back to false at onboarding).
Who (Women, Men, Boys, Girls) starts with nothing selected on every surface.

Downloads start only after the customer's WhatsApp number (`useLeadGate`), with an optional, unticked "Send
me this store's offers" box. The TV looks QR asks for it as soon as it opens, then saves all the looks: through
the phone's share sheet in one go where it can take files, otherwise one download after another.

## TryFocus admin and the store workspace

TryFocus admin sets up a store's plan; the store's workspace only shows it. A store never edits its plan.

Picking a client in TryFocus admin opens that client's own workspace, with one extra tab, Plan — the same
screen, same data, as the store sees when it logs in. There is no separate admin-only catalogue or settings
tool: what TryFocus staff sets up during delivery (catalogue, logo, Instagram, promo videos) is exactly what
the store opens later. Only the Plan tab (platform, credits, store login, delivery, catalogue setup, delete
workspace) is admin-only and never shown to the store.

A new client is set up on its own page (New client, from the admin header): store name, branch, platform
and a starting credit package, in that order. Create workspace saves it and returns to admin with that
store already picked, so it is live in the store dropdown at once.

TryFocus admin, one client: one header (name, Live / Paused, client picker) and the store's own tab bar plus
one TryFocus-only tab, Plan, which holds the setup in order (numbered headings, one section each). Admin shows
credits only — used, limit, left, and top-ups as unit packages — never a rupee price, GST or AI cost:
1. Platform: tick boxes TV · Tablet · Phone. TV, Tablet or both; at least one stays ticked. Phone is always
   ticked and locked: the customer's phone (Wall QR Try-On, and finishing an AI Video the TV started) comes
   with both. Phone on its own is no longer sold. The modules switch with the platforms: AI Video needs the
   TV, so a Tablet-only client has no AI Video credits to set.
2. Credits: set a package, top up, or type a limit. Each card shows what is left and a status word.
3. Store login: one username and password for the TV, tablet, Go Live player and workspace.
4. Delivery: WhatsApp link and the Go Live player, each an On / Off switch.
Every change on the Plan tab saves on its own (a Saving… / Saved note at the top); a top-up, a package
or a platform being switched off asks first, showing before → after. Pausing a store asks first too. After the four steps: Catalogue setup (Preview, then Apply:
garments in the right categories, Live Try-On on every non-ethnic category, priced AI Video pieces for all
four audiences; for Maharaja it also adds the garments its catalogue was missing) and, last, Delete
workspace. Beside the store's name in the header (store workspace and TryFocus admin alike): the status (Live for
customers · Paused · promo player on TV) and the Customer screens on / off switch. Turning it off asks first. While
it is off, the TV becomes a full-screen promotion player: the store's promotion videos between its customers' Go
Live AI Videos (the posters, or the store's name, when there are none), with no tabs and nothing to tap; Try-On,
AI Video, Live Try-On and the Wall QR are stopped. The TV checks every minute, so the change shows within a minute. Without a client picked, admin is a status board: four totals, Needs action, and
one card per client.

Store workspace, Overview in this order, compact, showing only this store's own things:
0. A warning strip only when credits are low or finished, or the store is paused.
1. Your plan (read only): one row per feature the store has (Try-On, AI Video, Live Try-On, Go Live player)
   with its status word (Working · Working, credits low · Credits finished · Switch on garments · Paused ·
   Off), credits left and the credit status; the booked platforms beside the heading.
2. Open your screens: one row of buttons (TV, tablet, Go Live player) and the Wall QR download.
3. Festival theme (stores with AI Video): Diwali · Christmas · New Year · Pongal as four solid buttons, one
   selected (filled dark with a tick) the moment it is tapped, then "… is set · on the TV within 2 minutes".
   The store chooses it; TryFocus can set it from the same Overview in admin.
4. This month: counts only, no money figures — Image Try-On and Wall QR scans (every store); AI Video,
   Go Live and Live Try-On only for a store with the TV, so a Tablet-only store sees just
   Image Try-On and Wall QR scans — with last month in brackets. There is no To do list.
Settings: store logo (PNG, JPG or WebP, up to 3 MB, at least 400 × 100 px, best 1200 × 400 with a
transparent background), posters for the TV's empty space (JPG, PNG or WebP, up to 5 MB, at least 720 × 720 px,
best portrait 1080 × 1920, up to 8), promotion videos for the Go Live player (MP4, WebM or MOV, portrait 9:16, best
1080 × 1920, 5–60 seconds, up to 50 MB, at most 3), Instagram, the minimum bill for Wall QR Try-On and for
AI Video. (The festival theme lives on Overview: the TV follows it within 2 minutes, and the portrait, the QR
pass, the phone's video, the location cards and the Go Live heading all use it. Each festival has its own scene
per location, dressed the way it is celebrated in Tamil Nadu and Kerala, with nothing in the customer's hands and
no open flame near a child.) Each upload is checked before it is sent and refused with the reason.
Customers is its own tab with two lists and a CSV download: Image Try-On (WhatsApp number, offers yes / no)
and AI Video (WhatsApp number, name, city — the AI Video download asks for all three). Live Try-On has no
download, so no list. Workspace tabs wrap on a phone.
The Wall QR poster carries the store's own name.

Status is words, never a bar: Good · Half used (50%) · Running low (70%) · Almost finished (90%) ·
Last 5% left (95%) · Finished (credits), Live for customers · Paused (store). Stores have no daily cap
(they bought a package); at each of those steps a line goes to the store's activity, the workspace strip
and admin's Needs action. No sliders or carousels on admin or workspace screens, and lists wrap; the one
exception is the catalogue's garment table, which may scroll sideways (the workspace is for a computer or tablet).

The Go Live player asks for the store login once, then keeps the screen signed in. It is laid out for
landscape LED walls and wall-mount TVs (store name, the portrait video in the middle, the greeting).

## Screen skeleton

1. Header: store name (logo or initial mark) + one global action (TV: Start over; tablet Try-On: End session).
2. Navigation: level 0 `NavTabs` on customer screens, section `NavTabs` on admin screens.
3. One title (`PageTitle`) with one short subtitle. No small label above a heading.
4. Content, using the level controls above in order.
5. One primary action. Sticky `ActionBar` on phone/tablet, floating bar on TV, top-right on admin.

## Buttons and selections

- No transparent buttons or selections anywhere: every button and every selected state has a solid background.
  Selected = filled ink with white text; not selected = white (or canvas) with a visible border.
- No checkboxes on customer screens: a yes / agree choice is one large `AgreeButton` (guardian consent,
  showroom-screen consent, "Send me this store's offers"). Admin tables may keep row tick boxes.
- Boys | Girls (`KidsSwitch`) sits on a solid white panel with a dark offset edge, so it stands out over the
  camera.
- TV touch targets are at least 72 px, titles 44 px, text sized for customers aged 30–50 reading from a metre away.
  Main TV actions (Back, End session, Generate, Pick a location, Retake / Use this photo, Store collection | My own
  outfit) are 96 px tall with 22–26 px text; the camera shutter is 140 px.
- TV actions live at the bottom, in reach on the portrait TV. Once a customer is past Who, a bottom session bar holds
  Back (left), Store collection | My own outfit (middle, Try-On after the photo) and End session (right); the top
  shows only the store's logo and name. Bottom bars of a screen (the picks bar, Pick a location) sit just above it.
  The full-screen camera keeps the store's name and the step at the top; the upload QR ("Send a photo from your
  phone") sits bottom-left, and one row holds Back · shutter · End session. Result screens keep their own large End
  session footer instead of the bar.
- Posters (Settings → Posters, the store's own artwork, portrait 1080 × 1920 best, up to 8) fill the space a
  TV screen's content leaves empty, one at a time, changing every 7 seconds (`PosterFill`); with none, the
  store's logo and line.

## Colour and type

- Maroon (`brand`) means "go forward": the primary button only.
- Selected things use ink (`ink`); everything else is neutral (`line`, `muted`, `canvas`).
- One typeface (Plus Jakarta Sans), sentence case, no monospace or letter-spaced capitals.
- Surfaces differ in scale only: TV 64 px touch targets and large type, tablet 48 px, phone 44 px,
  admin denser cards and tables.
- Exception: the Go Live player keeps its festive maroon and gold theme (showroom signage), but uses
  the same words and button shapes.

## Words

Use these names everywhere, never a variant:
Try-On · Image Try-On (in the workspace) · Live Try-On · AI Video · Go Live · Go Live player · Store collection · My own outfit ·
Start over · New customer · Credits.

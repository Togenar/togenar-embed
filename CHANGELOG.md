# Changelog

Every release of `@togenar/embed`. The release workflow reads the section for the version being
published and refuses to tag without one, so a version that is not described here cannot ship.

## 1.16.0

- **`ga4`: what shoppers do in 3D, in your Google Analytics.** With the `ga4` attribute the embed
  reports views, option changes, AR launches, enquiries and cart adds to the Google tag already on
  your page: `gtag()` when it is there, otherwise the Tag Manager `dataLayer`. Google Analytics knows
  which campaign brought the visitor, so 3D use lands next to it. The events are named `togenar_*`
  and never repeat the `add_to_cart` or `purchase` your store sends. Off by default.
- **Ad clicks without UTM tags are recognised.** A visit that carries only an ad platform's own click
  identifier (`gclid`, `gbraid`, `wbraid`, `msclkid`, `ttclid`, `yclid`, `fbclid`) used to have no
  campaign source. The platform's name is now reported as the source. The identifier itself is not
  recorded, and a `utm_source` on the link always wins.

## 1.15.0

- **The AR button appears with the other controls.** It used to appear while the product was still
  loading, and a tap that early could open a single part of a product made of several. It is now
  offered once the viewer has finished opening, the same moment as the photo and measurement buttons.
- **AR is ready sooner on a slow connection.** The AR file is asked for as soon as the selection is
  known instead of after its 3D models have been downloaded, and the configuration a shopper taps
  goes ahead of the ones they only browsed.
- **The launcher's messages reach every AR button.** "Slow connection", "still being prepared",
  "AR ready" and "could not be prepared" were shown on the launcher page only. The viewer now shows
  them for the built-in button and for your own, in its own language, and `togenar:ar-notice`
  carries the same `{ kind, text }` to your page.
- The built-in button fills up while the AR file is being prepared.

## 1.14.0

- **The AR button says what it is doing.** While the AR file was being prepared or downloaded the
  built-in button only span. It now reads "Preparing AR", "Opening AR" and, on Safari, "AR is
  ready, tap to open", in English, Turkish or Russian by the `lang` attribute.
- **The AR button no longer locks after AR closes.** iOS can show Quick Look without hiding the
  page, and the button then stayed disabled for 45 seconds, so opening the same product again had
  to wait. It takes a tap again 5 seconds after a launch, and touching the page ends the wait.
- **Safari opens a freshly prepared file from a tap.** When a configuration's file was not ready at
  the tap, the page itself was sent to the file once it was. The button now waits, says the file is
  ready, and the next tap opens Quick Look the same way as for a file that was ready all along.
  Android and other iOS browsers still open AR by themselves.
- **`togenar:ar-busy` carries `phase`:** `preparing`, `opening`, `ready` or `idle`. `busy` is
  `true` in the first two. If you draw your own AR button, show `ready` as "tap to open".

## 1.13.0

- **Shopify: the theme's cart icon and drawer follow the connector's add.** Horizon and the
  themes built from it redraw the cart from Shopify's standard storefront events, which only the
  theme's own Add to cart button sent, so after the connector's add the cart icon kept the old
  count until the page was reloaded. The connector now sends `shopify:cart:lines-update` around
  every add, settled with the cart once Shopify has it, and `shopify:cart:error` when the add
  fails. The theme updates its icon and drawer as it does for its own button, and opens the
  drawer when it is set to. The new `standardEvents` option takes the events module (`null`
  sends neither event); by default it is imported from Shopify's CDN.

## 1.12.0

- **`selection`: open on the variant the page is about.** A page that opened the embed and then
  called `select()` after `togenar:ready` made every visitor download the default model and then
  a second one, and on a slow line showed the default, markers and all, until the second arrived.
  `selection` carries the opening configuration in the share link's parameters
  (`selection="fabric=green"`), so the viewer's first and only model is that variant. It is read
  when the frame loads. Parameters other attributes set keep their attribute's value, and a draft
  token still travels only in `preview`.
- **Open by SKU.** `selection="sku=OSLO-BODY-WALNUT"` opens the option carrying that SKU without
  knowing the part key, and on a configurator with several products, the product that carries it.
  The same `?sku=` works on share links. A part named "SKU" now takes the key `opt-sku`, as parts
  named after other link parameters already did.
- **An AR add-to-cart return adds what the shopper saw in AR.** A desktop shopper who scanned the
  QR code returns to the product page with the configuration in its address and
  `togenar_ar_cart=1`. The embed now opens on that configuration, ahead of `selection`, so the
  Shopify connector adds it instead of the default. A configuration the page address already
  carried no longer overrides the one from AR. The add-to-cart example for other stores waits for
  the first `selection_change`, whose SKUs it adds.
- **Shopify: a `?variant=` link opens on that variant.** The connector snippet passes the selected
  variant's SKU, so a collection card or a shopping ad that links one variant opens on it instead
  of the default. Paste the snippet again from the **Embed code** dialog to get it.

## 1.11.1

- **A host that rewrites its own address no longer reloads the viewer.** The frame address
  carries the embedding page's address for the AR hand-off, so the first attribute change after a
  `history.replaceState` reloaded the running viewer. For a host that renews `preview` in place,
  as the Togenar panel does every four minutes, that was every renewal. The page address is still
  read when the frame loads, and an explicit `page-url` change still reloads it.
- **A reload opens with the current `preview` token.** A frame whose token had been renewed in
  place reloaded (after a `lang`, `scene-id` or other change) with the token it was first opened
  with. That token could have expired by then, and an expired token is served the published
  version instead of the draft.

## 1.11.0

- **Blocked options say how the published panel shows them.** `getOptions()` variants and
  `getGroups()` members carry `blockedMode` while `available` is `false`: `'hide'` when the rule
  leaves the option out of the panel, `'disable'` when it shows it greyed out, as set per rule in
  the editor. A custom panel that hid every blocked option, or greyed out every one, differed from
  the published panel. `null` while the option can be picked.
- **`getSpecSheet(format)`.** The summary's PDF and CSV as a file (`Blob`) for a custom panel's
  own download buttons, with the same rows and SKUs, counted as the same `export_pdf` /
  `export_csv` in analytics. A panel drawn with `picker="off"` had no way to offer either.
- **`enquire()`.** The summary's enquire button for a custom panel's own button: counted as the
  same `enquire` in analytics and reported as `togenar:configurator:enquire` with the same detail.
  With the project's quote form on, the viewer opens that form over the 3D view, also with
  `picker="off"`, where the form could not open before. Without the form only the event is sent,
  for your own form. `{ ok: false, error: 'enquiry not enabled' }` when neither the quote form
  nor the `enquire` attribute is on.
- **`getTheme()`.** Returns the picker mode set in the editor and the palette and logo the
  published panel takes from the workspace branding, so a custom panel can match its layout and
  colours instead of guessing them.
- **Axis switches are described.** Groups that share an axis switch together and the
  published panel draws one switch for them. `getGroups()` now gives such groups `axis`: the
  first group carries the switch's `values` with `showPart()` handles, the others are marked as
  following it. A custom panel used to draw a separate switch per group.
- **Two panel fixes on axes.** An axis whose first group has fewer than two distinct values
  removed its groups' switches from the panel, so the visitor could not change those modules;
  those groups now keep their own switch. A value only a later group carried was offered as an
  option that did nothing when clicked; the switch now offers only values its first group can
  take.
- **The "None" option is marked.** A variant that removes the part carries `empty: true` in
  `getOptions()`. The published panel draws it as an empty dashed swatch, not as its stored
  colour; a custom panel could not tell it apart from a dark colour swatch.
- **Open/close progress reaches the host.** The new `togenar:configurator:animation_change`
  event fires when an option's clip starts and when it settles, with `open` and `moving`, at the
  moments the published panel's switch reads *Opening…*, *Open*, *Closing…* and *Closed*.
  `getOptions()` reports `animationState: { open, moving }`. Before, a custom panel could only
  read `open` and had to guess when the clip ended.
- **`setAnimationState()` documentation corrected.** It said an unknown handle rejects; it
  resolves `{ ok: false, error: 'unknown part handle' }`. The custom UI guide said the same of
  `select()`, which was corrected elsewhere in 1.10.2.
- **`reset()` and the panel's Start over bring back the published modules.** Both reset the
  options of the open product but left a module slot on the module the visitor had switched to,
  so a product reset after picking another module did not reopen as published. The default module
  of every slot now comes back as well, and so does the colour of a module that is no longer on
  show: one recoloured and then swapped out used to reappear in its changed colour. The other
  products in a multi-product scene are left as they are.
- Served by the viewer, so it reaches every embed as soon as it loads the current viewer; this
  release adds the fields and the event to the types and the documentation.

## 1.10.2

- **`select()` no longer reports success for a part the panel does not offer.** A part a link
  group drives and the panel hides (`getOptions()` reports it with `inPicker: false`) resolved
  `{ ok: true }` with the selection unchanged. It now resolves
  `{ ok: false, error: 'not in picker', selection }`. Pick the driving part, or turn on
  "Show in picker" for the driven part in the editor.
- **An unknown handle resolves, it does not reject.** The documentation said `select()` rejects on
  an unknown handle; it resolves `{ ok: false, error: 'unknown part/variant handle' }`. The promise
  rejects only on timeout or when the embed disconnects.
- Served by the viewer, so it reaches every embed as soon as it loads the current viewer; this
  release corrects the types and the documentation.

## 1.10.1

Documentation and type comments only. The JavaScript is the same as in 1.10.0.

- **Shopify snippet for one product template.** The Custom Liquid example reads the project from the
  `togenar.project` product metafield and renders nothing on a product that has none, so one
  template covers every configurable product.
- **`addedToCart(detail?)` is spelled out.** Every call counts as a cart add, with or without
  `detail`. `value` and `currency` travel as a pair: send both or neither. `quantity` and `sku` are
  optional.

## 1.10.0

- **Your own annotations button.** `setAnnotations(on?)` / `toggleAnnotations()` show or hide the
  product's annotation markers, and `getControls()` / `togenar:controls` carry
  `annotations: { enabled, on }` so the button knows when to appear and whether it is pressed.
  `enabled` needs the project's annotations switch on and at least one annotation on the current
  configuration. The switch stays the starting state.

- **`getSnapshot({ framing: 'view' })` is the photo your shopper sees.** The current camera, at the
  canvas size or the `width` / `height` you pass (long side up to 2048). Use it behind your own photo
  button with `controls="off"`: it is the same image the viewer's built-in button saves.
- **Snapshots carry the canvas's colour and antialiasing.** The default hero (`framing: 'product'`,
  768 × 768, now also sizeable) was rendered off-screen without tone mapping, sRGB output or
  antialiasing, so it came out darker and jagged. It now renders through the canvas like the
  viewer's frame. Served by the viewer, so it reaches every embed on its next load.

## 1.9.0

- **Your own AR button can show the launch is under way.** `togenar:ar-busy` fires with
  `{ busy: true }` on an `enterAR()` tap and `{ busy: false }` once the shopper is back from AR or
  the launch ended without opening it; `isArBusy()` answers the same synchronously. On a slow
  connection the AR file takes a while to arrive, and a page that turns the embed's button off
  (`ar-button="off"`, `controls="off"`) had no way to tell the shopper the tap was taken.

## 1.8.0

- **Configurator analytics are on for every embed.** Option picks and enquiries are counted the way
  views and AR launches always were; the dashboard's configurator funnel and most-picked options no
  longer wait for a `consent` attribute. `consent` is removed and ignored where it is still written.
  `na` remains the switch that turns every analytics event off for an embed.
- **Picks made through `select()` count.** A pick your own panel applies through the SDK is reported
  as an option pick exactly like a tap in the built-in panel. Programmatic restores at load
  (`init`, product switches) are not picks and stay out of the numbers.
- Both changes are served by the viewer and the API, so they reach every embed as soon as it loads
  the current viewer; this release removes the attribute from the types and the documentation.

## 1.7.0

- **Why an option is blocked.** `getOptions()` variants and `getGroups()` members now carry
  `disabledReason` (`'rule'` | `'stock'`, `null` while pickable) and `blockedBy` — the selections
  a rule blocks them on, as `[{ partId, partKey, variantId, handle }]` — next to the existing
  `available`. A store panel can say *"not available with Body: Oak"* instead of only greying a
  swatch. A rule outranks stock when both apply; `blockedBy` is empty for stock and for an option
  that is ruled out only because picking it would leave no valid configuration.
- **`select()` no longer reports success for a pick it did not make.** An option a rule or your
  stock blocks used to resolve `{ ok: true }` with the selection unchanged. It now resolves
  `{ ok: false, error: 'blocked', reason, blockedBy, selection }`. `showPart()` on a blocked
  module answers the same way (`reason: 'rule'`) instead of a bare `activation refused`. Code that
  branches on `ok` now sees the refusal; code that ignored it behaves as before.
- Both changes are served by the viewer, so they reach every embed as soon as it loads the
  current viewer; this release adds the types and the documentation.

## 1.6.0

- **`getProducts()` / `selectProduct(productKey)`** — a configurator with more than one product
  (a two-seater and a one-seater of the same sofa) can now be switched from your own panel.
  `getProducts()` resolves `[{ productId, key, label, active }]`; `selectProduct('one-seater')`
  takes the same key `?product=` carries, runs the same switch as the built-in panel's product
  header and resolves `{ ok, product, selection }` once the new product has loaded. An unknown key
  resolves `{ ok: false }` and changes nothing. Until now a host panel (`picker="off"`) could only
  ever show the first product.
- **`togenar:configurator:product_change`** — fires on every product change, from the built-in
  panel or `selectProduct()`, with `{ product, productId, label }`. A `selection_change` now
  follows it, so `getSelection()`, `getSkus()` and `getShareUrl()` stop describing the previous
  product.

Needs a viewer that routes `getProducts` / `selectProduct` — deployed to `model.togenar.com`
before this release.

## 1.5.0

- **`controls="off"`** — one switch that takes down the viewer's entire built-in control surface:
  AR button, snapshot button, ruler icon, reset-view button, and the embed's own AR button with
  them. Named after `<video controls>`. A page that styles its own controls no longer needs a
  separate attribute per button, and a control added to the viewer later is covered automatically.
  `ar-button="off"` still hides just that one button.
- **`setDimensions(on?)` / `toggleDimensions()`** — show or hide the product's measurement overlay;
  omit the argument to flip it. Resolves with `{ ok, on }`. Measurements have to be enabled for the
  project (**WebAR settings → Dimensions**), otherwise it resolves `{ ok: false }` and changes
  nothing; inside an AR session it declines the same way.
- **`getControls()` and the `togenar:controls` event** — what the viewer's own controls would be
  offering right now: `{ ar, photo, dimensions: { enabled, on }, resetView }`. Bind your buttons to
  it so they appear exactly when the built-in ones would have. `isDimensionsAvailable()` is the
  shorthand for the measurement flag.

Needs a viewer that speaks `controls=off` — deployed to `model.togenar.com` before this release.

## 1.4.1

- **Types:** `TogenarSelection.activeMembers` — which part is shown in each module slot, keyed by
  group id. The event has carried it since 1.4.0 on products that have visibility groups; only the
  type declaration was missing, so TypeScript hosts had to cast to read it.
- **Docs:** `setAnimationState()` is now in the README method table.

No runtime change: `togenar-embed.js` is byte-identical to 1.4.0.

## 1.4.0

- **`focusPart(partKey)`** — apply the camera angle recorded for a part, for hosts that render their
  own option panel and want the camera to follow their section changes. `null` returns to the
  opening framing.
- **`setAnimationState(partKey, open)`** — open or close an option that moves (an oven door, a
  drawer), separately from `select()`. Idempotent, and `getOptions()` reports which variants carry
  an open/close animation (`variants[].animation`) and where the selected one stands
  (`animationState.open`).
- `togenar:configurator:selection_change` also fires when a module slot changes — from the built-in
  picker or from your own `showPart()` call.

## Earlier releases

1.3.0 and older predate this file; see the tags on
[github.com/Togenar/togenar-embed](https://github.com/Togenar/togenar-embed/tags).

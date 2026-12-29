/**
 * Type definitions for <togenar-embed>.
 *
 * Derived from the element's real API surface in togenar-embed.js — keep the two in
 * step. Every method here has a counterpart there; if you add a method, add it here.
 */

/** One configurable part of the current configuration. */
export interface TogenarPart {
  partId: string;
  partLabel: string;
  variantId: string;
  label: string;
  /** The store's own identifier for this variant, when the project defines one. */
  sku: string | null;
  modelName: string;
}

/** The current configuration, as cached from the viewer's `selection_change` stream. */
export interface TogenarSelection {
  parts: TogenarPart[];
  /** Deep link that reproduces this exact configuration. */
  shareUrl: string | null;

  /**
   * Which part is shown in each module slot, keyed by group id. Present only on products that
   * have visibility groups; a slot change fires `selection_change` like any other option change.
   */
  activeMembers?: Record<string, string>;
}

/** A selection that currently blocks an option: the part and the variant it sits on. */
export interface TogenarBlockingChoice {
  partId: string;
  /** The part's `select()` handle. `null` when the part has no stable handle. */
  partKey: string | null;
  variantId: string;
  /** The variant's `select()` handle. */
  handle: string | null;
}

/**
 * Why an option cannot be picked right now. `'rule'` — the current configuration rules it out;
 * `'stock'` — the store reported it out of stock through `setAvailability()`. A rule outranks
 * stock when both apply.
 */
export type TogenarDisabledReason = 'rule' | 'stock';

/**
 * How the viewer's own panel shows an option while it cannot be picked, as the rule was set in the
 * editor: `'hide'` leaves it out, `'disable'` shows it dimmed. Render yours the same way so both
 * panels offer the same choices.
 */
export type TogenarBlockedMode = 'hide' | 'disable';

export interface TogenarVariant {
  variantId: string;
  /** The value to pass to `select()` — the same handle that appears in `?part=…`. */
  handle: string;

  /**
   * Present when picking this variant makes the model open or close. `clipName` is the authored
   * clip; drive it with `setAnimationState()`. `null` on a variant that does not move.
   */
  animation?: { clipName: string; mode: 'toggle' } | null;
  label: string;
  sku: string | null;
  swatch?: string | null;
  swatchImage?: string | null;
  modelName?: string;
  isDefault: boolean;
  /** `true` on the "None" variant that removes the part; its `swatch` is not a colour to show. */
  empty?: boolean;
  /** `false` while a rule or the store's stock blocks this variant. */
  available?: boolean;
  /** Why `available` is `false`; `null` while the variant can be picked. */
  disabledReason?: TogenarDisabledReason | null;
  /** How the viewer's own panel shows this variant while `available` is `false`; `null` while it can be picked. */
  blockedMode?: TogenarBlockedMode | null;
  /**
   * The selections a rule blocks this variant on, e.g. *Body: Oak* — enough to tell the shopper
   * what to change. Empty for stock, and for a variant that is ruled out only because picking it
   * would leave no valid configuration.
   */
  blockedBy?: TogenarBlockingChoice[];
}

/** How a part relates to a link group, when it belongs to one. */
export interface TogenarOptionLink {
  role: 'driver' | 'driven';
  groupId: string;
  /** Present on the driver: the parts it sets. */
  drivenPartIds?: string[];
  /** Present on a driven part: the part that sets it. */
  driverPartId?: string;
}

/** Membership of a visibility group — one member is shown at a time. */
export interface TogenarOptionVisibility {
  groupId: string;
  memberPartIds: string[];
  active: boolean;
}

/** One member of a visibility group — an alternative module for the same slot. */
export interface TogenarGroupMember {
  partId: string;
  /** The value to pass to `showPart()`. `null` when the part has no stable handle. */
  partKey: string | null;
  label: string;
  /**
   * Product shot of this module, generated in the panel from the part's own model and served
   * from the CDN. `null` when the panel has not generated one — render the label instead.
   */
  thumb: string | null;
  isActive: boolean;
  /** `false` while a rule blocks this module. */
  available?: boolean;
  /** `'rule'` while blocked, otherwise `null`. */
  disabledReason?: TogenarDisabledReason | null;
  /** How the viewer's own panel shows this module while `available` is `false`; `null` while it can be picked. */
  blockedMode?: TogenarBlockedMode | null;
  /** The selections that block this module. */
  blockedBy?: TogenarBlockingChoice[];
}

/**
 * A visibility group: an exclusive choice between member parts (only one is shown at a
 * time) — the product's module slots, e.g. "Shelf 1" with 22 alternatives.
 */
/** One option of an axis switch: a value, and the module of the axis's first group that carries it. */
export interface TogenarAxisValue {
  value: string;
  label: string;
  partId: string;
  /** Pass to `showPart()`; every group on the axis follows. */
  partKey: string | null;
  thumb: string | null;
  /** The value on screen. Several modules can carry one value, so match on this, not `activePartId`. */
  active: boolean;
}

/**
 * Groups on one axis switch together, and the published panel draws ONE switch for them. The
 * axis's first group (`primary: true`) carries that switch's `values`; the other groups follow it
 * and the panel draws no switch of their own.
 */
export interface TogenarGroupAxis {
  axisId: string;
  label: string;
  primary: boolean;
  values?: TogenarAxisValue[];
}

export interface TogenarGroup {
  groupId: string;
  label: string;
  activePartId: string | null;
  members: TogenarGroupMember[];
  /** `null` unless the group belongs to an axis switch. */
  axis?: TogenarGroupAxis | null;
}

export interface TogenarGroupResult extends TogenarResult {
  groupId?: string;
  activePartId?: string;
  /** `'blocked'` when a rule rules the module out; other values name an unknown handle. */
  error?: string;
  reason?: TogenarDisabledReason;
  blockedBy?: TogenarBlockingChoice[];
}

export interface TogenarOption {
  partId: string;
  /** The value to pass as `select(partKey, …)`. */
  partKey: string;
  /** The customer-facing heading the panel authored for this option. */
  label: string;
  defaultVariantId: string;
  /**
   * Whether the built-in picker offers this part to visitors. `false` for parts a link
   * group drives (the driver represents them) unless the panel opted them back in.
   * Filter on this to mirror the published panel instead of re-deriving the rule.
   */
  inPicker: boolean;
  link?: TogenarOptionLink;
  visibility?: TogenarOptionVisibility;
  variants: TogenarVariant[];

  /** Present when the SELECTED variant opens/closes: where it stands right now. `moving` while its clip plays. */
  animationState?: { open: boolean; moving?: boolean };
}

/**
 * Live stock, keyed by the SAME handles `getOptions()` reports:
 * `{ body: { walnut: false, oak: true } }` — `false` means out of stock.
 */
export type TogenarAvailability = Record<string, Record<string, boolean>>;

/**
 * Price DISPLAY pushed from the store's catalogue. The viewer never computes prices —
 * your page stays the single source of pricing truth.
 *
 * Numeric values are Intl-formatted with `currency`/`locale`; string values are shown
 * verbatim (pre-format them yourself). `total` is optional and auto-summed when every
 * shown price is numeric.
 */
export interface TogenarPrices {
  currency?: string;
  locale?: string;
  /** Keyed by the SKUs that `getSkus()` / `selection_change` report. */
  items?: Record<string, number | string>;
  total?: number | string;
}

/** What `getSnapshot()` frames, and at what size. */
export interface TogenarSnapshotOptions {
  /**
   * `'product'` (default): the whole product fitted in the frame, seen from the shopper's side.
   * `'view'`: exactly what the shopper sees through the current camera — the photo button's image.
   */
  framing?: 'product' | 'view';
  /**
   * Output size in pixels. Give one side to keep the aspect. The long side is capped at 2048.
   * Defaults: 768 × 768 for `'product'`, the canvas in device pixels for `'view'`.
   */
  width?: number;
  height?: number;
}
export interface TogenarControls {
  /** Native AR can be launched for the current configuration. */
  ar: boolean;
  /** The project allows the snapshot button. */
  photo: boolean;
  dimensions: { enabled: boolean; on: boolean };
  /**
   * `enabled`: the project shows annotations and the current configuration has at least one.
   * `on`: they are on screen now. Flip them with `setAnnotations()`.
   */
  annotations: { enabled: boolean; on: boolean };
  /** The viewer would be showing its reset-view button — the camera has left its opening framing. */
  resetView: boolean;
}

export interface TogenarResult {
  ok: boolean;
}

export interface TogenarProduct {
  productId: string;
  /** The value to pass to `selectProduct()` — the same key that appears in `?product=…`. */
  key: string;
  label: string;
  /** The product on screen now. */
  active: boolean;
}

export interface TogenarProductResult extends TogenarResult {
  /** The key of the product now on screen. */
  product?: string | null;
  selection?: TogenarPart[];
  error?: string;
}

/**
 * An open/close clip started or settled. `moving` with `open` is opening, `moving` without `open`
 * is closing; `moving: false` is settled. Picking another option is a `selection_change`, not this.
 */
export interface TogenarAnimationChange {
  partId: string;
  partKey: string | null;
  variantId: string;
  handle: string | null;
  open: boolean;
  moving: boolean;
}

/**
 * The colours the published panel derives from the brand colour: `accent` fills, `accentHover`
 * on hover, `accentInk` for lines and text on white (at least 3:1), `onAccent` for text on
 * `accent` (black or white, at least 4.5:1), `selected` behind a chosen option.
 */
export interface TogenarAccentPalette {
  accent: string;
  accentHover: string;
  accentInk: string;
  onAccent: string;
  selected: string;
}

export interface TogenarTheme {
  /**
   * `'list'`: every part open at once and the camera stays put. `'accordion'`: one part open at
   * a time, and opening it flies the camera to the part (what `focusPart()` does).
   */
  pickerMode: 'list' | 'accordion';
  /** `null` when the workspace has no brand colour; the published panel then keeps its default. */
  accent: TogenarAccentPalette | null;
  /** The logo the published viewer puts on the stage next to its own panel, https only; `null` when there is none. */
  logo: { url: string; alt: string } | null;
}

export interface TogenarSpecSheetResult extends TogenarResult {
  /** `'format must be pdf or csv'`, or `'pdf unavailable'` when the PDF library could not load. */
  error?: string;
  filename?: string;
  /** `'application/pdf'` or `'text/csv'`. */
  type?: string;
  file?: Blob;
}

export interface TogenarEnquireResult extends TogenarResult {
  /** `true` when the project's enquiry form opened in the viewer, `false` when only `togenar:configurator:enquire` was sent for your own form. */
  form?: boolean;
  /** `'enquiry not enabled'` when neither the project's enquiry form nor the `enquire` attribute is on. */
  error?: string;
}

/** `togenar:configurator:enquire`: the configuration an enquiry was started on. */
export interface TogenarEnquiry {
  parts: TogenarPart[];
  skus: string[];
  shareUrl: string;
}

export interface TogenarProductChange {
  product: string | null;
  productId: string;
  label: string;
}

export interface TogenarSelectionResult extends TogenarResult {
  selection: TogenarSelection;
  /**
   * Why the selection is unchanged: `'blocked'` (a rule or stock rules the option out right now),
   * `'not in picker'` (the panel does not offer the part, `inPicker: false`), `'selection refused'`
   * (the viewer could not apply it) or `'unknown part/variant handle'`.
   */
  error?: string;
  /** Present with `error: 'blocked'`. */
  reason?: TogenarDisabledReason;
  /** Present with `error: 'blocked'`: the selections to change first. */
  blockedBy?: TogenarBlockingChoice[];
}

export interface TogenarAppliedResult extends TogenarResult {
  applied?: unknown;
}

/** Best-effort results: `ok:false` when the capability is unavailable. */
export interface TogenarUrlResult extends TogenarResult {
  url?: string;
}

export interface TogenarArResult extends TogenarResult {
  /** How AR was launched, e.g. Quick Look / Scene Viewer / launcher tab. */
  method?: string;
  reason?: string;
  error?: string;
}

export declare class TogenarEmbed extends HTMLElement {
  /**
   * The current configuration. Cached from the viewer's `selection_change` event
   * (emitted on load and on every change), so this is a synchronous read with no
   * round-trip. Returns `null` until the first event arrives — listen for
   * `togenar:configurator:selection_change` to know when.
   */
  getSelection(): TogenarSelection | null;

  /** Deep link for the current configuration, or `null` before the first selection event. */
  getShareUrl(): string | null;

  /** The SKUs of the current configuration, one per configurable part — your cart payload. */
  getSkus(): string[];

  /**
   * Every part and ALL its variants, with `select()`-ready handles, so the store can build
   * its own option panel without re-deriving slugs.
   */
  getOptions(): Promise<TogenarOption[]>;

  /**
   * Drive a selection from the store's own UI, e.g. `select('body', 'walnut')`.
   * Resolves AFTER the model swap settles, so you can update the cart on completion.
   * An option a rule or the store's stock blocks resolves
   * `{ ok: false, error: 'blocked', reason, blockedBy, selection }` and changes nothing —
   * the same options `getOptions()` reports with `available: false`.
   * A part the panel does not offer (`getOptions()` reports it with `inPicker: false`) resolves
   * `{ ok: false, error: 'not in picker', selection }` and changes nothing.
   * An unknown handle resolves `{ ok: false, error: 'unknown part/variant handle' }`.
   * Rejects only on timeout or when the embed disconnects.
   */
  select(partKey: string, variantKey: string): Promise<TogenarSelectionResult>;

  /**
   * Set the open/closed state of an option that opens or closes the model (an oven door, a
   * drawer). Separate from `select()`: the choice and its state are different things, so a host
   * that only wants the door open does not re-pick the door.
   *
   * `getOptions()` reports which variant carries one (`variants[].animation`) and where the
   * selected one currently stands (`animationState.open`). Resolves `{ ok: false }` when the
   * current variant has no open/close animation or the handle is unknown; the clip's progress
   * arrives as `togenar:configurator:animation_change`.
   */
  setAnimationState(partKey: string, open: boolean): Promise<{ ok: boolean; open?: boolean; error?: string }>;

  /**
   * Every visibility group and all its members, with `showPart()`-ready handles. Use it to
   * offer the product's module slots ("Shelf 1", "Shelf 2") in your own panel — `getOptions()`
   * reports group membership but cannot change it.
   */
  getGroups(): Promise<TogenarGroup[]>;

  /**
   * The products a configurator offers (a two-seater and a one-seater of the same sofa), with
   * `selectProduct()`-ready keys and which one is on screen. Empty when the project has none.
   */
  getProducts(): Promise<TogenarProduct[]>;

  /**
   * How the published panel is styled, so a custom panel can match it: the picker mode set in
   * the editor and the workspace's brand colour and logo. `null` before the configurator loads.
   */
  getTheme(): Promise<TogenarTheme | null>;

  /**
   * The published summary's spec sheet as a file, for your own "Download PDF" / "Download CSV"
   * button: the same document, rows and SKUs the summary panel downloads, counted as the same
   * export in the project's analytics. Save it from your button's click handler.
   */
  getSpecSheet(format: 'pdf' | 'csv'): Promise<TogenarSpecSheetResult>;

  /**
   * The summary's enquire button for your own panel: counted as the same enquiry in the project's
   * analytics and reported as `togenar:configurator:enquire`. With the project's enquiry form on,
   * the viewer opens that form over the 3D view, also when the built-in panel is hidden.
   */
  enquire(): Promise<TogenarEnquireResult>;

  /**
   * Switch the product, e.g. `selectProduct('one-seater')`. Resolves after the new product has
   * loaded; matching choices carry over and `getOptions()` then lists the new product's parts.
   * `togenar:configurator:product_change` and `togenar:configurator:selection_change` fire. An
   * unknown key resolves `{ ok: false }` and changes nothing. When calls overlap, the last one
   * wins and the earlier ones resolve `{ ok: false }`. A product that fails to load also resolves
   * `{ ok: false }` and the current product stays on screen.
   */
  selectProduct(productKey: string): Promise<TogenarProductResult>;

  /**
   * Show one member of a visibility group, e.g. `showPart('shelf1-two-doors')`. The group is
   * resolved from the member itself and membership is re-checked, so an unknown handle
   * resolves to `{ ok: false }` rather than changing anything. A module a rule blocks resolves
   * `{ ok: false, error: 'blocked', reason: 'rule', blockedBy }`.
   */
  showPart(partKey: string): Promise<TogenarGroupResult>;

  /** Reset the open product to its published default: default options, the default module of every slot and the default colour of the modules not on show. */
  reset(): Promise<TogenarSelectionResult>;

  /**
   * Push live stock from the store. Out-of-stock swatches are dimmed, struck through and
   * become unselectable in the built-in picker.
   */
  setAvailability(availability: TogenarAvailability): Promise<TogenarAppliedResult>;

  /** Push price display from the store's catalogue. Pass `null` to clear. */
  setPrices(prices: TogenarPrices | null): Promise<TogenarAppliedResult>;

  /** Ease the camera back to its opening framing. */
  resetCamera(): Promise<TogenarResult>;

  /**
   * Show or hide the measurement overlay. Pass nothing to flip it. Set `controls="off"` when the
   * page carries its own controls; the reply's `on` is the state to render on the button.
   */
  setDimensions(on?: boolean): Promise<{ ok: boolean; on?: boolean; error?: string }>;

  /** Flip the measurement overlay. Shorthand for `setDimensions()`. */
  toggleDimensions(): Promise<{ ok: boolean; on?: boolean; error?: string }>;

  /**
   * Show or hide the product's annotation markers. Pass nothing to flip them. The project's
   * annotations switch is the starting state. An open popup closes with the markers. The reply's
   * `on` is the state to render on your button.
   */
  setAnnotations(on?: boolean): Promise<{ ok: boolean; on?: boolean; error?: string }>;

  /** Flip the annotation markers. Shorthand for `setAnnotations()`. */
  toggleAnnotations(): Promise<{ ok: boolean; on?: boolean; error?: string }>;

  /**
   * What the viewer's own control surface would be offering right now. With `controls="off"` this
   * is how your buttons know which ones are live. Re-read on the `togenar:controls` event.
   */
  getControls(): TogenarControls | null;

  /** Shorthand: measurements are switched on for the project. */
  isDimensionsAvailable(): boolean;

  /**
   * Tell the viewer which part the shopper is on, so the camera angle recorded for that part is
   * applied. Call it on section change, not on every pick: comparing finishes of the same part must
   * not move the camera. Pass null on a section that is not a part to ease back to the opening
   * framing. Whether the camera moves at all is the project's setting.
   */
  focusPart(partKey: string | null): Promise<{ ok: boolean; moved?: boolean; partId?: string | null; error?: string }>;

  /**
   * Report that YOUR cart call succeeded, right after the store confirms the add.
   * Fire-and-forget, safe to call on every add, AR or not.
   *
   * This is what makes AR measurable on Android: Google allows no button of ours inside
   * AR and reports nothing when the shopper leaves it, so an add landing shortly after
   * they walk out of AR is credited to that AR session. Without this call, the sale looks
   * like it came from nowhere.
   *
   * Every call counts as a cart add, with or without `detail`. `value` (major units) and
   * `currency` (ISO 4217) travel as a pair: send both or neither. `quantity` and `sku` are
   * optional.
   */
  addedToCart(detail?: Record<string, unknown>): void;

  /**
   * Launch native AR for the current configuration from the HOST's top-level document —
   * iOS Quick Look, Android Scene Viewer, or a device-adaptive launcher tab on desktop.
   *
   * MUST be called synchronously inside your own click/tap handler: the launch fires
   * within that user gesture. URLs are pre-cached from the viewer's `ar-urls` stream, so
   * there is no round-trip to consume the activation. The DOM action has already happened
   * by the time the promise resolves. When the launch URL is still being prepared
   * server-side, resolves `{ ok: true, method: 'preparing' }`. Android and iOS browsers other
   * than Safari then launch by themselves; Safari opens Quick Look from a tap only, so
   * `togenar:ar-busy` reports `phase: 'ready'` and the next `enterAR()` tap opens it.
   */
  enterAR(): Promise<TogenarArResult>;

  /** True when native AR is available for the current configuration. */
  isArAvailable(): boolean;

  /**
   * True from an `enterAR()` tap until the launch is over: the shopper is back from AR, the
   * viewer gave up preparing the AR file, or the wait lapsed. On a slow connection the file
   * can take a while to arrive, so render your own AR button busy from this, and from the
   * `togenar:ar-busy` event, which fires on every change.
   */
  isArBusy(): boolean;

  /**
   * PNG data-URL of the current configuration, rendered through the canvas's own tone mapping and
   * antialiasing. Without options it is the summary hero: the whole product, fitted, 768 × 768.
   */
  getSnapshot(options?: TogenarSnapshotOptions): Promise<TogenarUrlResult>;

  /** Short device-adaptive share link (`…/s/{code}`) for the current configuration. */
  getShareLink(): Promise<TogenarUrlResult>;

  /** QR PNG data-URL for the desktop "scan to view in AR" flow. Defaults to the share link. */
  getQr(params?: { text?: string; size?: number }): Promise<TogenarUrlResult>;
}

/** Event names the element dispatches. Any viewer event surfaces as `togenar:${name}`. */
export interface TogenarEventMap {
  'togenar:load': CustomEvent<Record<string, never>>;
  'togenar:ready': CustomEvent<Record<string, unknown>>;
  'togenar:error': CustomEvent<{ message?: string; [key: string]: unknown }>;
  'togenar:configurator:selection_change': CustomEvent<TogenarSelection>;
  'togenar:configurator:product_change': CustomEvent<TogenarProductChange>;
  'togenar:configurator:animation_change': CustomEvent<TogenarAnimationChange>;
  'togenar:configurator:enquire': CustomEvent<TogenarEnquiry>;
  'togenar:commerce:add_to_cart_success': CustomEvent<Record<string, unknown>>;
  'togenar:ar-busy': CustomEvent<{ busy: boolean; phase: TogenarArPhase }>;
  /** What the viewer is telling the shopper about an AR launch; `kind` is null when that is over. */
  'togenar:ar-notice': CustomEvent<{ kind: 'progress' | 'success' | 'warning' | null; text: string }>;
}

/** `ready`: the file is prepared and Safari is waiting for the shopper's tap to open it. */
export type TogenarArPhase = 'idle' | 'preparing' | 'ready' | 'opening';

declare global {
  interface HTMLElementTagNameMap {
    'togenar-embed': TogenarEmbed;
  }

  interface HTMLElementEventMap extends TogenarEventMap {}
}

/**
 * Attributes accepted by the element. Kept in step with `observedAttributes`.
 */
export interface TogenarEmbedAttributes {
  /** The project to render. Required. (`project-id` is accepted as an alias.) */
  project?: string;
  'project-id'?: string;
  'scene-id'?: string;
  model?: string;
  /** UI language, e.g. `en`, `tr`, `ru`. (`locale` is accepted as an alias.) */
  lang?: string;
  locale?: string;
  mode?: string;
  launcher?: string | boolean;
  /** Render the configurator rather than a plain viewer. */
  configurator?: string | boolean;
  /**
   * The configuration to open with, in the share link's parameters: `body=walnut&legs=chrome`, or
   * `sku=OSLO-BODY-WALNUT` for a SKU your store already knows. The viewer loads that variant first,
   * so a variant page does not download the default and then a second model. Read when the frame
   * loads; change the configuration afterwards with `select()`.
   */
  selection?: string;
  /** Built-in option picker: on by default; turn off to supply your own UI. */
  picker?: string;
  preview?: string;
  /** Override the viewer origin. Defaults to Togenar's. */
  'base-url'?: string;
  /** iframe `allow` policy. Defaults to `xr-spatial-tracking; fullscreen; camera; …`. */
  allow?: string;
  loading?: 'lazy' | 'eager';
  /** CSS aspect ratio, e.g. `1/1` or `16/9`. */
  aspect?: string;
  height?: string;
  'size-hints'?: string | boolean;
  /** Suppress analytics for this embed. */
  na?: string | boolean;
  /**
   * Report views, option changes, AR launches, enquiries and cart adds to the Google tag on your
   * page: `gtag()` when it is there, otherwise the Tag Manager `dataLayer`. Off by default.
   */
  ga4?: string | boolean;
  /** `off` / `none` / `false` / `0` hides the built-in AR button so you can call `enterAR()`. */
  'ar-button'?: string;
  /**
   * `off` / `none` / `false` / `0` takes down the whole built-in control surface — AR, photo,
   * measurements, reset view — so your page draws its own and drives them over the SDK. Named
   * after `<video controls>`. Listen to `togenar:controls` for what each control should offer.
   */
  controls?: string;
  /** Mirror-style ground reflection under the product. Off by default; skipped automatically on heavy models. */
  reflection?: string | boolean;
  /**
   * Product-page URL handed to the viewer for AR flows: it becomes the Quick Look
   * canonical URL, and the QR/AR hand-off returns the shopper to this page (with
   * `togenar_ar_cart=1` after an AR add-to-cart tap; the embed there opens on that
   * configuration, ahead of `selection`). Defaults to the embedding page's own URL.
   * Honoured only when the URL's domain is on the workspace embed allowlist.
   */
  'page-url'?: string;
}

// React / JSX support: `<togenar-embed project="…" configurator />` with autocomplete.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'togenar-embed': TogenarEmbedAttributes &
        React.DetailedHTMLProps<React.HTMLAttributes<TogenarEmbed>, TogenarEmbed>;
    }
  }
}

export {};

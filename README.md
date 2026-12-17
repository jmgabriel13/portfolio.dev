# JM Gabriel Portfolio

Personal portfolio for JM Gabriel, a Software Engineer specializing in .NET and full-stack development across
lending platforms, production releases, investigations, and developer tooling.
An editorial layout brings together selected business systems, technical strengths,
professional experience, and a public AI engineering workflow kit.

Production site: https://jmgabriel13.github.io/portfolio.dev/

## Local preview

Open `index.html` directly in a browser, or serve this directory with a local static
server. No build step, package installation, or runtime framework is required.
The redesign lives on `feat/portfolio-redesign`; switching branches changes the
local preview. The production site changes only through the existing deployment process.

## Structure

- `index.html` — semantic content, project disclosures, navigation, and metadata
- `assets/css/style.css` — visual tokens, responsive layout, focus states, and motion
- `assets/js/script.js` — progressive navigation and optional entrance animations
- `assets/js/analytics.js` — disabled analytics foundation and event validation
- `assets/images/` — existing portrait and project screenshots
- `assets/cv/JMCV.pdf` — résumé
- `workflow-kit/` — proof artifact for AI-assisted engineering workflow design

## Design and behavior

Charcoal, warm white, and a lime accent support large typography and staggered
project previews. The page draws on the editorial grids and portfolio presentation
featured on [Awwwards](https://www.awwwards.com/), with an original composition.
Reference directions include [typography on a grid](https://www.awwwards.com/inspiration/font-sized-grid-inspired-by-the-first-computers-with-primitive-software)
and [minimal portfolio scrolling](https://www.awwwards.com/inspiration/scroll-portfolio).

Core content and navigation work without JavaScript. Project context uses native
`details` elements. The enhanced mobile menu supports keyboard navigation, Escape,
outside clicks, and focus handoff. Animations respect reduced-motion preferences;
content never waits for an animation to become visible.

Relative asset paths support both direct file previews and GitHub Pages hosting
under `/portfolio.dev/`. Google Fonts are optional external requests with system
font fallbacks. The contact links use the visitor's email client; there is no form backend.

## Verification

The portfolio links to the published PDF at `assets/cv/JMCV.pdf`. Résumé authoring files are kept privately. Preview and check the PDF before replacing it.

Run `node --check assets/js/script.js` for a syntax check. For browser verification:

1. Check desktop, tablet, and 320px-wide mobile layouts for overflow and clipping.
2. Open the mobile menu, navigate with Tab, dismiss with Escape, and resize across 760px.
3. Follow section links and Back to top; verify headings clear the sticky header.
4. Open each project's details with Enter or Space.
5. Verify the résumé, images, workflow kit, and external destinations.
6. Repeat with JavaScript disabled and reduced motion enabled.

The redesign was checked with headless Chrome, Playwright interaction assertions,
and axe accessibility scans. Test tools are isolated from the project's runtime.

## Analytics foundation

Analytics ships with `enabled: false`, `provider: 'none'`, and a null
`measurementId`. The disabled path registers no measurement listeners and makes no
analytics requests. The footer preference works independently of collection. The separate deferred script owns validation,
counting, and listener cleanup. An adapter owns startup, dispatch, and shutdown.
The local harness can record events in memory or intercept GoatCounter requests.

Each event carries `name`, `schema_version: 1`, `portfolio_version: "v1"`,
`environment`, `page_id: "home"`, and an exact `properties` object.

| Event | Allowed properties | Counting rule |
| --- | --- | --- |
| `page_view` | None | Once per eligible document. Reload creates a document. Hash navigation and restoring the same cached document do not. |
| `project_details_open` | `project_id` from the registry below | First closed-to-open transition per project per document. Skip initially open disclosures, closes, and repeat opens. |
| `resume_open` | `placement` is `header`, `hero`, or `experience` | Count each qualifying link activation. |
| `outbound_click` | `destination`, `placement`, and `project_id` only for project links | Count each qualifying activation of an approved tuple. |
| `contact_intent` | `placement` is `contact_icon` or `contact_email` | Count each qualifying email link activation. |

The project IDs are `custom_pos`, `barangay_assistance`, `custom_pos_api`,
`loan_quote_calculator`, `poiesis`, and `tor_web_app`. Allowed outbound tuples:

- `demo` for `custom_pos` in `project_card` or `project_details`.
- `github` for `custom_pos_api`, `loan_quote_calculator`, or `poiesis` in
  `project_card` or `project_details`.
- `github` in `work_footer` or `footer`, and `linkedin` in `footer`, without a project ID.

Link counts include trusted primary and keyboard activations, modifier clicks,
and middle clicks. Cancelled and synthetic events, context-menu actions,
section jumps, and unmarked links are outside the count. A résumé action reports
an opening attempt, and a contact action reports an attempt to open a mail client.
Neither confirms a subsequent download or sent message. A document view is
distinct from a provider-reported user or session.

Use an existing Playwright installation and Chrome to run the local suite. Set
`PORTFOLIO_PLAYWRIGHT` to the package directory if it is outside Node's normal
module lookup path, then run `node --test _tests/analytics.cjs` from the repository
root. The test server binds to loopback and compares against Git baseline
`cb8002274748`. The harness serves an instrumented copy of the script in recording
tests. The shipped script has no recording switch or public tracking interface.
Jekyll's underscore-directory convention excludes `_tests/` by default.
Verify the exact candidate artifact before release.

Do not send visitor identifiers, DOM text, contact information, raw URLs,
referrers, or query values. Carry the event meanings, IDs, field boundaries, and
acceptance tests forward to V2, with instrumentation adapted to its own runtime
and deployment context. A change in counting semantics requires a schema review.
### GoatCounter dispatch

The adapter calls the browser [`/count` endpoint](https://www.goatcounter.com/help/pixel)
directly. The stock script reads the landing query string, so this integration
uses a smaller allowlisted request and loads no provider script. There is no
automatic page count or click binding. The request uses HTTPS, no referrer,
omitted credentials, no cache, and no redirect following. It sends a fixed
reporting path and title, event flags as applicable, and screen width. It sends
no landing URL, query values, referrer, contact details, link destination, DOM
text, or site-generated visitor identifier. Connection metadata remains visible
to the provider. Failures stop tracking in the current document without
blocking navigation or retrying requests.

| Event | GoatCounter path or event name | Fixed title |
| --- | --- | --- |
| `page_view` | `/v1/home` | Portfolio home |
| `project_details_open` | `v1.project_details_open.<project_id>` | Project details opened |
| `resume_open` | `v1.resume_open.<placement>` | Résumé link opened |
| `outbound_click` | `v1.outbound_click.<destination>.<placement>[.<project_id>]` | Outbound link opened |
| `contact_intent` | `v1.contact_intent.<placement>` | Email link activated |

Actions send `e=1` and `ns=1` (the
[`no_session` flag](https://www.goatcounter.com/help/js) in the
[upstream hit schema](https://github.com/arp242/goatcounter/blob/master/hit.go)).
This preserves first opens per document and repeat link activations. Page
dispatch is once per eligible document, including a reload. GoatCounter applies
its [session deduplication](https://www.goatcounter.com/help/sessions) to
`/v1/home`, so dispatch totals can differ from reported visits. Keep the
provider-independent contract and stable IDs for V2. Use `/v2/home` and
`v2.*` to segment a future V2 without silently changing event meanings.

### Isolation and visitor preference

The shipped config is disabled. A future source configuration must select
`goatcounter` and `production` explicitly. Production is limited to the
top-level document at origin `https://jmgabriel13.github.io` and exact pathname
`/portfolio.dev/`, targeting `https://jm-portfolio.goatcounter.com/count`.
Recording and test use loopback only, and test targets
`https://jm-portfolio-test.goatcounter.com/count`. The harness substitutes
test settings locally and fulfills or aborts collector requests before they
reach the network. URLs, fragments, and storage cannot enable collection or
change endpoints. Rerun the full suite with the command above.

The footer Privacy & Analytics disclosure uses native keyboard controls.
The only analytics-related storage is the browser-local opt-out key
`portfolio.analytics.optOut`, written when the visitor changes that choice.
The adapter checks it before startup and every dispatch. Opting out stops
current collection and syncs to other tabs. Removing the opt-out takes effect
on a new document. Unreadable storage blocks collection. If writing fails, the
control reports that future visits could not be updated. Clearing site data
or switching browsers removes the protection of that saved preference.
It cannot retract a request already sent.

### Privacy and release

The distributed configuration disables analytics. If separately approved and
enabled, the portfolio measures aggregate visits and selected interactions to
improve its content, usability, and responsive layout. The approved GoatCounter
configuration retains aggregate counts, country and screen-width statistics,
and session deduplication. It excludes new Browser and OS statistics, Region,
Language, Referrer, campaigns, and individual pageview records. Public sharing,
tokens for sharing, public counters, and embedding are off. Aggregate retention
is configured for 365 days. Historical expiry has not been independently observed.

GoatCounter temporarily processes IP addresses and User-Agent information for
visit counting, even with Browser and OS statistics off. The analytics adapter
sets no tracking cookies. The portfolio stores only the visitor's opt-out
preference in first-party local storage. The site is hosted on GitHub Pages.
GoatCounter operates from Ireland and reports that it stores data in Finland and
Germany. See the [GoatCounter privacy policy](https://www.goatcounter.com/help/privacy).

Activation requires separate approval, a reviewed privacy basis, and inspection
of the exact disabled Pages build. Production matches only the top-level
origin and exact pathname above. The direct `/portfolio.dev/index.html` URL
remains outside collection. When the browser reports a prerendered or hidden
document, GoatCounter startup waits for visibility and activation. A restored
back-forward cache document emits no additional page view. Requests are best
effort. A tab can close before a deferred action is dispatched, and keepalive
does not guarantee delivery.

The browser test harness is local-only. Keep `_tests/`, test activation code,
internal assessments, and local evidence out of the public commit as well as the
website. Roll back activation by reverting its isolated commit, publishing the
previous disabled build, and verifying zero collector requests on fresh and
returning visits. Tabs that already loaded the enabled script may continue using
it until they reload or the visitor opts out.

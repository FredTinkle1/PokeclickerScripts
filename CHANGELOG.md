# TINKLE AUTOMATION — Changelog

This file records custom changes to this fork of [Farigh/pokeclicker-automation](https://github.com/Farigh/pokeclicker-automation), separately from upstream development. Each entry links to the original commit so its exact changes can be inspected or reverted.

## 2026-12-17 — Mutation mulch automation

**Added** · [Farm](https://github.com/FredTinkle1/PokeclickerScripts/commit/fd418cf3d15b84b353bf22a22dc85ed7f0990ae1) · [Shop pricing](https://github.com/FredTinkle1/PokeclickerScripts/commit/0d9bf43c7ddf74b64c6debef322be4c6f5471360)

- Adds an enabled-by-default Farming advanced setting, `Use & buy mutation mulch`, for automatic unlocks and manual mutation targets, including prerequisite recipes.
- Preserves ripe required plants with Freeze Mulch and applies Surprise Mulch only where the game's live mutation checks find eligible plots. For evolution mutations, keeps some plants frozen and boosts others since mulches cannot coexist on one plot.
- Checks mulch each second and renews near expiration, purchases only missing units from accessible shops at current escalating prices, and respects the configured Auto Shop Farm Point reserve. Mutation restocking is independent of per-item Auto Shop toggles and unit-price caps.
- Preserves protected plots, avoids conflicting mulch, skips Kasib/death and Starf/wanderer strategies, and allows fully mature invalid setups to cycle instead of freezing them indefinitely.
- Syntax and mock behavior validated; live gameplay testing pending.

## 2026-11-25 — Custom feature history

Entries are in reverse commit order. Dates identify the development session, not necessarily the Git commit's timezone.

### Shiny Focus dungeon hunting

**Added / Changed** · [Focus](https://github.com/FredTinkle1/PokeclickerScripts/commit/3adec27acd1eeb8e23acccf793b34289a23f9a93) · [Dungeon](https://github.com/FredTinkle1/PokeclickerScripts/commit/32eab828ac8eb931b54d4d3627cc10b4e49adfa9)

- Scans accessible routes and dungeons in region order, routes first in each region, using native available encounter lists (normal enemies, bosses and available mimics).
- Reuses Auto Dungeon to fight encounters and bosses and open chests; temporary force modes override skip settings without changing saved preferences. Stops before another run when all target shinies are obtained.
- Farms dungeon tokens via existing Focus ball and route logic when needed, restores normal catch filters for hunting, and keeps the targeted dungeon species prioritized in Auto Hatchery during token farming.
- Shows dungeon name, hunt/token/cooldown phase and missing shiny list in the tracker. Defers dungeons after three unsuccessful runs for five minutes, then retries; roaming Pokémon remain excluded.
- Uses normal user catch filters for shiny hunting. JavaScript syntax validated; live gameplay testing pending.

### Turbo measured-performance priority

**Changed** · [Quests](https://github.com/FredTinkle1/PokeclickerScripts/commit/5c990e6f6a87ad40ed6f9558b5f1672c3337f8ef)

- Uses measured seconds per unit directly at comparable attack, rather than blending with optimistic theoretical times or decaying toward theory over time.
- Updates weighted rolling timings by units completed, starts tracking background quests and newly selected foreground quests immediately, and saves history when quests complete.
- Recalculates from the measured baseline when combat power changes by approximately 20% or more; retains historical timings across refreshes.
- Removes below-threshold exploratory acceptance: new quests must meet the configured minimum QP/min and maximum duration. Already active qualifying-type/reward quests retain the prior completion/stall policy.
- Labels measured versus theoretical estimates in Turbo settings; preserves existing user thresholds. Syntax validated; live gameplay testing pending.

### Adaptive Quest Focus Turbo

**Changed** · [Quests](https://github.com/FredTinkle1/PokeclickerScripts/commit/0296c2833845063f7777092d76b84c16bd788420)

- Adds per-save persistent timing history for individual routes, gyms, dungeons, gem types and background activities. Samples actual quest statistic progress during Quest Focus; estimates time remaining and QP/min.
- Adds configurable minimum QP/min (500 default) and maximum estimated quest duration (180 seconds default), in addition to the existing reward floor.
- Uses live attack, enemy health and existing gem/money optimizers for initial estimates; weights historical rates, adjusts combat estimates as damage changes, and decays old observations. Occasional near-threshold exploratory quests can refresh stale estimates.
- Ranks qualifying quests by estimated QP/min; retains normal mode when Turbo is disabled. Shows a short estimate/decision summary and offers a learned-timing reset.
- Timing estimates are heuristic until measured; background activity may overlap, and dungeon movement/token farming are not modeled precisely. Live gameplay testing pending.

### Quest Focus Turbo

**Added** · [Quests](https://github.com/FredTinkle1/PokeclickerScripts/commit/d039dade4d31515baa783e2709c7c382b7cadc82)

- Adds persistent Turbo toggle (off by default) and configurable minimum reward (1,000 Quest Points by default) under Focus advanced settings → Quests.
- Accepts only individually enabled route defeat, money, gems, egg hatch, underground layer/item, shadow capture, dungeon and gym quests meeting the reward threshold; starts highest reward candidates first.
- Claims completed quests before abandoning rejected active daily quests; no story questline changes. Refreshes through native paid/free rerolls, with five-second Turbo cooldown and existing affordability checks.
- Turbo does not take over farming for excluded farm quests. Normal quest behavior is retained when disabled.
- Fast quest types are a heuristic rather than measured completion-time predictions. Live gameplay testing pending.

### Shiny Focus hatchery synergy

**Added** · [Focus](https://github.com/FredTinkle1/PokeclickerScripts/commit/796078f994f1d85641e3293081c53683112be09e) · [Hatchery](https://github.com/FredTinkle1/PokeclickerScripts/commit/b3f51f34cf723077a93342373401c66cfe1a0427)

- While Shiny Focus is active, prioritize owned, level-100, non-breeding Pokémon missing their shiny form at the current battle location.
- Uses the native route encounter list or accessible dungeon Pokémon list if in a dungeon; existing Shiny Focus navigation remains route-only.
- Target eligibility is refreshed on each hatchery pass. Priorities disappear automatically after shiny acquisition, movement, or disabling Focus.
- Overrides regular sorting, Pokérus priority and inventory egg insertion when eligible shiny targets exist; normal sorting fills spare breeding slots. No saved sorting settings or existing eggs are changed.
- Auto Hatchery must be enabled. Live testing pending.

### Battle Frontier natural defeat farming

**Changed** · [Frontier](https://github.com/FredTinkle1/PokeclickerScripts/commit/cb81026ea48702548c926192db364254007632d3) · [Hatchery](https://github.com/FredTinkle1/PokeclickerScripts/commit/dbd458257b5e4b3a3e41592ea35c2dfd30d2c72d)

- Removes direct loss-handler invocation and forced checkpoint resets. Farming modes queue strongest eligible Pokémon against the current enemy and wait for native timeout.
- Pauses Auto Hatchery's loop during the defeat phase without changing its saved setting; removes only automation-added queue entries after loss or stop. Existing user queue entries are preserved.
- Includes native stage timeout in estimated farming cycle time and adds phase/temporary queue count to the tracker.
- Maximum Stage now allows actual losses, with two full-run retries before the fallback, rather than intercepting native loss to preserve checkpoints.
- If the queue is full or attack remains high, combat may continue beyond the target; queued Pokémon naturally moved into active egg slots cannot be removed by queue cleanup. Live testing pending.

### Battle Frontier v1 compatibility and performance

**Fixed** · [Frontier](https://github.com/FredTinkle1/PokeclickerScripts/commit/a0bd2b4720f0d5cf44fd4649fc88df39aa1e15ad)

- Uses the native Pokemon map's supported filter method rather than relying on Symbol iterator handling.
- Throttles loadout checks to five seconds and tracker updates to one second; stops session clock when disabled.
- Avoids instrumentation calculations when automation is inactive and applies native stage normalization to egg steps.

### Battle Frontier automation v1

**Added / Changed** · [Frontier](https://github.com/FredTinkle1/PokeclickerScripts/commit/72f460ab428509fc61ba3ca097cd851fd12c0d36) · [Focus](https://github.com/FredTinkle1/PokeclickerScripts/commit/b4dc24839c7849db83b7aaf3ddce39b9aa9d0fa0)

- Adds Battle Points, Egg Steps, Gems and Maximum Stage modes, with configurable fallback (BP default) after two checkpoint retries.
- Estimates sustainable farming reset stages using native attack calculations, weighted enemy type pairs, stage health and reward formulas. Uses native loss payout; no concurrent/background combat.
- Adds collapsible live session statistics and optional Oak Item loadouts; integrates Battle Points, Hatchery and type-specific gem Focus modes.
- Hatchery loadout now prioritizes Magma Stone, Exp. Share and Shiny Charm.
- Rates are estimates with a 10,000-stage scan limit and a conservative failure-risk threshold. Tracker egg steps represent generated steps per egg, not total across all slots. In-game testing pending.

### Hatchery Focus

**Added** · [Focus](https://github.com/FredTinkle1/PokeclickerScripts/commit/cc8314722377f6f29e9e7a92c1415b413e6d8d85)

- Adds Hatchery to Focus; ranks accessible routes, gyms and Battle Frontier by estimated egg steps per second using native step formulas, current attack, weather, click interval and egg-step multiplier.
- Recalculates roughly every minute and after Frontier runs; allows gym battles to finish before switching.
- Temporarily suppresses route catches without changing saved filter rules; enables Auto attack when allowed and prioritizes Magma Stone when Focus loadout optimization is enabled.
- Preserves existing hatchery selection settings. Frontier estimates use a bounded full-run simulation with neutral attack; route HP estimates are conservative, so rankings are approximate. Live testing pending.

### Automatic commit-pinned userscript loader

**Added** · [Userscript](https://github.com/FredTinkle1/PokeclickerScripts/commit/65c777c52551926c808c4f18a60cf55d19c691ec)

- Stores the full TINKLE AUTOMATION Tampermonkey bootstrap as `TinkleAutomation.user.js`.
- Resolves the latest master commit through GitHub's API once per startup with cache bypass, validates the SHA, and uses the same immutable revision for all components.
- Falls back to user-confirmed working commit 056afeb7 if the API lookup or initial loader download/syntax check fails. Supports a manual forced commit.
- Uses request timeouts and duplicate injection protection. Runtime freezes or failures after injection do not automatically roll back; manual pinning remains available.
- No changes to core automation or saved settings. Browser testing of the new bootstrap is pending.

### Quick filter native binding rebuild

**Changed** · [Module](https://github.com/FredTinkle1/PokeclickerScripts/commit/f5ce5ea2f7c1536f5483f087150653fd391348da) · [Loader](https://github.com/FredTinkle1/PokeclickerScripts/commit/6d5ec95a3cf83aa808cd6ed3f7f04acc5dfb4b9a) · [Integration](https://github.com/FredTinkle1/PokeclickerScripts/commit/10d223d64e3a2f1141817f80fef731cee65112dd)

- User confirmed pre-feature commit 0af2284 runs normally. Rebuilt quick controls using native Knockout bindings and a list subscription with one-shot rendering; no DOM observer or repeating timer.
- Optional controls initialize after core automation and stop their subscription on unexpected errors.
- Live testing pending; known working fallback remains 0af22844c0f2d66b27d02ea2e5b941f2cc4170bf.

### Quick filter startup isolation

**Temporarily disabled** · [Integration](https://github.com/FredTinkle1/PokeclickerScripts/commit/946af27a972835c666c9ac562deefd27792845f9) · [Loader](https://github.com/FredTinkle1/PokeclickerScripts/commit/0d734f037fb3483610e26fc3db0ca2a73eb95954)

- Startup freezes persisted after the observer fix, and quick switches were not visible.
- Removed the quick filter module from both startup and component loading for isolation. Its source remains in the repository for future debugging.
- All earlier automation features and native Poké Ball filters are unchanged. Recovery is not yet confirmed in the browser.

### Poké Ball quick-toggle startup freeze

**Fixed** · [Module](https://github.com/FredTinkle1/PokeclickerScripts/commit/3ccb6cd4b6005bd32803bb670807e530f4d0343d)

- Removed the self-triggering DOM mutation observer and microtask loop; refreshes controls on a bounded 500ms timer instead.
- Updates existing DOM attributes only when their values change, and stops the timer if an unexpected error occurs.
- Preserves native filter states and quick switches. Live crash recovery verification pending.

### Quick Poké Ball filter switches

**Added** · [Module](https://github.com/FredTinkle1/PokeclickerScripts/commit/fcc9402baa67372e769dfd10c182c5c37bd20722) · [Loader](https://github.com/FredTinkle1/PokeclickerScripts/commit/049e3a94840312d0d439cef42ab5192cf4b81f10) · [Integration](https://github.com/FredTinkle1/PokeclickerScripts/commit/5c35722918ae082a04493897564cb7c4cd165a03)

- Adds a compact On column to the native Poké Balls panel. Switches use the original filter enabled observable and native save behavior.
- Automatically updates when filters are created, renamed, reordered, deleted or toggled in the configuration dialog. Existing ball selection, rule conditions and priority remain unchanged.
- The Automation filter displays its current state but its quick switch is read-only to avoid conflicting with automation.
- Adjusts table column proportions rather than widening the entire game sidebar.
- Verified native table and enabled/save API against PokéClicker v0.10.26 source. Live testing pending.

### Go To label cleanup

**Fixed** · [Navigation](https://github.com/FredTinkle1/PokeclickerScripts/commit/45be6b4f3f448d2d13876890efb60a03df11cb34)

- Removes redundant region prefixes and separators from displayed location names, including hyphens, dashes and colons. Region headers, search and original travel identifiers remain intact.

### Searchable regional Go To

**Changed / Added** · [Navigation](https://github.com/FredTinkle1/PokeclickerScripts/commit/0783d5a5f8e5ec9436040245793863956e271e13)

- Uses uppercase region headers and location-only option labels instead of repeating the region on every row.
- Adds case-insensitive, accent-insensitive live search by location, region or destination type; all search words must match.
- Automatically selects the first accessible match when the previous selection is filtered out. Arrow Down focuses the dropdown; Escape clears search.
- Preserves the left-side layout, unlocked-only list and travel restrictions. No navigation occurs until Go is pressed.
- Live game testing pending.

### Sidebar formatting and cross-region Go To

**Fixed / Added** · [Menu](https://github.com/FredTinkle1/PokeclickerScripts/commit/fc2e2f60a040c92a7a009e315d6e8e69de5bad97) · [Shiny overlay](https://github.com/FredTinkle1/PokeclickerScripts/commit/b6b9f83b6a4e85369bbe9e9cdcaac301f52a073c) · [Navigation](https://github.com/FredTinkle1/PokeclickerScripts/commit/636ab50321ad7a72d903ecbbd5e5fda16422302d) · [Time & Weather](https://github.com/FredTinkle1/PokeclickerScripts/commit/4f225c91b218f7b7bf4fd5dabf93087b8436681a)

- Removed the main automation category's 499px height cap so other panels no longer overlap its contents; settings popouts remain unclipped.
- Time & Weather now uses a compact collapsible section, with aligned dropdowns and full selected-value tooltips.
- Moved Go To into a collapsible left-side panel above the shiny tracker. Both share a vertical layout.
- Lists unlocked towns, dungeons and routes across all regions, grouped and labeled by region. Temporarily inaccessible destinations are disabled, and instance restrictions are respected.
- Refreshes availability as progress changes; preserves selected destination where possible. Existing Focus automation may subsequently move the player again.
- Live gameplay and layout testing pending.

### Time & Weather controls

**Added** · [Module](https://github.com/FredTinkle1/PokeclickerScripts/commit/50c23245f0b9d58e4ba55567a956d956157b5fef) · [Loader](https://github.com/FredTinkle1/PokeclickerScripts/commit/61857ec83955a8f6847b6bf45fdea694ab68e290) · [Menu](https://github.com/FredTinkle1/PokeclickerScripts/commit/e42573e6d03c6003eb072cddde18f6b06fb887e6)

- Adds independent persistent hour (00–23) and weather dropdowns below Auto Purify, with real-time/default options and a reset button.
- Weather choices come from the game enum; a forced weather applies across all regions.
- Hooks the game's clock tick and weather generation without altering the system clock or global Date constructor.
- Defaults leave native game behavior unchanged. Compatibility guards skip the feature if required APIs are missing.
- Approach references the GPL-3.0 Simple Time Changer and Simple Weather Changer scripts in [YggdrasziI/Pokeclicker-Scripts](https://github.com/YggdrasziI/Pokeclicker-Scripts), with original credits retained.
- API approach checked against existing scripts; direct verification against the exact v0.10.26 game source and live testing remain pending.

### Dedicated farming Oak Item loadout

**Added** · [Farm](https://github.com/FredTinkle1/PokeclickerScripts/commit/72821af4a3f3fa802142b77054ffa7a76eaca846) · [Oak Item utility](https://github.com/FredTinkle1/PokeclickerScripts/commit/1110d80fd5fbb61a803db45a9d55a79f0e6cf98e)

- Persistent, optional, off-by-default farming loadout prioritizes Sprayduck, Sprinklotad and Squirtbottle while auto farming runs.
- Shared loadout helper preserves farming priority during Focus loadout changes; unlocked slots and mutation requirements/forbidden items are respected. Spare slots may hold other Oak Items.
- Avoids re-equipping unchanged loadouts. Boost Mulch applications continue using live game growth and mulch duration multipliers on each farming cycle, including level changes. Already-applied mulch cannot be resized without removing it.
- Live game testing pending.

### Boost Mulch for farming

**Added** · [Farm](https://github.com/FredTinkle1/PokeclickerScripts/commit/f46b6ba326f6efade221dce359cd07defb9b0e11)

- Optional persistent, off-by-default Boost Mulch setting for ordinary and manual-target berry production.
- Uses current Sprayduck, plot aura, Boost Mulch growth and Sprinklotad duration multipliers; applies whole units from inventory with five seconds of estimated unboosted growth reserved before ripening.
- Skips already-mulched, protected, empty and ripe plots; skips mutation and special planting patterns to avoid disrupting timing.
- Does not remove mulch or spend mulch shovels. Changing growth auras or Oak Item bonuses after application may alter actual expiration timing.
- Native API checked against v0.10.26 source; live testing pending.

### Auto Purify tooltip

**Changed** · [Purify](https://github.com/FredTinkle1/PokeclickerScripts/commit/4cf2c428deb07b7b9d1e17a3568b16f43b3d4b2f)

- Removed the redundant "Independent of Auto Shop." description; behavior unchanged.

### Standalone Auto Purify

**Added** · [Module](https://github.com/FredTinkle1/PokeclickerScripts/commit/9618b6b21cbbcad3b814023de4469e8a6d20f665) · [Loader](https://github.com/FredTinkle1/PokeclickerScripts/commit/d3ee270c0fa2d90b62de5b4409fcaef3074c6210) · [Menu integration](https://github.com/FredTinkle1/PokeclickerScripts/commit/52fa2cf54b9769a28981eb193b15f038075ae1ce)

- Added a separate Auto Purify toggle immediately below Auto Shop and above Auto Upgrade.
- Disabled by default; persistent setting independent of shopping and focus.
- Uses the native Purify Chamber unlock and flow checks every two seconds, retaining a valid current selection and automatically selecting the next unpurified Shadow Pokémon.
- Does not move the player or change battle, shop or focus settings. Waits for future Shadow Pokémon when none remain.
- Verified API against PokéClicker v0.10.26 source; live game testing pending.

### Achievement region selection
**Added** · [89b77cd](https://github.com/FredTinkle1/PokeclickerScripts/commit/89b77cdcf21651bc2a8a9691fbe4a95eacf82638) · `src/lib/Focus/Achievements.js`

- Added persistent individual region/category checkboxes to Focus → Advanced Settings → Achievements, with Select all and Clear all.
- All regions are enabled by default. Targets are filtered by selected regions and retain the existing region ordering and achievement type/quantity priorities.
- Region changes trigger target reselection; active dungeon runs are intended to finish before retargeting.
- Special categories (e.g. Sevii Islands, Orre, Magikarp Jump) can be selected independently when present.
- Stops focus when no eligible, accessible achievements remain in selected regions.

### Shiny tracker layout fix
**Fixed** · [2806ffc](https://github.com/FredTinkle1/PokeclickerScripts/commit/2806ffc9d7328c5fdaa4b0f65d72f6721c46f199) · `src/lib/Focus.js`

- Moved the shiny tracker out of the right-side automation menu into a fixed, collapsible panel on the far left.
- Prevents the tracker from expanding the automation menu's layout and separates it from advanced-settings popouts.
- Added a 240px panel, scrollable list, better name/status wrapping and region-title deduplication.

### Loader diagnostics and cache busting
**Fixed / Changed** · [3d3207d](https://github.com/FredTinkle1/PokeclickerScripts/commit/3d3207dd98d8be0040270af0c0575e575f3f18fa) · `src/ComponentLoader.js`

- Added a per-session cache-busting query parameter for component requests.
- Added syntax pre-checks, component-specific download/load logs and startup error reporting.
- Preserved existing dependency loading batches.

### Global storage startup fix
**Fixed** · [58aee4e](https://github.com/FredTinkle1/PokeclickerScripts/commit/58aee4e1e6883a86e84f5afef7864cdb4800c7bc) · `src/lib/Utils/LocalStorage.js`

- Restored the missing class-closing brace from the initial global-storage edit.
- Fixed the syntax error that prevented utility and automation initialization; retained settings migration.

### Shiny hunting focus
**Added** · [493fee3](https://github.com/FredTinkle1/PokeclickerScripts/commit/493fee36f90bfaa1cd307f0ffe7530642df3b703) · `src/lib/Focus.js`

- Added Shinies to the Focus dropdown.
- Scans accessible routes in region and route-number order, skipping routes with no missing ordinary encounter shinies. Roaming encounters are excluded from completion.
- Enables Auto attack, checks shiny ownership every three seconds, advances automatically and stops focus when no eligible routes remain.
- Added route name, caught/missing list, shiny sprites and progress bar. Capture filters remain user-controlled.
- Initial inline panel was subsequently replaced by the far-left overlay above.

### Global persistent settings
**Changed** · [3598c85](https://github.com/FredTinkle1/PokeclickerScripts/commit/3598c85b3cf4349f7adcde96fe6bf200aaaa1cbd) · `src/lib/Utils/LocalStorage.js`

- Switched automation settings from save-specific keys to shared `Automation-Global-` keys.
- Migrates existing save-specific values when the global value is absent.
- Settings are shared across saves and refreshes on the same browser/site; not synced across devices.
- Initial commit had a missing closing brace, corrected in 58aee4e.

### Manual berry targeting
**Added** · [4dc4f8b](https://github.com/FredTinkle1/PokeclickerScripts/commit/4dc4f8b474d6982e3f1824291db9929c2de2fe65) · `src/lib/Farm.js`

- Added Target berry (farm / mutate) dropdown with an automatic/normal farming option.
- Manual targeting is independent of the automatic unlock toggle.
- Reuses existing mutation strategies and recursively resolves missing parent berries where supported.
- Stores the target selection, reports requirements and aims to farm the selected berry after unlocking it.

## Local Tampermonkey changes (not verified as repository commits)

- Redirected the userscript loader to FredTinkle1/PokeclickerScripts.
- Added loader cache busting and diagnostics; temporarily pinned commit 3d3207d for startup troubleshooting, then returned to master for future updates.
- Requested branding: `// @name         TINKLE AUTOMATION` for future userscript updates.

These local installation changes are documented here for completeness; they are not attributed to a source commit unless a matching committed file is verified.

## Development conventions

- Use descriptive commit titles (e.g. `feat(focus): add shiny region selection`, `fix(ui): prevent tracker overlap`).
- Keep each logical feature or fix in its own commit; include a description of behavior and relevant testing or limitations.
- Update this changelog for each user-facing change, linking the corresponding commit when available.
- Use version tags/releases for tested milestones if desired; do not rewrite published history just to rename older commits.
- Preserve upstream attribution and TINKLE AUTOMATION branding in future userscript updates.

## Verification

Historical entries were reconstructed from seven custom commit diffs and prior development discussions. They describe implemented or intended behavior, not a certification that every feature has been tested in the live game. No source code was modified as part of this changelog.

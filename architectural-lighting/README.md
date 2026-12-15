# Architectural lighting retrofit

Status: planning; initial cove experiment in progress. This is a living design and construction record, not a finalized electrical specification.

## Objective

Replace glare-heavy overhead lighting with comfortable, even illumination, primarily by reflecting light off ceilings and walls. Preserve natural wood, stone and slate and make fixtures visually subordinate to the architecture. Retain sufficient functional lighting for circulation, stairs, reading, cleaning and other tasks.

Complete one small, useful installation at a time. Use the results to refine a repeatable, serviceable lighting system rather than buying an entire house's worth of equipment upfront.

## Roadmap

| Phase | Scope | Exit criteria |
| --- | --- | --- |
| 0 — Baseline | Collect rough floor plan, zone inventory, existing cove details and constraints. | Enough information to identify the pilot and document its existing conditions. |
| 1 — Materials lab | Existing [coffer-ceiling project](../coffer-ceiling/): bench test, then first cove installation. | Real-world observations on diffusion, reflected light, dimming, white quality, controls, heat and installation effort. |
| 2 — Hallway pilot | Prototype a removable linear uplight in a long corridor; compare with existing downlights. | Approved light quality, construction cross-section, cost and electrical feasibility; verify useful floor illumination. |
| 3 — Circulation | Short corridors, entrance and stair/curtain corridor, one zone at a time. | Each zone independently commissioned and documented. |
| 4 — Living areas | Layer indirect ambient, localized and functional lighting. | Everyday and task scenes work comfortably; functional lights retained where needed. |
| 5 — Refinement | Coordinate dimming, scene transitions, nighttime operation and optional automation. | Local controls and ordinary white lighting work even without network or automation. |

Phase 0 and 1 can overlap; plan control compatibility early. Later phases are a backlog, not commitments or a fixed schedule.

## Project documents

- [Intake and existing conditions](intake.md): what to capture, when, and how to handle spatial assets.
- [Lighting design standard](design-standard.md): provisional design principles, reusable detail library, control and electrical boundaries.
- [Cove experiment](cove-experiment.md): repeatable measurement and evaluation protocol.
- [Room backlog](room-backlog.md): candidate approaches and prerequisites.
- [Installation records and decisions](templates.md): reusable project, prototype, component and as-built templates.

### Tools

Two local pages that open straight from the folder in any browser. They make no network requests and do not talk to WLED or any controller.

- [Cove sightline checker](sightline-checker.html): enter ceiling height, cove depth, lip height, strip setback and strip angle; it shows whether the strip is hidden when standing (eye at 1.6 m), seated (1.2 m) and on the stairs, the lowest lip that hides it, and where the light lands on the ceiling. Metric with an inch toggle.
- [Trial log](trial-log.html): fills in the prototype template field for field, saves to this browser only, and exports Markdown (copy or download) to paste into a record. No photos or uploads.

Run the tests for both with Node 18 or later: `sh architectural-lighting/test/run.sh` (on Node 21+ also `node --test 'architectural-lighting/test/*.test.js'`).

## Working model

Owner + design collaborator: geometry, requirements, mockups, component research and decisions. Handyman: approved mockup fabrication, millwork, mounting, drywall and paint. Qualified electrician: assess existing wiring, verify applicable code/permit requirements, approve electrical design, perform line-voltage modifications and verify completed installations. Coordinate before covering any work.

For each zone: document → propose options → mock up → evaluate → electrician review and quote → approve → install → verify → document. No irreversible demolition or purchasing at scale before approval.

## Privacy

This repository is public. Do not commit private house photographs, full floor plans, detailed scans, addresses, family images, electrical/security maps, network credentials or unredacted scene files. Keep raw assets in private storage; use opaque asset IDs and sanitized diagrams here. Do not rely on .gitignore to protect material that has already been committed.

Next: provide a rough floor plan privately, existing cove photos and measurements, and confirm the actual test-kit components against the existing coffer project plan.

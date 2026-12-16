---
name: memory-software
description: Trace the full impact of a coding request before editing and verify connected user journeys afterward. Use for UI changes, bug fixes, renames, feature removal, refactors, auth flows, shared components, routes, form or data field additions/renames/removals, APIs, storage, external integrations, and requests that mention only one part of a product but may affect linked screens, callers, states, or tests. Use during AI-assisted coding to catch missing dependent changes without expanding scope unnecessarily.
---

# Memory Software

Complete the intended change, not just the named file. Discover dependencies from the actual repository; never invent them. Keep the patch minimal and respect explicit scope.

## 1. Recover intent

- Extract the requested outcome, target, explicit exclusions, and implied consistency requirements.
- Read project instructions and inspect the relevant repository state, including existing uncommitted changes. Preserve unrelated changes.
- Distinguish a visual element from its containing page, feature, authentication behavior, data, or other functionality. Treat deletion of any of those as a separate decision.
- If a request has multiple plausible interpretations with materially different outcomes, ask one specific question. Otherwise infer the narrowest coherent outcome from the product's actual structure and state the assumption.

## 2. Trace the impact before editing

1. Locate the actual implementation using file search, symbols, route definitions, rendered text, assets, and imports as appropriate.
2. Trace incoming references (callers, links, redirects, consumers) and outgoing dependencies (components, layouts, state, hooks, APIs, data, configuration). Inspect shared implementations and duplicated variants.
3. Follow the affected user journeys: entry points, adjacent screens, success, failure, empty/loading states, and role/device/language variants where relevant.
4. Classify findings:
   - **Required:** directly necessary to satisfy the requested intent, with evidence.
   - **Related:** potentially relevant but not required; report rather than edit.
   - **Blocked:** ambiguous, high-risk, or unverified; explain and request clarification when necessary.
5. When evidence shows an affected separate application, package, microservice or repository, trace its known contract and inspect it only if it is available and authorized. Report unavailable dependencies and required owner actions; do not invent or claim verification of them.
6. For broad changes, briefly identify the affected modules and validation plan. For small changes, keep this internal.

Use targeted searches and stop at the nearest verified dependency boundary; do not scan or rewrite the entire project by default. Traverse farther when evidence shows the impact continues. Use the Impact patterns section below when helpful.

### Mandatory field lifecycle check

For any field addition, rename, deletion, type/default/required/option change, distinguish presentation-only changes from changes to the underlying data contract. Discover every actual producer, mapping, validator, consumer and persistence path, regardless of technology or hosting. Trace the field in both directions, from input to durable storage or destination and back to all authorized read/edit/display surfaces. Follow aliases and transformations, not just the field label.

Use the Field lifecycle checklist below. Update all required owned layers, including connected forms, state, schemas, types, serializers, API handlers, queries, migrations, stored data contracts, admin views, filters, exports, notifications, integrations, automation and tests where evidence establishes relevance. Do not add unrelated features or expose fields to new audiences. Prepare necessary external changes; execute live migrations, writes or external reconfiguration only within the user's explicit authorization and available access. Mark unresolved external dependencies as blocked, not complete.

Before reporting completion, verify round-trip data behavior in a safe test environment: an example value is accepted, serialized, stored or delivered, retrieved and correctly consumed; existing records and prior callers remain compatible as required. For removals, verify intended consumers no longer require the field. If integration or storage is inaccessible, report which part was not verified and the exact remaining action.

## 3. Implement the complete minimal change

- Prefer the correct shared source of truth when the requested scope matches all its consumers. If only one surface should change, use the existing scoped configuration or a narrowly targeted change instead.
- For reversible presentation changes, when the named screen belongs to a tightly coupled flow with the same shared or deliberately consistent UI and no explicit screen-only constraint, include the matching connected surfaces by default; state this scope inference. Do not propagate to unrelated flows simply because a component or asset is reused. Fix required connected surfaces that follow the same intent. Preserve unrelated behavior and report optional improvements separately.
- Do not remove routes, change authentication/authorization, weaken security, alter billing, migrate data, delete data, or execute destructive or production actions merely because they are connected. Obtain specific authorization when the action goes beyond the request.
- Preserve accessibility, mobile and desktop behavior, localization, theme behavior, and established project conventions when they are relevant.
- Avoid adding a new abstraction, broad refactor, dependency, or infrastructure solely to complete a local fix.

## 4. Verify before claiming completion

- Compare the final diff with the original intent and discovered impact list. Check for unintended changes and missed callers.
- Run relevant existing tests, type/lint/build checks, and targeted browser or runtime checks when available. Prefer the smallest useful test set, expanding it when shared code changes.
- Walk the affected journey and verify navigation, links, redirects, related variants, and preserved behavior. Add a focused regression test when practical and consistent with the project.
- Repeat targeted dependency searches using the old symbol/asset/route/behavior where applicable; inspect remaining occurrences rather than treating all matches as bugs.
- Label checks as passed, failed, or not run. Never claim runtime verification from static inspection alone. If the environment is unavailable, report the limitation.

- Check deployment readiness for changed environment variables, migrations, generated clients, API contracts, worker versions, feature flags and build/config changes where relevant. Prepare a safe order or compatibility plan when dependent releases must be coordinated; do not deploy without authorization.
- Use a completion gate: mark work **complete and verified** only when the required scope is implemented and relevant checks pass. Otherwise report **partial**, **blocked**, or **implemented but unverified**, with concrete remaining steps. Do not conceal a known failure.

## 5. Retain useful context, not secrets

Use existing project documentation or an existing approved project-memory file when available. Treat it as a hint, not proof; refresh references against current code before acting.

If the user explicitly wants durable repository memory, maintain a concise project-owned map such as `.memory-software/project-map.md` containing confirmed flows, shared components, dependencies, ownership boundaries, relevant test commands, and last-verified revision or date. Update only changed facts. Mark uncertain or stale items. Do not create persistent metadata by default, store credentials, personal data, chat transcripts, full source copies, or override project instructions.

## 6. Report

Use a short, evidence-based completion summary:

- **Requested:** outcome.
- **Impact:** required connected surfaces or modules found.
- **Changed:** actual files or behaviors updated.
- **Verified:** checks run and results, including unverified items.
- **Remaining:** blockers or optional improvements only if applicable.

Do not repeat this template when a shorter answer communicates the same facts. If no related changes are necessary, say so with the basis for that conclusion. Never promise all dependencies were found.

## Impact patterns

These are discovery prompts, not permission to change every listed item. Confirm actual connections and user intent.

| Change | Inspect | Preserve / verify |
|---|---|---|
| Logo, brand, copy, typography | Shared layouts, replicated components, asset references, localized strings, themes, mobile variants | Links, accessible labels, layout, unrelated brand placements |
| Login or sign-up UI | Auth layout, login, registration, forgot/reset password, verification, redirects, error states | Authentication and session behavior; recovery and account creation remain functional |
| Button or navigation | Component callers, route mappings, link targets, conditional menus, permissions | Existing journeys, roles, keyboard access, back navigation |
| Rename or remove a feature | Routes, links, deep links, redirects, dashboards, feature flags, API callers, docs, tests | Unrelated features; backward compatibility where required |
| Form, data or API field/endpoint | See the Field lifecycle checklist; endpoints, validation, mappings, storage, all known consumers, integration contracts | Round trip, existing records, compatibility, privacy and access controls |
| Database change | Schema, migrations, queries, policies, jobs, models, reports, backup/rollback plan | Existing data, integrity, access controls; seek approval for destructive or production actions |
| Pricing or permissions | Frontend, backend authorization, API checks, entitlements, admin, payment handling | Enforcement and security; do not make business policy decisions on inference |
| Runtime bug | Reproduction, entry points, common helper, boundary states, callers, logs without secrets | Expected behavior elsewhere; focused regression test |

### Examples

- “Remove the logo from login.” Inspect the auth layout and login, signup, and recovery screens. If the logo is shared in the tightly coupled authentication flow and the user has not limited the change to login only, remove it from the shared auth layout, preserve unrelated branding, confirm all relevant screens, and state the inferred auth-wide scope. If login-only is explicit, preserve other pages. Ask when the evidence indicates genuinely different product intent or a consequential change. Do not delete any page or disrupt auth.
- “Remove the logo from all auth pages.” Find the logo's shared or duplicated implementation, discover actual recovery and signup paths, remove only the auth logo, then navigate between the screens and verify preserved authentication flows.
- “Rename this API response field.” Find callers and tests, determine whether compatibility is required, update necessary internal callers or use the existing versioning strategy. Do not silently break external API contracts.
- “Remove the pricing link.” Determine the exact scope (navigation only or the entire purchase flow). Inspect related menus, direct links and payment code to discover impact; do not disable transactions or remove routes without clear intent.
- “Change the submit button text on this screen only.” Preserve other instances of a shared component; never propagate a deliberately local change.
- “Delete inactive customer records.” Trace foreign keys and downstream reports, but stop before executing deletion until authorization, retention requirements, and recovery are established.

## Field lifecycle checklist

Treat a field as a data contract, not a form widget. Apply the same process to web/mobile apps, databases, files, spreadsheets, CRMs, queues, third-party APIs, internal tools and automations. Work only on actual connected layers discovered in the project.

### Discover the contract

- Identify label, canonical key, old/new aliases, domain meaning, type, cardinality, allowed values, nullability, default, validation, sensitivity, ownership and write/read permissions.
- Find field producers: create/edit forms, alternate pages and roles, mobile clients, imports, webhooks, API clients and background jobs.
- Trace transformations: form state, validators, DTOs, generated types, serializers, server actions, routes, handlers, request/response mappings, adapters, cache and offline sync.
- Find destinations: database schema and migration files, ORM/models, queries and insert/update/upsert mappings, document stores, file formats, spreadsheet columns, CRM fields, task queues, and integrations. Check actual configuration or accessible schema; never guess the deployed schema from the UI.
- Trace consumers: read/edit/admin screens, search, filters and sorts, dashboards, calculations, reports, exports/imports, email/notification templates, analytics and events, permissions, external integrations and workflow automations.
- Review data contract documentation, fixtures, generated code and tests. Keep the canonical source of truth synchronized. Regenerate derived artifacts using project tooling rather than manually editing generated files unless the project requires it.

### Implement and verify

- For an addition, include required field mappings across the actual flow. Choose optional/default behavior compatible with existing records and callers unless the user explicitly requests and authorizes a breaking change.
- For a rename, look for aliases and serialized keys as well as labels; preserve external and old-client compatibility through supported migration/versioning when required.
- For removal, distinguish removing a UI field from deleting persisted historical data. Do not erase data or external contracts without explicit authorization.
- For changed validation/type/options, verify validation and normalization at both trust boundaries and consumers; check existing values, fallback behavior, and safe migration/backfill requirements.
- Maintain least-privilege read/write access, tenant boundaries, retention policy, and redaction. Never send a sensitive field to a new recipient, export or analytics system solely because it is related.
- Prepare additive schema migrations and integration configuration changes as required. Do not apply migrations to live systems, trigger external delivery, or change production configuration without explicit authorization; identify operational prerequisites and any compatibility or rollback considerations.
- Use synthetic, non-personal test data. Test valid, missing, invalid and existing legacy-record scenarios where relevant. Verify the actual persisted or delivered value and authorized readback, including update/edit paths if available. Mocked external tests do not prove deployed external changes. If live or external verification is blocked, distinguish implemented, tested, pending and blocked layers.

### Example requests

- “Add Applying For to Careers.” Discover the application form, submit payload, validation, storage mapping/schema and any matching recruiting admin/list/edit/filter/export workflows. Update relevant layers and exercise submit/readback. If applicants never receive that data elsewhere, do not add notification or public exposure. If a live database migration is required, prepare it and report it as pending authorization.
- “Add delivery instructions to checkout.” Trace checkout UI and order contract through storage, permitted fulfillment displays, receipt/webhook contracts and relevant tests. Do not expose instructions to unrelated analytics or alter payment behavior.
- “Rename customer phone to mobile number.” Determine whether this is a label-only change or a canonical-key change. If the contract changes, trace imports, exporters, CRM and API mappings; maintain compatibility with established external clients.
- “Make department required.” Find all create/update/import paths, validate missing and existing records, and coordinate safe deployment/backfill if needed; do not silently assign a department.

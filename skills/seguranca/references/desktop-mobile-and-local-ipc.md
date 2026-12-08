# Desktop, mobile and local IPC

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read only for desktop or mobile apps, privileged helpers, updaters, local daemons, webview hosts, deep-link handlers, native-messaging hosts and local IPC. State the attacker's starting capability: another app, another OS user, a sandboxed process, a downloaded document, remote web content. Browser-side webview behavior is in `client-side.md`; update authenticity in `supply-chain-and-release.md`. For a PWA see `mobile-pwa`.

## Discipline
- Establish the realistic attacker. Harming your own account with your own authority is not a boundary violation.
- Paths, process names, bundle ids and sender fields are not peer authentication; use OS peer credentials, code identity, capability handles or protected channel state.
- A native bridge or helper must authorize each operation and the final resource after parsing; a trusted UI does not make arguments trusted.
- OS sandbox, signing, entitlements, permissions, keychain ACLs and exported-component policy are real controls when visible.
- Signing, manifest merge, OS version, device policy or installer ACL not observable means `needs_validation`.

## Deep links and handoffs
- **Custom scheme ambiguity:** another app or page invoking a route that changes state, imports data, completes sign-in or picks an account without a current session and one-time callback binding; check URI normalization, duplicate parameters, exported handlers, replayed links.
- **App and account handoff:** OAuth, SSO, magic-link, invite, pairing or payment callbacks returning to the wrong app, profile, tenant or pending transaction; bind state to the initiating app, session, account, provider, operation and expiry.
- **File-open and intents:** file associations, share intents, drag and drop, clipboard, notification actions or open-file events triggering privileged work without checking content type, sender and user intent.

## Webviews and native bridges
- **Origin to bridge:** remote frames reaching a bridge meant for packaged content; validate the origin at call time and after every navigation, redirect, subframe, popup and error page. Prefix checks and first-load checks are not enough.
- **Over-broad bridge:** generic methods letting web content pick files, commands, credentials or system actions; use method allow-lists, normalized arguments, user and tenant authority, confirmation for sensitive actions.
- **File and universal access:** remote content reading local files or privileged schemes through file access, universal access, mixed content, debug interfaces or custom protocol handlers.

## Local IPC and exported components
- **Peer authentication:** Unix sockets, named pipes, XPC, Binder, D-Bus, native messaging, loopback listeners accepting any peer without OS credential or code-identity checks.
- **Claimed principal versus channel:** an authenticated channel for one app or user while request fields select another user or tenant; bind methods to the peer credential.
- **Exported components:** a mobile service, activity, receiver or provider that is externally callable and does an internal operation; read the final merged manifest, permissions and path grants.
- **Lifecycle:** predictable request ids, reused handles, stale channels, inherited descriptors, world-writable socket paths and restart behavior that let one peer answer or reuse another's operation.

## Privileged helpers and local files
- **Confused deputy:** a low-privilege caller selecting a privileged command, file, user or system setting; the helper must validate normalized arguments on its own (sudo, polkit, UAC, XPC helper rules).
- **Install, update, repair paths:** a privileged installer reading manifests, scripts, symlinks or repair state that a lower-trust actor can write after authorization; bind authorization to immutable content and safe destinations.
- **File races:** check-then-use on paths with replacement, symlinks or mounts; use descriptor-relative operations and verify final ownership.
- **Local secrets:** keychain items, token files, backups, logs, clipboard, notification previews readable by another app, profile or user. Plaintext readable only by the same intended OS account is not automatically a vulnerability.

## Application state and device lifecycle
- **Account switch, logout, restore:** cached data, background tasks, widgets, notifications, local databases, webview storage or biometric approvals surviving logout or account change; check backup, restore and multi-profile behavior.
- **Pending actions and presence:** notifications, widgets, shortcuts, share sheets or deferred operations that authorize a different action than shown, run after expiry or use another profile's pending state; bind confirmation to the action, resource, account and foreground state.

## Universal moves
- List every process, component, local endpoint, URI scheme, file association, webview origin and helper with its OS identity, runtime privilege, caller and callable operation.
- Read final packaging inputs (merged manifest, entitlements, installer rules, native-messaging registration, protocol handlers, ACL creation); source declarations can be overwritten later.
- Validate with dummy profiles on an isolated machine or emulator; never touch other users' apps, credentials or production services.

## Validation rules
1. Name the attacker's starting capability, the principal crossed, the entry channel, the accepted argument or state and the unauthorized result.
2. Confirm the OS sandbox, peer credential, signing, entitlement, permission, consent and installer controls that apply.
3. Webview bridges: cite both the origin control and the privileged native sink. IPC: cite peer authentication and per-resource authorization. Helpers: verify the final normalized destination.
4. Keep tests bounded, with dummy data; stop at the boundary result.
5. `confirmed` only with a full source and local evidence chain.

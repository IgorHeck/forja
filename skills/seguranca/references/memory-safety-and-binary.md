# Memory safety, binary and kernel

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read only when the target handles untrusted bytes in a memory-unsafe or privileged context: C, C++, Objective-C, Rust `unsafe`, FFI and native Node addons, kernel modules, drivers, parsers and decoders, network daemons, firmware, loaders, runtimes and JITs. A pure TypeScript SaaS rarely needs this; it matters for native dependencies (image, PDF or crypto libraries) and Docker base images. Protocol authorization is in `protocols-rpc-and-messaging.md`.

## Discipline
- Re-derive every bound and lifetime from attacker-controlled input and all callers; test the worst accepted case, not a typical sample.
- A panic, sanitizer report or crash proves a defect only when a realistic untrusted input reaches it. Do not claim memory corruption, code execution or shared availability impact from a label alone.
- Validate in a local harness with sanitizers, deterministic concurrency tests, existing fuzz targets and debugger classification. Stop once the violated invariant and observable impact are shown; do not develop post-corruption techniques.
- Assembly, JIT code, custom allocators and foreign libraries can escape sanitizer coverage; note which instructions are instrumented.
- Unknown ABI, allocator, architecture, feature or reachability facts mean `needs_validation`.

## Bounds, integers, representation
- **Out-of-bounds read or write:** a length, offset, index or terminator reaching a fixed or sized buffer without a check that matches the real capacity.
- **Integer problems:** overflow, underflow, truncation and signedness errors in size calculations, especially when the result is used for allocation or copying.
- **Unit and pointer-depth confusion:** bytes versus elements, characters versus code points, pointer-to-pointer mistakes.
- **Uninitialized data:** partially filled structures or buffers copied out or used in decisions.

## Lifetimes and concurrency
- **Use-after-free and double free**, stale views over buffers that were resized or released.
- **Type confusion** and invalid downcasts.
- **Reference-count and ownership races;** shared-state races and check-then-use gaps.
- **Lock order, deadlock, starvation** reachable from untrusted input.

## FFI and ABI
- **Pointer-length and ownership contract mismatch:** caller and callee disagree on who allocates, frees or pins a buffer, how long a pointer stays valid, or whether a length counts bytes or elements. Trace both sides of each binding (Node-API addons, WASM glue, generated wrappers).
- **Layout and enum disagreement:** struct layout, packing, alignment, endianness, integer width, enum or calling convention differing by architecture or build flag.
- **Unwind and thread affinity:** exceptions or panics crossing an ABI that forbids it, callbacks after teardown, thread-bound APIs used from the wrong thread.

## Binary loading and runtimes
- **Search-order trust:** privileged processes loading libraries, plugins or helpers from paths a lower-trust user can write, or resolving bare names through an attacker-influenced working directory or environment.
- **Missing identity binding:** verifying one file while mapping another (path races, architecture slices, embedded resources).
- **Malformed metadata:** offsets, counts, sections, relocations, symbols or bytecode trusted before range and overlap checks; test with bounded fixtures under sanitizers.
- **JIT consistency:** validator, interpreter, optimizer and generated code disagreeing on types, bounds or lifetime; diff optimized and unoptimized runs.
- **Unload and teardown:** live callbacks, threads or views surviving module unload or runtime reset; failed-load cleanup deserves as much review as startup.

## Kernel and privileged interfaces
- **User-copy bounds:** a syscall or driver that derives a trusted fact from user memory and then reads the same mutable address again; copy once, or revalidate.
- **Object lifecycle and dispatch:** unbalanced retain and release, unchecked selector or table indexes, duplicated compatibility paths missing a guard.
- **Under-authorized powerful interfaces:** device nodes, admin sockets or helpers that validate shape but not the caller's authority over the resource.

## Universal moves
- Audit fixes and duplicate paths for the same source-to-sink shape; a check in one caller, architecture or compatibility path does not protect its siblings.
- Build a table for every parser or FFI boundary: accepted length and type, checked representation, allocation owner, consumer, thread, teardown. Most native findings are one disagreement in that table.
- Use existing corpora and small generated boundary fixtures; save exact sanitizer output and the triggering input property; avoid heavy resource use and live targets.

## Validation rules
1. Establish a realistic untrusted entry and the exact operation that violates a bounds, type, lifetime, ABI, concurrency, loader or authority invariant.
2. Classify the observed effect (invalid read, invalid write, stale alias, wrong object, uninitialized output, unauthorized image load, deadlock, safe termination); never claim more than observed.
3. Run the narrowest harness, test, sanitizer or fuzzer that reproduces it; check that the sanitizer covers the faulting operation and record architecture and build.
4. Concurrency: deterministic schedule or sanitizer trace. Loading: prove checked identity differs from mapped identity and name the lower-trust writer.
5. `confirmed` only with exact input, source trace and observed result.

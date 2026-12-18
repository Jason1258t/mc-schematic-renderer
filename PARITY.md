# Renderer acceptance (#872–874, #930)

Checks verified before the first candidate:
- Deterministic generated NBT, full 3 blocks / 14 faces; cut at Y=0 gives 2 / 10. Separate fixture exercises v1 tuple/pm, isolated sources, explicit tint and Create hook.
- Real headless old_brick_factory.nbt (TFC catalogue g8nZvk76Bxg3Jgn2zgC8; SHA256 9946473028f0eefa1bdbbd4eaada3f7a8a4c1bf9fa24df3b75d90cbde99c5b27). Both engines byte-match positions, indices, UVs at full, Y=0 and Y=10 using the same actual model JSON (legacy engine fed m tuples converted to objects and pm mapped to parts). Counts: 8933/35385, 372/1616, 4660/18834 (blocks/faces). The unadapted legacy reader skips canonical model geometry and has 31738 full faces; that is not the parity baseline.
- Chromium WebGL on synthetic NBT: real canvas, both layer states, no runtime/resize errors, canvas removed on unmount.
- Real fixtures and generated Minecraft model/texture data are excluded from npm. Browser smoke uses only generated NBT; it is not acceptance of the missing real cases.

Remaining inputs and gating:
1. Retrieve the exact ore2dust_compact and cargoairshipforsamb1y source files under #930, or record owner approval of documented substitutes before treating that ticket's original DoD as met. Catalogue/Git/local/public exact-name lookup has not yielded them. Run rendered full/cut with expected geometry, texturing, mod-part mapping and compare original to package. Record hashes/camera and screenshots without committing asset bytes.
2. First site integration is opt-in, only the existing 3D viewport goes through the package; compare original UI and canary with the same fixture in the existing editor. Keep 2D layer editor, library and previews unchanged. A fallback/rollback is the canary build flag off. Separate later cleanup only with visual parity evidence.
3. npm publishing is owner-controlled. This repository's draft is not proof of registry publication. Once approved, publish exactly the checked tarball and verify registry hash before pinning the site lock. Do not copy fixture files, auth material or local lock paths into a public package.

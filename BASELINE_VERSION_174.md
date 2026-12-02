# HOMBRE DEL PROCESO — Baseline version 174

- Cloudflare Worker: hdp-mvp-preview
- Active Cloudflare version at capture: 174
- Captured: 2026-12-02
- GitHub repository: anunezg103/hombre-del-proceso-app
- Baseline branch: baseline/cloudflare-v174-2026-12-02
- Worker entrypoint: worker.js
- GitHub blob SHA: d7bcdc1f8e05236894899dfc7c252a22fd18e81d
- Source length: 322539 characters
- Independent source fingerprint (FNV-1a + rolling checksum): 1465208659 / 3242859106
- Verification: Cloudflare Worker script source and GitHub main/branch worker.js matched in length and both fingerprints at capture time.
- Safety: this branch is the recovery reference. Do not deploy changes from it directly; develop in a separate feature branch and verify diffs first.

## Scope observed in this baseline

- Guardian rendering and progression functions exist in worker.js.
- Guardian scene has five stage labels and visual stage styling.
- The guardian 3D module exposes window.hdpJaguar3D.setStage().
- The sanctuary panel contains three named markers: Nido, Roca, Luz.
- Do not claim five fully implemented sanctuaries based on this source alone.
- The visual stage code changes scale/filter; verify model geometry and animation before describing true anatomical evolution.

## Next development gate

Audit the existing guardian 3D module, mission XP/level progression, sanctuary unlock conditions, and Android rendering. Only then implement improvements in a separate branch.

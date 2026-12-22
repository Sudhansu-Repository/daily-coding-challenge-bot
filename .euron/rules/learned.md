<!-- Written by Euron Code after each task. It is rewritten automatically: put your own rules in
     another file in .euron/rules/. -->

# Learned in this project

- Tests: `cd packages/backend && npm test 2>&1 | tail -20` works here (passed 1x, last 2026-12-16). Use it to verify changes.
- Tests: `npm run build 2>&1 | tail -3 && npm test 2>&1 | tail -8 && git add -A && git commit -q -m "docs: readme in reference st…` works here (passed 1x, last 2026-12-16). Use it to verify changes.
- Lint / type check: `cd packages/frontend && npx tsc -b 2>&1 | head -20; cd ../..` works here (passed 1x, last 2026-12-16). Use it to verify changes.
- Build: `npm run build --workspace packages/backend && echo BUILD_OK` works here (passed 2x, last 2026-12-16). Use it to verify changes.
- Build: `curl -s localhost:3001/health && echo && curl -s localhost:3001/api/today | head -c 120 && echo && npm run build --work…` works here (passed 1x, last 2026-12-16). Use it to verify changes.

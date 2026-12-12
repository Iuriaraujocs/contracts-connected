# Pull Request

- Title: US 0020: Success page after downloading the generated Word file
- URL: https://github.com/Iuriaraujocs/contracts-connected/pull/16
- Branch: feature/0020-success-after-download
- Base: main
- Commit: 6199424 (#0020 - Add success page after Word download with 10-second redirect)

## Summary
Approved Solution 1 (amended): downloads first, then a success page at /contracts/success with the exact confirmation phrase, highlighted 10→0 countdown and "Go now" button; at zero opens Set up a template (/templates); empty required field keeps download unavailable (US0018 behavior reused).

## Spec
- Solution 1 amended in `spec.md`/`plan.md` (`.ai/specs/contracts-connected/user-stories/US0020-success-after-download/`)
- Manual-QA fixes (no scroll flash on download, templates/ready-inspired layout, 10s + Go now) recorded in `changes.md`

## Test plan
- [ ] Automated tests/lint/build NOT run in delivery (human instruction); Vitest specs were written/updated but not executed locally — first execution is CI.
- [x] Manual QA accepted by the human on the main checkout (download file checked, phrase + 10→0 countdown observed, destination /templates, empty field blocks everything, direct /contracts/success access redirects).

## Risks
Low per spec; note tests not executed locally.

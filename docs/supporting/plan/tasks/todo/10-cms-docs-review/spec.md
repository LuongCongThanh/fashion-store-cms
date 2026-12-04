# Rà soát và đồng bộ tài liệu CMS

Status: needs-triage

## Problem Statement

Người phát triển CMS cần dựa vào tài liệu để hiểu quy ước hiện hành, trạng thái công việc và bằng chứng tích hợp. Hiện một số tài liệu có thể khiến người đọc hiểu sai: issue còn ghi blocker CMS đã hoàn tất, tracker không phản ánh đúng `Status:` của issue, lịch Phase trộn việc đã xong với việc đang mở, research trước migration trông như hướng dẫn hiện hành, và tài liệu chính thống có thể chứa mô tả triển khai đã cũ. Lần kiểm tra tại commit `bafc564` còn ghi nhận 30 liên kết hỏng.

## Solution

Rà từng nội dung liên quan trong `cms/docs`, xác minh nhận định bằng issue, Contract Version, source/config và ADR tương ứng, rồi đồng bộ tracker, tài liệu chính thống và nhãn snapshot research. Sửa hoặc ghi nhận mọi liên kết hỏng có bằng chứng đích; không biến kế hoạch thiết kế hay lịch sử thành policy hiện hành.

## User Stories

1. As a CMS developer, I want tracker summaries to match each issue's `Status:`, so that I can identify the work that is actually open.
2. As a CMS developer, I want completed CMS migration blockers removed from API integration issues, so that I do not wait for work that has already shipped.
3. As a CMS developer, I want unresolved Backend and Contract blockers preserved with evidence, so that removing stale blockers does not imply the APIs are ready.
4. As a CMS developer, I want the COD acceptance issue to be checked against Backend Ticket 53 and the Contract Version that contains Staff order operations, so that its dependency reflects the actual API capability.
5. As a CMS developer, I want the inventory acceptance issue checked operation-by-operation against a published Contract Version, so that missing stock-list or inventory-history APIs remain explicit blockers.
6. As a CMS developer, I want dependent issues to retain their internal `Blocked by:` relationship while the prerequisite is open, so that cross-repository blocker cleanup does not erase in-repository dependencies.
7. As a CMS developer, I want tracker Phase sections to distinguish historical sequencing from current open work, so that completed Work Items are not mistaken for future tasks.
8. As a CMS developer, I want canonical architecture and testing guidance to describe the verified current source, so that I can follow the repository's implemented conventions.
9. As a CMS developer, I want ADR acceptance dates and original decisions preserved while implementation status is corrected, so that the rationale remains historically accurate.
10. As a CMS developer, I want research documents and their child pages to identify themselves as dated snapshots, so that proposals for the pre-migration tree are not mistaken for current policy.
11. As a CMS developer, I want snapshot pages to link to current ADRs and canonical guidance, so that I can move from historical context to the current source of truth.
12. As a CMS developer, I want terminology and implementation claims in canonical documentation checked against the glossary, design contract, contribution rules, source and configuration, so that documentation remains consistent across entry points.
13. As a CMS developer, I want broken Markdown links and anchors checked against the current CMS, Backend and Storefront documentation trees, so that navigation works in the workspace.
14. As a CMS developer, I want unresolved link destinations and reasons reported explicitly, so that a link is not silently discarded when its equivalent cannot be identified.
15. As a CMS developer, I want the final documentation check to pass, so that broken relative links and anchors are not reintroduced.
16. As a maintainer, I want long documents and archived effort locations left unchanged in this review, so that this work stays focused on correctness and status reconciliation.
17. As a maintainer, I want the review to avoid source and configuration changes, so that documentation reconciliation does not silently expand into application implementation.

## Implementation Decisions

- Treat each issue's `Status:` as the source of truth; tracker tables and counts summarize those statuses.
- Verify every blocker before changing it. Remove a CMS blocker only when its referenced CMS work is confirmed complete. Keep unresolved Backend/Contract blockers, and add a Backend blocker when evidence shows a required operation is not yet available.
- For COD acceptance, verify Backend Ticket 53 and the published Contract Version for Staff COD operations before clearing those dependencies.
- For inventory acceptance, compare every acceptance criterion with the published Contract Version. Keep blockers for missing stock-list or inventory-history operations; a published version alone is not sufficient evidence.
- Preserve `Blocked by: 02` for dependent API issues while issue 02 remains open. Removing a cross-repository blocker does not change an issue's `Status:`.
- Keep ADR decision dates, alternatives and rationale intact. Correct only demonstrably stale implementation/status claims.
- Mark the architecture research and all relevant child pages as dated snapshots. Link each snapshot to the accepted ADRs and current canonical guidance; do not promote research proposals into policy.
- Reconcile the current tracker with statuses in specs and issues. Keep completed work in its existing directory and distinguish historical Phase sequencing from the current plan.
- Record the CMS commit used for the audit and verify cross-repository evidence from the Backend and Storefront documentation trees.
- Do not split documents over 180 lines, move effort/archive folders, or modify application source/configuration in this effort.

## Testing Decisions

- Prefer the existing documentation-check seam: `npm run docs:check` validates relative Markdown links and heading anchors across the CMS docs. Run it before changes to capture the baseline and after changes; the final run must pass.
- For cross-repository links, run the check in the workspace where Backend and Storefront directories are available, and inspect any remaining reported link against those current documentation trees.
- Verify tracker behavior through externally visible documentation outcomes: every blocker has a cited completion/API basis, each open issue remains in the current plan, and summary counts/statuses agree with issue files.
- Run `git diff --check -- docs GLOSSARY.md DESIGN.md CONTRIBUTING.md` and inspect whitespace in newly created files.
- Do not add code tests or new test infrastructure; this effort changes documentation only.
- Prior art is the repository's existing `docs:check` script and the documentation handoff checklist in the canonical documentation conventions.

## Out of Scope

- Splitting or shortening documents that exceed 180 lines.
- Moving efforts, initiatives, research or archive material between directories.
- Changing source code, application configuration or API behavior.
- Implementing the open MVP API integration Work Items.
- Changing issue `Status:` to `ready-for-agent` as a consequence of blocker cleanup; only evidence and tracker accuracy are in scope.
- Creating commits, pull requests or pushing branches.

## Further Notes

- The working plan and initial evidence inventory are recorded in [the review plan](plan.md). Revalidate all findings against the CMS commit used when implementation begins.
- The plan notes 30 broken links at baseline commit `bafc564`; confirm this baseline by running the documentation checker before editing rather than assuming all findings still apply.
- Implementation triage uses the existing local Markdown tracker vocabulary. The implementation issue is marked `ready-for-agent`; the effort spec remains `needs-triage` until tracker conventions or a maintainer's workflow changes it.

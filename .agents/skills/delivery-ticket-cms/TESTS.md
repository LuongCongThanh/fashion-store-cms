# Tests

Write tests so spec review has nothing to add:

- **One test per AC branch.** Success, validation and error each get a test that asserts what the user sees; an assertion like `> 0` or a bare truthy check proves nothing. Keep the AC ↔ test table in step with the tests.
- **Locate like a user.** Role and accessible name, chosen after reading the accessibility tree (a Playwright snapshot), never an internal selector. A confirm runs through the real `useConfirm` dialog: click inside `[role="dialog"]`, as `src/modules/products/ProductEditView.spec.ts` does.
- **A test already green on `HEAD`** proves the fix only by going red when you revert the part it guards; do that instead of red-first.
- **Fixtures** build DTOs through the mapper's exports: lint bans Generated API imports in tests.
- **Web Storage in E2E** is read key by key, `Object.keys(store).map((key) => store.getItem(key))`, as `e2e/Auth.spec.ts` does: spreading a `Storage` fails lint (`no-misused-spread`).

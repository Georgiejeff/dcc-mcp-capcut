# YSL CapCut Web Bridge

Chrome Manifest V3 prototype for a future ChatGPT-to-CapCut-Web workflow.

## Current milestone: inspect + approved UI actions (v0.2.0)

The extension can:
- Detect and inspect an active CapCut Web tab.
- Report visible buttons and editable fields.
- Preview an action expressed as JSON.
- After a separate user approval click, click one uniquely matching visible button by exact label, or fill one uniquely matching visible field by exact placeholder/accessible label.

Example click:
```json
{ "type": "click", "label": "Add text" }
```

Example fill:
```json
{ "type": "fill", "label": "Search", "value": "my footage" }
```

The extension intentionally blocks button labels associated with destructive, publishing, sharing, payment, export, or submission actions. It does not edit timelines, import media, add captions, render projects, or communicate with ChatGPT yet. CapCut Web's interface can change; exact labels may not match, and actions may fail safely if the target is missing or ambiguous.

## Install for development

1. Use desktop Google Chrome. Standard Chrome on Android does not support this extension installation workflow.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked**.
5. Select `integrations/capcut-web/chrome-extension`.
6. Open CapCut Web, click the extension icon, then **Inspect CapCut tab**.
7. Review the visible controls. Enter a JSON action, select **Preview action**, inspect the preview, then select **Approve & apply action** only if correct.

## Security and current limitations

- No remote server, account credentials, or ChatGPT connection is configured.
- No project media or account data is intentionally collected.
- All actions are initiated locally from the extension popup and require a separate approval click.
- The extension uses visible DOM controls and exact labels; it does not call undocumented CapCut APIs.
- Before remote ChatGPT connectivity, implement an authenticated command relay, strict command validation, explicit per-action approval, and a tested allowlist.

## Next milestones

1. Test the extension against the current CapCut Web editor and document the observed UI labels.
2. Add specific editing workflows only after validating them on a test project.
3. Add a secure command relay for ChatGPT where supported by the user's ChatGPT client and plan.
4. Add preview/confirmation for every project-changing operation.

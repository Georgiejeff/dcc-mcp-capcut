# YSL CapCut Web Bridge

A Chrome Manifest V3 extension prototype for a future ChatGPT-to-CapCut-Web workflow.

## Current milestone: browser inspection

The extension can:
- Detect whether the active tab is on CapCut Web.
- Relay a read-only inspection request into the CapCut page.
- Report visible buttons and editable fields for compatibility analysis.

It does **not** yet edit timelines, import media, add captions, render projects, or communicate with ChatGPT. Those features require verified CapCut Web UI workflows and a separately hosted, authenticated command service. This extension deliberately does not guess undocumented CapCut selectors or silently modify projects.

## Install for development

1. Use desktop Google Chrome. Standard Chrome extensions are not supported by the regular Android Chrome app.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked**.
5. Select this folder: `integrations/capcut-web/chrome-extension`.
6. Open CapCut Web in another tab and click the extension icon.
7. Select **Inspect CapCut tab**.

## Security

- No remote server or credentials are configured.
- The prototype only inspects visible page controls.
- It does not read project media, account data, or private content.
- Before adding remote ChatGPT connectivity, implement authenticated requests, explicit user approval for edits, command validation, and an allowlist of supported operations.

## Planned milestones

1. Validate the extension against the current CapCut Web editor.
2. Map stable, user-visible editing operations and test them individually.
3. Add an authenticated local/remote command relay.
4. Connect a supported ChatGPT MCP endpoint where the user's ChatGPT plan and client support custom MCP apps.
5. Add safe edit operations with preview and confirmation before applying changes.

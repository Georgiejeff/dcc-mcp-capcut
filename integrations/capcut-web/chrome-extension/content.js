(() => {
  if (window.__YSL_CAPCUT_BRIDGE__) return;
  window.__YSL_CAPCUT_BRIDGE__ = true;

  const visible = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" &&
      rect.width > 0 && rect.height > 0;
  };
  const labelOf = (el) => (el.getAttribute("aria-label") || el.innerText || el.title || "").trim().replace(/\\s+/g, " ").slice(0, 100);

  const inspectPage = () => {
    const buttons = [...document.querySelectorAll("button,[role=button]")]
      .filter(visible).slice(0, 100)
      .map((el) => ({ label: labelOf(el), disabled: Boolean(el.disabled || el.getAttribute("aria-disabled") === "true") }))
      .filter((item) => item.label);
    const editable = [...document.querySelectorAll("input,textarea,[contenteditable=true]")]
      .filter(visible).slice(0, 30)
      .map((el) => ({ tag: el.tagName.toLowerCase(), role: el.getAttribute("role") || "",
        label: el.getAttribute("aria-label") || el.getAttribute("placeholder") || "", type: el.getAttribute("type") || "" }));
    return { ok: true, page: location.href, title: document.title, inspectedAt: new Date().toISOString(),
      buttons, editableFields: editable, note: "Page inspection only." };
  };

  const runAction = (action) => {
    if (!action || typeof action !== "object" || typeof action.label !== "string" || !action.label.trim())
      return { ok: false, error: "Action requires an exact visible control label." };
    const targetLabel = action.label.trim().toLocaleLowerCase();
    const blocked = /delete|remove|publish|export|download|share|invite|payment|purchase|subscribe|upgrade|logout|log out|discard|overwrite|replace|confirm|submit|send/i;
    if (action.type === "click") {
      if (blocked.test(action.label)) return { ok: false, error: "This potentially consequential control is blocked in the prototype." };
      const matches = [...document.querySelectorAll("button,[role=button]")].filter(visible)
        .filter(el => labelOf(el).toLocaleLowerCase() === targetLabel && !el.disabled && el.getAttribute("aria-disabled") !== "true");
      if (matches.length !== 1) return { ok: false, error: matches.length ? "Label is ambiguous; no action taken." : "No unique enabled button with that exact label was found." };
      matches[0].click();
      return { ok: true, performed: "click", label: action.label };
    }
    if (action.type === "fill") {
      if (typeof action.value !== "string") return { ok: false, error: "Fill action requires a string value." };
      const matches = [...document.querySelectorAll("input,textarea,[contenteditable=true]")].filter(visible)
        .filter(el => (el.getAttribute("aria-label") || el.getAttribute("placeholder") || "").trim().toLocaleLowerCase() === targetLabel);
      if (matches.length !== 1) return { ok: false, error: matches.length ? "Field label is ambiguous; no action taken." : "No unique visible field with that exact label was found." };
      const el = matches[0];
      if (el.isContentEditable) { el.textContent = action.value; el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: action.value })); }
      else {
        const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set;
        if (setter) setter.call(el, action.value); else el.value = action.value;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return { ok: true, performed: "fill", label: action.label };
    }
    return { ok: false, error: "Supported actions are click and fill only." };
  };

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "YSL_INSPECT_PAGE") sendResponse(inspectPage());
    if (message?.type === "YSL_RUN_ACTION") sendResponse(runAction(message.action));
  });
})();
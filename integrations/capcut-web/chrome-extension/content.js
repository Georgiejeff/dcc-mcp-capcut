(() => {
  if (window.__YSL_CAPCUT_BRIDGE__) return;
  window.__YSL_CAPCUT_BRIDGE__ = true;

  const visible = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" &&
      rect.width > 0 && rect.height > 0;
  };

  const inspectPage = () => {
    const buttons = [...document.querySelectorAll("button,[role=button]")]
      .filter(visible)
      .slice(0, 100)
      .map((el) => ({
        label: (el.getAttribute("aria-label") || el.innerText || el.title || "").trim().slice(0, 100),
        disabled: Boolean(el.disabled || el.getAttribute("aria-disabled") === "true")
      }))
      .filter((item) => item.label);

    const editable = [...document.querySelectorAll("input,textarea,[contenteditable=true]")]
      .filter(visible)
      .slice(0, 30)
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute("role") || "",
        label: el.getAttribute("aria-label") || el.getAttribute("placeholder") || "",
        type: el.getAttribute("type") || ""
      }));

    return {
      ok: true,
      page: location.href,
      title: document.title,
      inspectedAt: new Date().toISOString(),
      buttons,
      editableFields: editable,
      note: "Read-only inspection only. No project content was changed."
    };
  };

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "YSL_INSPECT_PAGE") {
      sendResponse(inspectPage());
    }
  });
})();
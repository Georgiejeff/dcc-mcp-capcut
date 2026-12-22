const status = document.getElementById("status");
const output = document.getElementById("output");
const inspectButton = document.getElementById("inspect");
const command = document.getElementById("command");
const previewButton = document.getElementById("preview");
const previewOutput = document.getElementById("previewOutput");
const applyButton = document.getElementById("apply");
let approvedAction = null;

async function sendToCapCut(type, action) {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id || !/^https:\/\/(www\.)?capcut\.com\//.test(tab.url || "")) throw new Error("Open CapCut Web in the active tab first.");
  return chrome.tabs.sendMessage(tab.id, { type, action });
}

inspectButton.addEventListener("click", async () => {
  inspectButton.disabled = true; status.textContent = "Inspecting active tab…";
  try {
    const result = await sendToCapCut("YSL_INSPECT_PAGE");
    if (!result?.ok) throw new Error(result?.error || "Inspection failed.");
    status.textContent = "CapCut tab connected"; output.textContent = JSON.stringify(result, null, 2);
  } catch (error) { status.textContent = "Connection not established"; output.textContent = error.message; }
  finally { inspectButton.disabled = false; }
});

previewButton.addEventListener("click", () => {
  applyButton.disabled = true; approvedAction = null;
  try {
    const action = JSON.parse(command.value);
    if (!action || !["click", "fill"].includes(action.type) || typeof action.label !== "string" || !action.label.trim())
      throw new Error('Use { "type": "click"|"fill", "label": "exact visible label", "value": "..." }');
    if (action.type === "fill" && typeof action.value !== "string") throw new Error("A fill action needs a string value.");
    if (action.type === "click" && /delete|remove|publish|export|download|share|invite|payment|purchase|subscribe|upgrade|logout|log out|discard|overwrite|replace|confirm|submit|send/i.test(action.label))
      throw new Error("That potentially consequential action is blocked.");
    approvedAction = action;
    previewOutput.textContent = JSON.stringify({ willPerform: action.type, exactLabel: action.label, ...(action.type === "fill" ? { value: action.value } : {}), requiresYourApproval: true }, null, 2);
    applyButton.disabled = false; status.textContent = "Action ready for your approval";
  } catch (error) { previewOutput.textContent = error.message; status.textContent = "Invalid action"; }
});

applyButton.addEventListener("click", async () => {
  if (!approvedAction) return;
  applyButton.disabled = true; status.textContent = "Applying approved action…";
  try {
    const result = await sendToCapCut("YSL_RUN_ACTION", approvedAction);
    output.textContent = JSON.stringify(result, null, 2);
    status.textContent = result?.ok ? "Action executed" : "Action not executed";
  } catch (error) { status.textContent = "Action failed"; output.textContent = error.message; }
  finally { approvedAction = null; }
});
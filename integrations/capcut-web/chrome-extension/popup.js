const status = document.getElementById("status");
const output = document.getElementById("output");
const button = document.getElementById("inspect");

button.addEventListener("click", async () => {
  button.disabled = true;
  status.textContent = "Inspecting active tab…";
  try {
    const result = await chrome.runtime.sendMessage({ type: "YSL_INSPECT_ACTIVE_TAB" });
    if (!result?.ok) throw new Error(result?.error || "Could not inspect this tab.");
    status.textContent = "CapCut tab connected";
    output.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    status.textContent = "Connection not established";
    output.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
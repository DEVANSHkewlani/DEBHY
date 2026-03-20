const BACKEND_URL = "http://localhost:8000/process-page";

// Configure side panel behavior
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));

// Listens for messages sent from popup, sidebar, or other extension parts
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "PROCESS_CURRENT_PAGE") {
    handleProcessPage(sendResponse);
    return true; // Keep channel open for async response
  }
});

async function handleProcessPage(sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab) {
      sendResponse({ status: "error", message: "No active tab" });
      return;
    }

    const pageData = await chrome.tabs.sendMessage(tab.id, {
      type: "SCRAPE_PAGE"
    });

    await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: "demo-user",
        ...pageData
      })
    });

    sendResponse({ status: "sent" });
  } catch (error) {
    console.error("Background process failed:", error);
    sendResponse({ status: "error", error: error.message });
  }
}

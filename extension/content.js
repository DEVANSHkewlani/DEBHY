// -------- Wait for page to be fully loaded --------
function waitForPageLoad() {
  return new Promise((resolve) => {
    if (document.readyState === "complete") {
      // Additional delay for dynamic content
      setTimeout(resolve, 500);
    } else {
      window.addEventListener("load", () => setTimeout(resolve, 500));
    }
  });
}

// -------- Extract text from Shadow DOM recursively --------
function extractFromShadowDOM(root) {
  let text = "";

  function traverse(node) {
    // Handle shadow roots
    if (node.shadowRoot) {
      traverse(node.shadowRoot);
    }

    // Handle child nodes
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        const content = child.textContent.trim();
        if (content) {
          text += content + " ";
        }
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const tag = child.tagName;

        // Skip non-content elements
        if (["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "META", "LINK"].includes(tag)) {
          continue;
        }

        // Add structure markers for better context preservation
        if (["H1", "H2", "H3", "H4", "H5", "H6"].includes(tag)) {
          text += `\n\n## ${child.textContent.trim()}\n`;
          continue;
        }

        if (tag === "P") {
          text += `\n${child.textContent.trim()}\n`;
          continue;
        }

        if (tag === "LI") {
          text += `\n• ${child.textContent.trim()}`;
          continue;
        }

        if (["BR", "HR"].includes(tag)) {
          text += "\n";
          continue;
        }

        // Recurse into element (including its shadow root if present)
        traverse(child);
      }
    }
  }

  traverse(root);
  return text;
}

// -------- Extract text from same-origin iframes --------
function extractFromIframes() {
  let iframeText = "";

  try {
    const iframes = document.querySelectorAll("iframe");

    for (const iframe of iframes) {
      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc && iframeDoc.body) {
          iframeText += "\n\n--- Iframe Content ---\n";
          iframeText += extractFromShadowDOM(iframeDoc.body);
        }
      } catch (e) {
        // Cross-origin iframe, skip silently
        continue;
      }
    }
  } catch (e) {
    console.warn("Error extracting iframe content:", e);
  }

  return iframeText;
}

// -------- Main scraper with structure preservation --------
function scrapeVisibleText() {
  // Extract from main document (including shadow DOM)
  let text = extractFromShadowDOM(document.body);

  // Extract from iframes
  text += extractFromIframes();

  return text;
}

// -------- Normalize text (preserve some structure) --------
function normalizeText(text) {
  return text
    .replace(/[ \t]+/g, " ")        // Collapse horizontal whitespace
    .replace(/\n{3,}/g, "\n\n")     // Max 2 newlines
    .trim()
    .toLowerCase();
}

// -------- SHA-256 hash --------
async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

// -------- Final scraper with page load wait --------
async function scrapePageWithHash() {
  // Wait for page to fully load
  await waitForPageLoad();

  const rawText = scrapeVisibleText();
  const normalized = normalizeText(rawText);
  const pageHash = await sha256(normalized);

  return {
    page_hash: pageHash,
    metadata: {
      url: window.location.href,
      title: document.title
    },
    text: rawText // Preserves structure for better chunking
  };
}

// -------- Message listener --------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "SCRAPE_PAGE") {
    scrapePageWithHash()
      .then(sendResponse)
      .catch(err => sendResponse({ error: err.message }));
    return true; // async
  }
});

document.getElementById('scrapeBtn').addEventListener('click', async () => {
  // 1. Find the current tab you are looking at
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // 2. Tell Chrome to run the 'scrapeReviews' function inside that tab
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: scrapeReviews,
  }, // ... existing executeScript code ...
(results) => {
  if (results && results[0].result) {
    const reviews = results[0].result;
    document.getElementById('status').innerText = "Sending to server...";

    // This sends the reviews to your FastAPI backend
    fetch('http://127.0.0.1:8000/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviews: reviews })
    })
    .then(response => response.json())
    .then(data => {
      document.getElementById('status').innerText = "Summary Ready!";
      console.log("Response from Backend:", data.summary);
    })
    .catch(err => {
      document.getElementById('status').innerText = "Server Error (is FastAPI running?)";
      console.error(err);
    });
  }
});
});

// This function runs on the actual website, NOT in the popup
function scrapeReviews() {
  const selectors = [
    'div[data-hook="review-collapsed"]', // Common for individual reviews
    'span[data-hook="review-body"]',      // Standard review text
    '.review-text-content'               // Backup class
  ];
  
  let allReviews = [];
  
  selectors.forEach(selector => {
    const nodes = document.querySelectorAll(selector);
    nodes.forEach(node => {
      const text = node.innerText.trim();
      // Only keep text longer than 30 characters to avoid "Found 1" errors
      if (text.length > 30 && !allReviews.includes(text)) {
        allReviews.push(text);
      }
    });
  });

  return allReviews;
}
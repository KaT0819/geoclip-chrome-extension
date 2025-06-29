let geoclipWindowId = chrome.windows.WINDOW_ID_NONE;

chrome.action.onClicked.addListener(() => {
  if (geoclipWindowId !== chrome.windows.WINDOW_ID_NONE) {
    // Window already exists, focus it
    chrome.windows.update(geoclipWindowId, { focused: true }, (window) => {
      if (chrome.runtime.lastError || !window) {
        // Window might have been closed by user, reset ID
        geoclipWindowId = chrome.windows.WINDOW_ID_NONE;
        createGeoclipWindow();
      }
    });
  } else {
    createGeoclipWindow();
  }
});

function createGeoclipWindow() {
  chrome.storage.local.get(['popupWidth', 'popupHeight'], (result) => {
    const width = result.popupWidth || 400;
    const height = result.popupHeight || 600;

    chrome.windows.getCurrent({ populate: true }, (currentWindow) => {
      chrome.system.display.getInfo((displayInfo) => {
        let targetDisplay = displayInfo[0]; // Default to primary display

        // Find the display where the current window is located
        for (const display of displayInfo) {
          if (
            currentWindow.left >= display.bounds.left &&
            currentWindow.left < display.bounds.left + display.bounds.width &&
            currentWindow.top >= display.bounds.top &&
            currentWindow.top < display.bounds.top + display.bounds.height
          ) {
            targetDisplay = display;
            break;
          }
        }

        const left =
          targetDisplay.bounds.left + targetDisplay.bounds.width - width;
        const top = targetDisplay.bounds.top; // Top of the target display

        chrome.windows.create(
          {
            url: chrome.runtime.getURL('index.html'),
            type: 'popup',
            width: width,
            height: height,
            left: left,
            top: top,
          },
          (newWindow) => {
            if (newWindow) {
              geoclipWindowId = newWindow.id;
            }
          },
        );
      });
    });
  });
}

// Listen for window close events to reset the stored window ID
chrome.windows.onRemoved.addListener((windowId) => {
  if (windowId === geoclipWindowId) {
    geoclipWindowId = chrome.windows.WINDOW_ID_NONE;
  }
});

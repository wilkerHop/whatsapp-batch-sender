// Wait for the send button to appear and click it
const checkForSendButton = () => {
  // Selector for the send button (this is fragile and subject to change by WhatsApp)
  // Usually aria-label="Send" or specific class
  const sendButton = document.querySelector('span[data-icon="send"]');
  if (sendButton) {
    (sendButton as HTMLElement).click();
    console.log('Clicked send button');
    chrome.runtime.sendMessage({ action: 'MESSAGE_SENT' });
    return true;
  }
  
  // Check for invalid number modal
  const invalidNumber = document.body.innerText.includes('Phone number shared via url is invalid');
  if (invalidNumber) {
    console.log('Invalid number detected');
    chrome.runtime.sendMessage({ action: 'ERROR_SENDING', reason: 'invalid_number' });
    return true;
  }

  return false;
};

// Polling mechanism
let attempts = 0;
const maxAttempts = 60; // 30 seconds approx

const interval = setInterval(() => {
  if (checkForSendButton()) {
    clearInterval(interval);
  }
  attempts++;
  if (attempts >= maxAttempts) {
    clearInterval(interval);
    console.log('Timed out waiting for send button');
    // Maybe it was already sent or chat loaded without text?
    // For safety, we can report error or skip
    chrome.runtime.sendMessage({ action: 'ERROR_SENDING', reason: 'timeout' });
  }
}, 500);

console.log('Content script injected, polling for send button...');

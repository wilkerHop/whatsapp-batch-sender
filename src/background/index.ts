import type { Contact } from '../utils/csvParser';

interface QueueItem {
  contact: Contact;
  message: string;
}

interface Config {
  delay: number;
  batchSize: number;
}

interface MessageRequest {
  action: string;
  queue: QueueItem[];
  config: Config;
  reason?: string;
}

let queue: QueueItem[] = [];
let isProcessing = false;
let config: Config = {
  delay: 10000, // ms
  batchSize: 50,
};

chrome.runtime.onMessage.addListener((request: MessageRequest, _sender, sendResponse) => {
  if (request.action === 'START_BATCH') {
    queue = request.queue;
    config = request.config;
    if (!isProcessing) {
      isProcessing = true;
      processNext();
    }
    sendResponse({ status: 'started' });
  } else if (request.action === 'STOP_BATCH') {
    queue = [];
    isProcessing = false;
    sendResponse({ status: 'stopped' });
  } else if (request.action === 'MESSAGE_SENT') {
    console.log('Message sent successfully');
    // Wait for delay then process next
    setTimeout(() => {
      processNext();
    }, config.delay);
  } else if (request.action === 'ERROR_SENDING') {
    console.log('Error sending message (e.g. invalid number)');
    // Log error and continue
    setTimeout(() => {
      processNext();
    }, config.delay);
  }
  return true;
});

async function processNext() {
  if (!isProcessing || queue.length === 0) {
    isProcessing = false;
    console.log('Batch finished or stopped');
    return;
  }

  const item = queue.shift();
  if (!item) return;

  const encodedMessage = encodeURIComponent(item.message);
  const url = `https://web.whatsapp.com/send?phone=${item.contact.phone}&text=${encodedMessage}`;

  // Get active tab or create one
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tabs.length > 0 && tabs[0].id) {
    chrome.tabs.update(tabs[0].id, { url });
  } else {
    // Fallback if no active tab (shouldn't happen if triggered from popup on whatsapp tab)
    chrome.tabs.create({ url });
  }
}

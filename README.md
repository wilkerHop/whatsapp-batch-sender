# WhatsApp Batch Sender Extension

A Chrome Extension to send bulk messages on WhatsApp Web safely and efficiently.

## Features
- **Bulk Sending**: Upload CSV files to send messages to multiple contacts.
- **Template System**: Use variables like `{name}` in your messages.
- **Safe Mode**: Configurable delays and batching to minimize ban risks.
- **Progress Tracking**: Real-time progress of sent messages.

## Installation

1.  **Build the Project**:
    ```bash
    npm install
    npm run build
    ```
2.  **Load in Chrome**:
    - Open Chrome and go to `chrome://extensions/`.
    - Enable "Developer mode" (top right).
    - Click "Load unpacked".
    - Select the `dist` folder inside `whatsapp-batch-sender`.

## Usage

1.  Open WhatsApp Web.
2.  Click the extension icon.
3.  Upload your CSV file (must have `name` and `phone` columns).
4.  Configure your message template and settings.
5.  Click "Start".

## Development

- `npm run dev`: Start dev server (HMR).
- `npm run build`: Build for production.
- `npm run lint`: Run ESLint.
- `npm run format`: Run Prettier.

## Disclaimer
This tool is for educational purposes. Automated messaging violates WhatsApp's Terms of Service. Use at your own risk.

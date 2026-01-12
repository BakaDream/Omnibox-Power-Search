# Omnibox Power Search

[中文文档](README_zh.md)

This browser extension allows you to perform custom searches directly from your browser's address bar (omnibox) by first typing the '@' trigger immediately followed by your custom keyword, and then your query. Example: `@ google hello world`.

## Features

*   **Quick Search**: Search your favorite websites directly from the address bar.
*   **Homepage Navigation**: Type `@ keyword` (e.g., `@ github`) to navigate to the site's homepage.
*   **Fully Customizable**: Add, edit, and delete your own keywords and search URLs.
*   **Suggestions**: Get real-time suggestions as you type.
*   **i18n Support**: UI is available in English and Chinese.
*   **Default Searches**: Comes with pre-configured searches for popular sites like Google, Baidu, GitHub, Bing, Copilot, and more.

## How to Install (Developer Mode)

1.  **Download or Clone**: Save all the project files into a single folder on your computer.
    *   **Important**: The icon files (`icon16.png`, `icon48.png`, `icon128.png`) are placeholders. For the best experience, please replace them with actual PNG images.
2.  **Open Extension Management**:
    *   **For Chrome**: Navigate to `chrome://extensions`.
    *   **For Edge**: Navigate to `edge://extensions`.
3.  **Enable Developer Mode**: In the top right corner of the page, toggle on "Developer mode".
4.  **Load Unpacked**: Click the "Load unpacked" button and select the folder where you saved the extension files.
5.  The extension is now installed and ready to use.

## How to Use

1.  **Activate**: Go to your browser's address bar.
2.  **Type Keyword**: Start by typing `@` immediately followed by your custom keyword (e.g., `@baidu`, `@github`).
3.  **Enter Query**: After the keyword, add a space and then your search query.
4.  **Press Enter**: The search will be performed in the current tab.

**Examples:**
*   **Search**: Type `@google hello world` and press Enter to search "hello world" on Google.
*   **Search**: Type `@baidu 你好` and press Enter to search "你好" on Baidu.
*   **Navigate**: Type `@github` and press Enter to go directly to `https://github.com`.

## How to Configure

1.  **Access Options Page**:
    *   Right-click the extension's icon in your browser toolbar and select "Options".
    *   Or, go to the extension management page, find "Omnibox Power Search", and click "Details", then "Extension options".

2.  **Add a New Search**:
    *   Fill out the "Add New Search" form.
    *   **Keyword**: A short, memorable trigger (e.g., `bing`).
    *   **Name**: A descriptive name (e.g., `Bing Search`).
    *   **Search URL**: The full search URL. **Crucially, use `%s` as a placeholder for the search query.**
        *   *Example*: `https://www.bing.com/search?q=%s`

3.  **Manage Existing Searches**:
    *   The "Configured Searches" list shows all your current search shortcuts.
    *   Click the **Edit** button to modify an entry. A modal will pop up allowing you to change the keyword, name, or URL.
    *   Click the **Delete** button to permanently remove an entry.

_**Note on Default Searches**: The pre-configured list of searches (Google, Baidu, etc.) is only added when the extension is first installed. If you are an existing user, you can add these manually via the options page._

## Troubleshooting

*   If the extension isn't working, first try reloading it from the `chrome://extensions` page using the "Reload" button. This is often necessary after code changes.
*   Ensure your search URLs in the options page correctly use `%s` as the placeholder.

Enjoy your enhanced browsing experience!

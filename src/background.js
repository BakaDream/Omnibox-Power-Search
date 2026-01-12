// background.js

// On extension installation, set up default searches without storing localized names
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get('customSearches', (data) => {
    if (!data.customSearches) {
      const defaultSearches = [
        { keyword: "baidu", url: "https://www.baidu.com/s?wd=%s" },
        { keyword: "google", url: "https://www.google.com/search?q=%s" },
        { keyword: "github", url: "https://github.com/search?q=%s" },
        { keyword: "npm", url: "https://www.npmjs.com/search?q=%s" },
        { keyword: "juejin", url: "https://juejin.cn/search?query=%s" },
        { keyword: "zhihu", url: "https://www.zhihu.com/search?q=%s" },
        { keyword: "bilibili", url: "https://search.bilibili.com/all?keyword=%s" },
        { keyword: "linuxdo", url: "https://linux.do/search?q=%s" },
        { keyword: "doubao", url: "https://www.doubao.com/chat/url-action?action={\"pluginId\":\"Send_Message\",\"payload\":{\"text\":\"%s\"}}" },
        { keyword: "bing", url: "https://www.bing.com/search?q=%s" },
        { keyword: "copilot", url: "https://copilot.microsoft.com/?q=%s" }
      ];
      chrome.storage.sync.set({ customSearches: defaultSearches });
    }
  });
});

// Listen for omnibox input when user presses Enter
chrome.omnibox.onInputEntered.addListener((text, disposition) => {
  const trimmedText = text.trim();
  const parts = trimmedText.split(/\s+/);
  let keyword = parts[0];
  const query = parts.slice(1).join(' ');

  // Handle case where input might start with '@'
  if (keyword.startsWith('@')) {
    keyword = keyword.substring(1);
  }

  chrome.storage.sync.get('customSearches', (data) => {
    const customSearches = data.customSearches || [];
    const searchConfig = customSearches.find(s => s.keyword === keyword);

    let targetUrl;

    if (searchConfig) {
      if (query) {
        // If there is a query, perform a search
        targetUrl = searchConfig.url.replace('%s', encodeURIComponent(query));
      } else {
        // If there's only a keyword, go to the homepage
        try {
          targetUrl = new URL(searchConfig.url).origin;
        } catch (e) {
          targetUrl = `https://www.google.com/search?q=${encodeURIComponent(keyword)}`;
        }
      }
    } else {
      targetUrl = `https://www.google.com/search?q=${encodeURIComponent(trimmedText)}`;
    }

    const updateProperties = { url: targetUrl };
    if (disposition === 'newForegroundTab') {
      chrome.tabs.create(updateProperties);
    } else if (disposition === 'newBackgroundTab') {
      chrome.tabs.create({ ...updateProperties, active: false });
    } else { // currentTab
      chrome.tabs.update(updateProperties);
    }
  });
});

// A map to associate default keywords with their i18n message keys
const defaultSearchNameKeys = {
  baidu: 'defaultSearchBaidu',
  google: 'defaultSearchGoogle',
  github: 'defaultSearchGithub',
  npm: 'defaultSearchNpm',
  juejin: 'defaultSearchJuejin',
  zhihu: 'defaultSearchZhihu',
  bilibili: 'defaultSearchBilibili',
  linuxdo: 'defaultSearchLinuxdo',
  doubao: 'defaultSearchDoubao',
  bing: 'defaultSearchBing',
  copilot: 'defaultSearchCopilot'
};

// Listen for omnibox input to provide suggestions
chrome.omnibox.onInputChanged.addListener((input, suggest) => {
  const text = input.trim();
  const parts = text.split(/\s+/);
  let currentKeywordPart = parts[0];

  // Handle case where input might start with '@'
  if (currentKeywordPart.startsWith('@')) {
    currentKeywordPart = currentKeywordPart.substring(1);
  }

  chrome.storage.sync.get('customSearches', (data) => {
    const customSearches = data.customSearches || [];
    let suggestions = [];

    // User is typing a keyword
    if (parts.length === 1) {
      suggestions = customSearches
        .filter(search => search.keyword.startsWith(currentKeywordPart))
        .map(search => {
          const name = search.name || (defaultSearchNameKeys[search.keyword] ? chrome.i18n.getMessage(defaultSearchNameKeys[search.keyword]) : search.keyword);
          return {
            content: search.keyword,
            description: `<match>${search.keyword}</match> - <dim>${name}</dim>`
          };
        });
    }
    // User has typed a keyword and is typing a query
    else {
      let keyword = parts[0];
      if (keyword.startsWith('@')) {
        keyword = keyword.substring(1);
      }
      const searchConfig = customSearches.find(s => s.keyword === keyword);
      if (searchConfig) {
        const query = parts.slice(1).join(' ');
        const name = searchConfig.name || (defaultSearchNameKeys[searchConfig.keyword] ? chrome.i18n.getMessage(defaultSearchNameKeys[searchConfig.keyword]) : searchConfig.keyword);
        const description = chrome.i18n.getMessage('omniboxSuggestionDescription', name);
        suggestions.push({
          content: text,
          description: `<match>${keyword}</match> - <dim>${description}:</dim> ${query}`
        });
      }
    }

    chrome.omnibox.setDefaultSuggestion({
      description: chrome.i18n.getMessage("omniboxDefaultHint")
    });

    suggest(suggestions);
  });
});

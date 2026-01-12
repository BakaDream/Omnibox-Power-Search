// options.js

document.addEventListener('DOMContentLoaded', () => {
    localizeHtml();
    loadSearches();
    setupModalEvents();
});

document.getElementById('addSearchForm').addEventListener('submit', addSearch);
document.getElementById('editSearchForm').addEventListener('submit', saveChanges);


// Function to set the text of elements with data-i18n attributes
function localizeHtml() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const messageKey = el.getAttribute('data-i18n');
        // For buttons, a direct textContent assignment works.
        // For labels, it's also textContent.
        el.textContent = chrome.i18n.getMessage(messageKey);
    });
}

const messageElement = document.getElementById('message');

function showMessage(msg, type = 'success') {
    messageElement.textContent = msg;
    messageElement.className = `message ${type}`;
    setTimeout(() => {
        messageElement.textContent = '';
        messageElement.className = 'message';
    }, 3000);
}

function loadSearches() {
    const defaultSearchNameKeys = {
      baidu: 'defaultSearchBaidu', google: 'defaultSearchGoogle', github: 'defaultSearchGithub',
      npm: 'defaultSearchNpm', juejin: 'defaultSearchJuejin', zhihu: 'defaultSearchZhihu', bilibili: 'defaultSearchBilibili'
    };

    chrome.storage.sync.get('customSearches', (data) => {
        const searches = data.customSearches || [];
        const searchList = document.getElementById('searchList');
        searchList.innerHTML = ''; // Clear existing list

        searches.forEach((search, index) => {
            const li = document.createElement('li');
            const name = search.name || (defaultSearchNameKeys[search.keyword] ? chrome.i18n.getMessage(defaultSearchNameKeys[search.keyword]) : search.keyword);

            li.innerHTML = `
                <span>
                    <strong>@${search.keyword}</strong>: ${name} <br>
                    <small>${search.url}</small>
                </span>
                <div>
                    <button class="edit-btn" data-index="${index}">${chrome.i18n.getMessage('editButton')}</button>
                    <button class="delete-btn" data-index="${index}">${chrome.i18n.getMessage('deleteButton')}</button>
                </div>
            `;
            searchList.appendChild(li);
        });

        // Add event listeners for new buttons
        document.querySelectorAll('.delete-btn').forEach(button => button.addEventListener('click', deleteSearch));
        document.querySelectorAll('.edit-btn').forEach(button => button.addEventListener('click', openEditModal));
    });
}

function addSearch(event) {
    event.preventDefault();

    const keywordInput = document.getElementById('keyword');
    const nameInput = document.getElementById('name');
    const urlInput = document.getElementById('url');

    const keyword = keywordInput.value.trim().toLowerCase();
    const name = nameInput.value.trim();
    const url = urlInput.value.trim();

    if (!keyword || !name || !url) {
        showMessage(chrome.i18n.getMessage('allFieldsRequiredMsg'), 'error');
        return;
    }
    if (!url.includes('%s')) {
        showMessage(chrome.i18n.getMessage('urlPlaceholderMissingMsg'), 'error');
        return;
    }

    chrome.storage.sync.get('customSearches', (data) => {
        const searches = data.customSearches || [];
        if (searches.some(s => s.keyword === keyword)) {
            showMessage(chrome.i18n.getMessage('keywordExistsMsg', keyword), 'error');
            return;
        }
        searches.push({ keyword, name, url });
        chrome.storage.sync.set({ customSearches: searches }, () => {
            showMessage(chrome.i18n.getMessage('searchAddedMsg'), 'success');
            keywordInput.value = '';
            nameInput.value = '';
            urlInput.value = '';
            loadSearches();
        });
    });
}

function deleteSearch(event) {
    const indexToDelete = parseInt(event.target.dataset.index);
    chrome.storage.sync.get('customSearches', (data) => {
        let searches = data.customSearches || [];
        searches.splice(indexToDelete, 1);
        chrome.storage.sync.set({ customSearches: searches }, () => {
            showMessage(chrome.i18n.getMessage('searchDeletedMsg'), 'success');
            loadSearches();
        });
    });
}

// --- Edit Modal Logic ---

const modal = document.getElementById('editModal');

function setupModalEvents() {
    const closeBtn = document.querySelector('.close-btn');
    closeBtn.addEventListener('click', closeEditModal);
    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            closeEditModal();
        }
    });
}

function openEditModal(event) {
    const indexToEdit = parseInt(event.target.dataset.index);
    chrome.storage.sync.get('customSearches', (data) => {
        const search = data.customSearches[indexToEdit];
        if (search) {
            document.getElementById('editIndex').value = indexToEdit;
            document.getElementById('editKeyword').value = search.keyword;
            document.getElementById('editName').value = search.name || ''; // Handle default searches that may not have a name
            document.getElementById('editUrl').value = search.url;
            modal.style.display = 'block';
        }
    });
}

function closeEditModal() {
    modal.style.display = 'none';
}

function saveChanges(event) {
    event.preventDefault();

    const index = document.getElementById('editIndex').value;
    const keyword = document.getElementById('editKeyword').value.trim().toLowerCase();
    const name = document.getElementById('editName').value.trim();
    const url = document.getElementById('editUrl').value.trim();

    if (!keyword || !name || !url) {
        showMessage(chrome.i18n.getMessage('allFieldsRequiredMsg'), 'error');
        return;
    }
    if (!url.includes('%s')) {
        showMessage(chrome.i18n.getMessage('urlPlaceholderMissingMsg'), 'error');
        return;
    }

    chrome.storage.sync.get('customSearches', (data) => {
        let searches = data.customSearches || [];
        // Check for duplicate keyword, excluding the current item being edited
        if (searches.some((s, i) => s.keyword === keyword && i != index)) {
            showMessage(chrome.i18n.getMessage('keywordExistsMsg', keyword), 'error');
            return;
        }

        // Update the item
        searches[index] = { keyword, name, url };

        chrome.storage.sync.set({ customSearches: searches }, () => {
            showMessage(chrome.i18n.getMessage('searchSavedMsg'), 'success');
            closeEditModal();
            loadSearches();
        });
    });
}

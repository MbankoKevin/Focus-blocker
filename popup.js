const itemInput = document.getElementById('itemInput');
const noteInput = document.getElementById('noteInput');
const addBtn = document.getElementById('addBtn');
const blockList = document.getElementById('blockList');

function renderList(rules) {
  blockList.innerHTML = '';
  rules.forEach((rule) => {
    const li = document.createElement('li');

    const termSpan = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = rule.term;
    termSpan.appendChild(strong);

    const badge = document.createElement('span');
    badge.textContent = 'LOCKED';
    badge.style.fontSize = '10px';
    badge.style.opacity = '0.7';

    li.appendChild(termSpan);
    li.appendChild(badge);
    blockList.appendChild(li);
  });
}

chrome.runtime.sendMessage({ type: 'GET_RULES' }, (response) => {
  if (response?.rules) renderList(response.rules);
});

addBtn.addEventListener('click', () => {
  const term = itemInput.value.trim().toLowerCase();
  const note = noteInput.value.trim() || 'Stay focused! This site or search is locked.';
  if (!term) return;

  chrome.runtime.sendMessage({ type: 'ADD_RULE', rule: { term, note } }, (response) => {
    itemInput.value = '';
    noteInput.value = '';
    if (response?.rules) renderList(response.rules);
  });
});
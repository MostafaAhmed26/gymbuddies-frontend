async function getUsers() {
  const userList = document.getElementById('userList');
  const memberCount = document.getElementById('memberCount');
  userList.innerHTML = '<div class="spinner"></div>';

  try {
    const meRes = await fetch(`${API}/auth/me`, { method: 'GET', credentials: 'include' });

    if (meRes.status === 401) {
      window.location.href = 'login.html'; 
      return;
    }

    const meData = await meRes.json();

    if (meData.user.ROLE !== 'admin') {
      userList.innerHTML = '<p class="error">Access denied: admin only</p>';
      return;
    }

    const response = await fetch(`${API}/users`, {
      method: 'GET',
      credentials: 'include'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch users');
    }

    memberCount.textContent = data.results + ' members';
    userList.innerHTML = '';

    data.data.forEach(user => {
      const row = document.createElement('div');
      row.className = 'user-row';
      row.innerHTML = `
        <span class="avatar small">${esc(user.USERNAME.charAt(0).toUpperCase())}</span>
        <div>
          <p><strong>${esc(user.USERNAME)}</strong></p>
          <p class="muted">${esc(user.EMAIL)}</p>
        </div>
        <span class="tag">${esc(user.ROLE)}</span>
      `;
      userList.appendChild(row);
    });

  } catch (error) {
    const msg = error instanceof TypeError
      ? 'Cannot connect to server. Is the backend running?'
      : error.message;
    userList.innerHTML = `<p class="error">${esc(msg)}</p>`;
    console.error('Error fetching users:', error);
  }
}

getUsers();
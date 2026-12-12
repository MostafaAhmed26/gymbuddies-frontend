async function getPosts() {
    const result = document.getElementById('result');
    result.innerHTML = '<div class="spinner"></div>';

    try {
        const response = await fetch(`${API}/posts`, {
            method: 'GET',
            credentials: 'include'
        });

        if (response.status === 401) {
            result.innerHTML = `
                <p class="placeholder">
                    Please <a href="login.html">log in</a> or
                    <a href="signup.html">sign up</a> to see the sessions.
                </p>`;
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch sessions');
        }

        if (!data.data || data.data.length === 0) {
            result.innerHTML = '<p class="placeholder">No sessions yet. Be the first to post one.</p>';
            return;
        }

        result.innerHTML = '';

        data.data.forEach(post => {
            console.log(post);
            const card = document.createElement('div');
            card.className = 'session-card';

            const finished = new Date(post.SESSION_DATE) < new Date();

            card.innerHTML = `
                <div class="card-head">
                    <span class="avatar">${esc(post.USERNAME.charAt(0).toUpperCase())}</span>
                    <div>
                        <p class="host">${esc(post.USERNAME)}</p>
                        <p class="muted">${esc(formatDate(post.SESSION_DATE))}</p>
                    </div>
                    ${finished ? '<span class="tag">Finished</span>' : ''}
                </div>
                <h3>${esc(post.TITLE)}</h3>
                <p class="description">${esc(post.DESCRIPTION)}</p>
                <div class="stats">
                    <div>
                        <span class="stat-label">Gym</span>
                        <span class="stat-value">${esc(post.GYM_NAME)}</span>
                    </div>
                    <div>
                        <span class="stat-label">Spots</span>
                        <span class="stat-value">${esc(post.SPOTS)}</span>
                    </div>
                </div>
                <button onclick="openPost(${Number(post.ID)})">View session</button>
            `;
            result.appendChild(card);
        });

    } catch (error) {
        const msg = error instanceof TypeError
            ? 'Cannot connect to server. Is the backend running?'
            : error.message;
        result.innerHTML = `<p class="error">${esc(msg)}</p>`;
        console.error('Error fetching sessions:', error);
    }
}

async function openPost(id) {
    try {
        const response = await fetch(`${API}/posts/${id}`, {
            method: 'GET',
            credentials: 'include'
        });

        if (response.ok) {
            window.location.href = 'post.html';
        } else {
            const data = await response.json().catch(() => ({}));
            alert(data.message || 'Could not open this session');
        }
    } catch (error) {
        console.error(error);
        alert('Cannot connect to server. Is the backend running?');
    }
}

getPosts();
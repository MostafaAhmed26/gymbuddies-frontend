const postBox = document.getElementById("postBox");

let me = null;
let post = null;

function errorText(error) {
  return error instanceof TypeError
    ? "Cannot connect to server. Is the backend running?"
    : error.message;
}

async function loadPost() {
  postBox.innerHTML = '<div class="spinner"></div>';

  try {
    const meRes = await fetch(`${API}/auth/me`, { method: "GET", credentials: "include" });

    if (meRes.status === 401) {
      window.location.href = "login.html"; 
      return;
    }

    const meData = await meRes.json();
    me = meData.user;

    const lastRes = await fetch(`${API}/posts/last-viewed`, { method: "GET", credentials: "include" });
    const lastData = await lastRes.json();

    if (!lastRes.ok) {
      postBox.innerHTML = `
        <p class="placeholder">
          No session selected. Pick one from the <a href="index.html#sessions">sessions list</a>.
        </p>`;
      return;
    }

    const res = await fetch(`${API}/posts/${lastData.data.ID}`, { method: "GET", credentials: "include" });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to load the session");
    }

    post = data.data;
    showPost();
  } catch (error) {
    postBox.innerHTML = `<p class="error">${esc(errorText(error))}</p>`;
    console.error(error);
  }
}

function showPost() {
  postBox.innerHTML = `
    <div class="card-head">
      <span class="avatar">${esc(post.USERNAME.charAt(0).toUpperCase())}</span>
      <div>
        <p class="host">${esc(post.USERNAME)}</p>
        <p class="muted">Host</p>
      </div>
    </div>
    <h1>${esc(post.TITLE)}</h1>
    <p class="description">${esc(post.DESCRIPTION)}</p>
    <div class="stats">
      <div>
        <span class="stat-label">When</span>
        <span class="stat-value">${esc(formatDate(post.SESSION_DATE))}</span>
      </div>
      <div>
        <span class="stat-label">Gym</span>
        <span class="stat-value">${esc(post.GYM_NAME)}</span>
      </div>
      <div>
        <span class="stat-label">Spots</span>
        <span class="stat-value">${esc(post.SPOTS)}</span>
      </div>
    </div>
  `;
}

loadPost();
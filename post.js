const postBox = document.getElementById("postBox");
const hypeRow = document.getElementById("hypeRow");
const hypeBtn = document.getElementById("hypeBtn");
const hypeText = document.getElementById("hypeText");

let me = null;   
let post = null;  
let hyped = false; 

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
    loadHype();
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

async function loadHype() {
  try {
    const res = await fetch(`${API}/posts/${post.ID}/likes`, { method: "GET", credentials: "include" });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Could not load the hype");
    }

    const names = [];
    hyped = false;

    data.data.forEach(user => {
      names.push(user.USERNAME);
      if (user.ID === me.ID) {
        hyped = true;
      }
    });

    if (names.length === 0) {
      hypeText.textContent = "No hype yet";
    } else {
      hypeText.textContent = "Hyped by " + names.join(", ");
    }

    hypeBtn.textContent = hyped ? "Hyped" : "Hype";

    hypeBtn.classList.toggle("hyped", hyped);
    hypeRow.classList.remove("hidden");
  } catch (error) {
    hypeText.textContent = errorText(error);
    hypeRow.classList.remove("hidden");
  }
}

hypeBtn.addEventListener("click", async () => {
  try {
    const res = await fetch(`${API}/posts/${post.ID}/likes`, {
      method: hyped ? "DELETE" : "POST",
      credentials: "include"
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      hypeText.textContent = data.message || "Something went wrong";
      return;
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hypeBtn.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }],
        { duration: 250 }
      );
    }

    loadHype();
  } catch (error) {
    hypeText.textContent = errorText(error);
  }
});

loadPost();
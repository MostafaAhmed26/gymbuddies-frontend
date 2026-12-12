const postBox = document.getElementById("postBox");
const hypeRow = document.getElementById("hypeRow");
const hypeBtn = document.getElementById("hypeBtn");
const hypeText = document.getElementById("hypeText");
const commentBox = document.getElementById("commentBox");
const commentList = document.getElementById("commentList");
const joinBox = document.getElementById("joinBox");
const joinBtn = document.getElementById("joinBtn");
const cancelBtn = document.getElementById("cancelBtn");
const joinMsg = document.getElementById("joinMsg");
const hostBox = document.getElementById("hostBox");
const requestList = document.getElementById("requestList");
const editForm = document.getElementById("editForm");
const deletePostBtn = document.getElementById("deletePostBtn");

let me = null;    
let post = null;  
let hyped = false; 
let myRequestId = null; 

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
    loadComments();
    showJoin();
    showHostTools();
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

// Hype 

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

// Comments 

async function loadComments() {
  commentBox.classList.remove("hidden");
  commentList.innerHTML = '<div class="spinner"></div>';

  try {
    const res = await fetch(`${API}/posts/${post.ID}/comments`, { method: "GET", credentials: "include" });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Could not load the comments");
    }

    if (data.data.length === 0) {
      commentList.innerHTML = '<p class="muted">No comments yet.</p>';
      return;
    }

    commentList.innerHTML = "";

    data.data.forEach(comment => {
      const item = document.createElement("div");
      item.className = "comment";
      item.innerHTML = `
        <span class="avatar small">${esc(comment.USERNAME.charAt(0).toUpperCase())}</span>
        <div class="comment-body">
          <p><strong>${esc(comment.USERNAME)}</strong> <span class="muted">${esc(formatDate(comment.CREATED_AT))}</span></p>
          <p>${esc(comment.BODY)}</p>
        </div>
      `;

      if (comment.USER_ID === me.ID || me.ROLE === "admin") {
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "text-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteComment(comment.ID));
        item.appendChild(deleteBtn);
      }

      commentList.appendChild(item);
    });
  } catch (error) {
    commentList.innerHTML = `<p class="error">${esc(errorText(error))}</p>`;
  }
}

document.getElementById("commentForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const body = document.getElementById("commentBody").value.trim();
  const commentErr = document.getElementById("commentErr");

  if (body.length < 1 || body.length > 300) {
    commentErr.innerText = "Comment must be 1-300 characters";
    return;
  } else commentErr.innerText = "";

  try {
    const res = await fetch(`${API}/posts/${post.ID}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ body })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      document.getElementById("commentBody").value = "";
      loadComments();
    } else {
      commentErr.innerText = data.message || "Could not add the comment";
    }
  } catch (error) {
    commentErr.innerText = errorText(error);
  }
});

async function deleteComment(id) {
  try {
    const res = await fetch(`${API}/comments/${id}`, {
      method: "DELETE",
      credentials: "include"
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      alert(data.message || "Could not delete the comment");
    }

    loadComments();
  } catch (error) {
    alert(errorText(error));
  }
}

// Join a session 

function showJoin() {
  if (post.USER_ID === me.ID) {
    return;
  }
  joinBox.classList.remove("hidden");
}

joinBtn.addEventListener("click", async () => {
  try {
    const res = await fetch(`${API}/posts/${post.ID}/join-requests`, {
      method: "POST",
      credentials: "include"
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      joinMsg.textContent = data.message || "Could not send the request";
      return;
    }

    myRequestId = data.data.ID;
    joinMsg.textContent = "Request sent. The host will accept or decline it.";
    joinBtn.classList.add("hidden");
    cancelBtn.classList.remove("hidden");
  } catch (error) {
    joinMsg.textContent = errorText(error);
  }
});

cancelBtn.addEventListener("click", async () => {
  try {
    const res = await fetch(`${API}/join-requests/${myRequestId}`, {
      method: "DELETE",
      credentials: "include"
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      joinMsg.textContent = data.message || "Could not cancel the request";
      return;
    }

    myRequestId = null;
    joinMsg.textContent = "Request cancelled.";
    cancelBtn.classList.add("hidden");
    joinBtn.classList.remove("hidden");
  } catch (error) {
    joinMsg.textContent = errorText(error);
  }
});

// Host tools 

function showHostTools() {
  if (post.USER_ID === me.ID || me.ROLE === "admin") {
    deletePostBtn.classList.remove("hidden");
  }

  if (post.USER_ID !== me.ID) {
    return;
  }
  hostBox.classList.remove("hidden");
  loadRequests();
}

async function loadRequests() {
  requestList.innerHTML = '<div class="spinner"></div>';

  try {
    const res = await fetch(`${API}/posts/${post.ID}/join-requests`, { method: "GET", credentials: "include" });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Could not load the requests");
    }

    if (data.data.length === 0) {
      requestList.innerHTML = '<p class="muted">Nobody has asked to join yet.</p>';
      return;
    }

    requestList.innerHTML = "";

    data.data.forEach(request => {
      const row = document.createElement("div");
      row.className = "request-row";
      row.innerHTML = `
        <span><strong>${esc(request.USERNAME)}</strong></span>
        <span class="status ${esc(request.STATUS)}">${esc(request.STATUS)}</span>
      `;

      if (request.STATUS === "pending") {
        const acceptBtn = document.createElement("button");
        acceptBtn.textContent = "Accept";
        acceptBtn.addEventListener("click", () => answerRequest(request.ID, "accepted"));

        const declineBtn = document.createElement("button");
        declineBtn.className = "secondary";
        declineBtn.textContent = "Decline";
        declineBtn.addEventListener("click", () => answerRequest(request.ID, "declined"));

        row.appendChild(acceptBtn);
        row.appendChild(declineBtn);
      }

      requestList.appendChild(row);
    });
  } catch (error) {
    requestList.innerHTML = `<p class="error">${esc(errorText(error))}</p>`;
  }
}

async function answerRequest(id, status) {
  try {
    const res = await fetch(`${API}/join-requests/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status })
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      alert(data.message || "Could not answer the request");
    }

    loadRequests();
  } catch (error) {
    alert(errorText(error));
  }
}

// Edit and delete the session 

document.getElementById("editToggle").addEventListener("click", () => {
  document.getElementById("editTitle").value = post.TITLE;
  document.getElementById("editDescription").value = post.DESCRIPTION;
  document.getElementById("editGym").value = post.GYM_NAME;
  document.getElementById("editDate").value = "";
  document.getElementById("editSpots").value = post.SPOTS;
  editForm.classList.toggle("hidden");
});

editForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const editErr = document.getElementById("editErr");
  const sessionDate = document.getElementById("editDate").value;

  const changes = {
    title: document.getElementById("editTitle").value.trim(),
    description: document.getElementById("editDescription").value.trim(),
    gymName: document.getElementById("editGym").value.trim(),
    spots: Number(document.getElementById("editSpots").value)
  };

  if (sessionDate) {
    changes.sessionDate = sessionDate;
  }

  try {
    const res = await fetch(`${API}/posts/${post.ID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(changes)
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      editErr.innerText = "";
      editForm.classList.add("hidden");
      loadPost(); 
    } else {
      editErr.innerText = data.message || "Could not save the changes";
    }
  } catch (error) {
    editErr.innerText = errorText(error);
  }
});

deletePostBtn.addEventListener("click", async () => {
  if (!confirm("Delete this session? This also deletes its comments and requests.")) {
    return;
  }

  try {
    const res = await fetch(`${API}/posts/${post.ID}`, {
      method: "DELETE",
      credentials: "include"
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      window.location.href = "index.html#sessions";
    } else {
      document.getElementById("deleteMsg").textContent = data.message || "Could not delete the session";
    }
  } catch (error) {
    document.getElementById("deleteMsg").textContent = errorText(error);
  }
});

loadPost();
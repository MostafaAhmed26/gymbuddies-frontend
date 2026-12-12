document.getElementById("createForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();
  const gymName = document.getElementById("gymName").value.trim();
  const sessionDate = document.getElementById("sessionDate").value;
  const spots = Number(document.getElementById("spots").value);

  const titleErr = document.getElementById("titleErr");
  const descriptionErr = document.getElementById("descriptionErr");
  const gymErr = document.getElementById("gymErr");
  const dateErr = document.getElementById("dateErr");
  const spotsErr = document.getElementById("spotsErr");
  const formErr = document.getElementById("formErr");
  let valid = true;

  if (title.length < 3 || title.length > 100) {
    titleErr.innerText = "Title must be 3-100 characters";
    valid = false;
  } else titleErr.innerText = "";

  if (description.length < 5 || description.length > 500) {
    descriptionErr.innerText = "Description must be 5-500 characters";
    valid = false;
  } else descriptionErr.innerText = "";

  if (gymName.length < 2 || gymName.length > 100) {
    gymErr.innerText = "Gym name must be 2-100 characters";
    valid = false;
  } else gymErr.innerText = "";

  if (!sessionDate || new Date(sessionDate) <= new Date()) {
    dateErr.innerText = "Pick a date in the future";
    valid = false;
  } else dateErr.innerText = "";

  if (!Number.isInteger(spots) || spots < 1 || spots > 10) {
    spotsErr.innerText = "Spots must be a whole number from 1 to 10";
    valid = false;
  } else spotsErr.innerText = "";

  if (!valid) return;

  try {
    const res = await fetch(`${API}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title, description, gymName, sessionDate, spots })
    });

    if (res.status === 401) {
      window.location.href = "login.html";
      return;
    }

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      window.location.href = "index.html#sessions";
    } else {
      formErr.innerText = data.message || "Could not post the session";
    }
  } catch (err) {
    console.error(err);
    formErr.innerText = "Could not connect to server. Is the backend running?";
  }
});
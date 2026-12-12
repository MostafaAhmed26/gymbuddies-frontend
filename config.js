const API = `http://${window.location.hostname || '127.0.0.1'}:5000`;

function esc(value) {
  const d = document.createElement('div');
  d.textContent = value ?? '';
  return d.innerHTML;
}

function formatDate(value) {
  const date = new Date(value);
  return date.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function loadTheme() {
  try {
    const res = await fetch(`${API}/preferences`, {
      method: 'GET',
      credentials: 'include'
    });

    const data = await res.json();

    if (data.data.theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  } catch (err) {
    console.error(err);
  }
}

loadTheme();
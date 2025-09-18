const form = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const statusEl = document.getElementById('status');
const resultSection = document.getElementById('result');
const placeEl = document.getElementById('place');
const summaryEl = document.getElementById('summary');
const detailsEl = document.getElementById('details');
const searchBtn = document.getElementById('searchBtn');

function setStatus(msg, isError = false) {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.style.color = isError ? 'crimson' : '';
}

function clearResult() {
  if (resultSection) resultSection.hidden = true;
  if (placeEl) placeEl.textContent = '';
  if (summaryEl) summaryEl.textContent = '';
  if (detailsEl) detailsEl.innerHTML = '';
}

function showDetail(label, value) {
  if (!detailsEl) return;
  const li = document.createElement('li');
  li.textContent = `${label}: ${value}`;
  detailsEl.appendChild(li);
}

function renderPayload(payload) {
  if (!resultSection || !placeEl || !summaryEl || !detailsEl) return;

  resultSection.hidden = false;
  placeEl.textContent = `${payload.name || ''} ${payload.country ? '(' + payload.country + ')' : ''}`;

  if (payload.weather) {
    summaryEl.textContent = `${payload.weather.main} — ${payload.weather.description}`;
    if (payload.weather.icon) {
      const img = document.createElement('img');
      img.alt = payload.weather.description || '';
      img.width = 64;
      img.height = 64;
      img.src = `https://openweathermap.org/img/wn/${encodeURIComponent(payload.weather.icon)}@2x.png`;
      summaryEl.prepend(img);
    }
  }

  if (payload.main) {
    showDetail('Temperature (°C)', payload.main.temp);
    showDetail('Feels like (°C)', payload.main.feels_like);
    showDetail('Humidity (%)', payload.main.humidity);
  }

  if (payload.wind) {
    showDetail('Wind speed (m/s)', payload.wind.speed);
  }
}

function isValidCity(value) {
  return /^[a-zA-Z0-9\s,.'-]{1,100}$/.test(value);
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  clearResult();

  const city = cityInput.value.trim();
  if (!isValidCity(city)) {
    setStatus("Invalid city name. Use letters, numbers, spaces and , . ' -", true);
    return;
  }

  setStatus('Loading...');
  searchBtn.disabled = true;

  try {
    const resp = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
    if (!resp.ok) {
      let errText = `Request failed: ${resp.status}`;
      try {
        const j = await resp.json();
        if (j && j.error) errText = j.error;
      } catch {}
      throw new Error(errText);
    }

    const data = await resp.json();
    renderPayload(data);
    setStatus(data.fromCache ? 'Served from cache' : 'Live from API');
  } catch (err) {
    console.error(err);
    setStatus(err.message || 'Unknown error', true);
  } finally {
    searchBtn.disabled = false;
  }
});

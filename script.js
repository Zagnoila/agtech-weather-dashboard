const form = document.querySelector("#weather-form");
const latitude = document.querySelector("#latitude");
const longitude = document.querySelector("#longitude");
const report = document.querySelector("#weather");
const settings = document.querySelector("#settings");
const statusLine = document.querySelector("#status");
const observation = document.querySelector("#observation");

function requestWeather() {
  const coordinates = new URLSearchParams({ lat: latitude.value, lon: longitude.value });
  return fetch(`/api/weather?${coordinates}`)
    .then(response => {
      if (response.status === 429) {
        throw new Error("OpenWeather’s request limit was reached. Try again later.");
      }
      if (!response.ok) {
        throw new Error("Current weather is unavailable. Use Get weather to try again.");
      }
      return response.json();
    });
}

function showWeather(data) {
  const { main, icon, description } = data.weather[0];
  const { temp, feels_like } = data.main;

  document.getElementById("location").textContent = data.name || `${latitude.value}°, ${longitude.value}°`;
  document.getElementById("temperature").textContent = `Temp: ${temp} °F`;
  document.getElementById("feels-like").textContent = `Feels like: ${feels_like} °F`;
  document.getElementById("weather-type").textContent = main;

  const image = document.getElementById("weather-icon");
  image.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  image.alt = description;

  const observed = new Date(data.dt * 1000);
  observation.textContent = Number.isFinite(observed.getTime())
    ? ` · Observed ${observed.toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" })}`
    : "";
}

function loadWeather(event) {
  event?.preventDefault();
  const fields = form.querySelector("fieldset");
  fields.disabled = true;
  report.hidden = true;
  observation.textContent = "";
  statusLine.textContent = "Getting current weather…";

  return requestWeather()
    .then(data => {
      showWeather(data);
      try {
        sessionStorage.setItem("weather-coordinates", JSON.stringify([latitude.value, longitude.value]));
      } catch { /* The dashboard also works with storage disabled. */ }
      report.hidden = false;
      settings.open = false;
      statusLine.textContent = "";
    })
    .catch(error => {
      settings.open = true;
      statusLine.textContent = error instanceof TypeError
        ? "Could not load the weather. Check your connection and try again."
        : error.message;
    })
    .finally(() => { fields.disabled = false; });
}

form.addEventListener("submit", loadWeather);
try {
  // Discard private settings from the earlier local-only version.
  sessionStorage.removeItem("agtech-weather-settings");
  const saved = JSON.parse(sessionStorage.getItem("weather-coordinates"));
  if (Array.isArray(saved) && saved.length === 2) {
    [latitude.value, longitude.value] = saved;
    if (!form.checkValidity()) form.reset();
  }
} catch { /* Use the default New York coordinates. */ }
loadWeather();

// Only the server contacts OpenWeather with the private hosting secret.
async function currentWeather(query, env) {
  const lat = query.get("lat");
  const lon = query.get("lon");
  if (!lat?.trim() || !lon?.trim() || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))
      || Math.abs(Number(lat)) > 90 || Math.abs(Number(lon)) > 180) {
    return new Response("Enter valid latitude and longitude.", { status: 400 });
  }
  if (!env.OPENWEATHER_API_KEY) {
    return new Response("Weather service unavailable.", { status: 503 });
  }

  const url = new URL("https://api.openweathermap.org/data/2.5/weather");
  url.search = new URLSearchParams({
    lat: Number(lat).toFixed(4), lon: Number(lon).toFixed(4),
    units: "imperial", appid: env.OPENWEATHER_API_KEY
  });
  try {
    const response = await fetch(url.toString(), {
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
      headers: { Accept: "application/json", "User-Agent": "AgTech-Weather-Dashboard/1.0" }
    });
    if (!response.ok) {
      console.warn("OpenWeather HTTP status", response.status);
      return new Response("Weather service unavailable.", { status: response.status === 429 ? 429 : 502 });
    }
    const { name, weather, main, dt } = await response.json();
    return new Response(JSON.stringify({ name, weather, main, dt }), {
      headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" }
    });
  } catch (error) {
    console.warn("OpenWeather request failed", error.name);
    return new Response("Weather service unavailable.", { status: 502 });
  }
}

export function serve(request, env, files) {
  const url = new URL(request.url);
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed.", { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  if (url.pathname === "/api/weather") return currentWeather(url.searchParams, env);
  const path = url.pathname === "/" ? "/index.html" : url.pathname;
  if (!Object.hasOwn(files, path)) return new Response("Page not found.", { status: 404 });
  const { body, type } = files[path];
  return new Response(request.method === "HEAD" ? null : body, { headers: { "Content-Type": type } });
}

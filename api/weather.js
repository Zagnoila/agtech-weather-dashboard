function validCoordinate(value, limit) {
  return typeof value === "string" && value.trim() !== "" && Math.abs(Number(value)) <= limit;
}

module.exports = async function weather(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    return response.status(405).end();
  }

  const { lat, lon } = request.query;
  if (!validCoordinate(lat, 90) || !validCoordinate(lon, 180)) {
    return response.status(400).send("Enter valid coordinates.");
  }

  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) return response.status(503).send("Weather unavailable.");
  const query = new URLSearchParams({ lat, lon, units: "imperial", appid: key });
  try {
    const result = await fetch("https://api.openweathermap.org/data/2.5/weather?" + query, {
      redirect: "error", signal: AbortSignal.timeout(10000)
    });
    if (!result.ok) {
      return response.status(result.status === 429 ? 429 : 502).send("Weather unavailable.");
    }
    const { name, main, weather, dt } = await result.json();
    response.setHeader("Cache-Control", "public, max-age=300");
    return response.status(200).json({ name, main, weather, dt });
  } catch {
    return response.status(502).send("Weather unavailable.");
  }
};

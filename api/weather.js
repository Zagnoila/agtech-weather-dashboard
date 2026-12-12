import { currentWeather } from "../server.mjs";

// Vercel runs this function on the server. Only the readings reach the browser.
export default async function weatherHandler(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    return response.status(405).end();
  }

  const url = new URL(request.url, "http://localhost");
  const result = await currentWeather(url.searchParams, process.env);
  for (const [name, value] of result.headers) response.setHeader(name, value);
  response.status(result.status).end(request.method === "HEAD" ? undefined : await result.text());
}

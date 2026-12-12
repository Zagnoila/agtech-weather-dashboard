# AgTech Weather Dashboard

[Open the live weather dashboard on Vercel](https://agtech-weather-dashboard.vercel.app/)

Open the dashboard to see the latest available New York weather in Fahrenheit. The card shows the weather icon, temperature, feels-like temperature, condition, and place. The observation time below the card uses your local time zone. Open **Weather settings** to try other coordinates. For London, enter latitude `51.5074` and longitude `-0.1278`, then select **Get weather**.

## How it works

The browser sends the coordinates to the site's `/api/weather` route. A Vercel Function adds its private API key and requests [OpenWeather current weather](https://openweathermap.org/api/current) with imperial units. Successful readings can be reused for five minutes. Every visitor can use the public dashboard without a key or account.

- `index.html` defines the card and coordinate form.
- `style.css` applies the dark green and yellow palette.
- `script.js` reads the JSON response, then displays the location, weather icon, temperature, feels-like temperature, and condition.
- `server.mjs` validates coordinates and calls OpenWeather.
- `api/weather.js` is the Vercel Function for the weather request.
- `scripts/build.mjs` copies the HTML, JavaScript, and CSS into the public output directory.

## Run a separate copy locally

Install Node.js 22.9 or later. In a terminal, open this project folder and run `cp .env.example .env`. In a text editor, add your own OpenWeather key after `OPENWEATHER_API_KEY=` in the local `.env` file. Run `npm run dev` and open the local address printed in the terminal. The published dashboard is ready to use without this setup.

# Weather API

[Open the weather dashboard](https://agtech-weather-dashboard.vercel.app/)

This AgTech code-along shows the current weather in New York. Open **Weather settings** and enter a latitude and longitude to check another place.

The page and its styles are in `public/index.html`. The script at the bottom uses `fetch()` to get the temperature, feels-like temperature, condition, and city. The Vercel function in `api/weather.js` requests the data from OpenWeather using a private `OPENWEATHER_API_KEY`.

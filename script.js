
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherContainer = document.getElementById("weatherContainer");
const forecastSection = document.getElementById("forecastSection");
const errorMessage = document.getElementById("errorMessage");

// Weather descriptions and icons
function getWeatherInfo(code) {
    if (code === 0) return { text: "Clear Sky", icon: "☀️" };
    if (code <= 2) return { text: "Partly Cloudy", icon: "🌤️" };
    if (code === 3) return { text: "Cloudy", icon: "☁️" };
    if (code <= 48) return { text: "Foggy", icon: "🌫️" };
    if (code <= 57) return { text: "Drizzle", icon: "🌦️" };
    if (code <= 67) return { text: "Rainy", icon: "🌧️" };
    if (code <= 77) return { text: "Snowy", icon: "❄️" };
    if (code <= 82) return { text: "Rain Showers", icon: "🌦️" };
    if (code <= 86) return { text: "Snow Showers", icon: "🌨️" };
    if (code <= 99) return { text: "Thunderstorm", icon: "⛈️" };

    return { text: "Unknown", icon: "🌡️" };
}

// Search city
async function getWeather() {
    const city = cityInput.value.trim();

    errorMessage.textContent = "";
    forecastSection.innerHTML = "";

    if (city === "") {
        errorMessage.textContent = "Please enter a city name!";
        return;
    }

    weatherContainer.innerHTML = "<p>Loading weather...</p>";

    try {
        // Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city.");
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get weather data
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const weatherData = await weatherResponse.json();

        displayWeather(location, weatherData);

    } catch (error) {
        weatherContainer.innerHTML = "";
        forecastSection.innerHTML = "";
        errorMessage.textContent = error.message ||
            "Something went wrong. Please try again.";
    }
}

// Display current weather
function displayWeather(location, data) {
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);

    weatherContainer.innerHTML = `
        <div class="welcome">
            <h2>${location.name}, ${location.country}</h2>
            <div style="font-size:65px; margin:15px;">${info.icon}</div>
            <h1 style="font-size:55px;">
                ${Math.round(current.temperature_2m)}°C
            </h1>
            <h3>${info.text}</h3>

            <p style="margin-top:20px;">
                Feels Like: ${Math.round(current.apparent_temperature)}°C
            </p>

            <p style="margin-top:10px;">
                Humidity: ${current.relative_humidity_2m}%
            </p>

            <p style="margin-top:10px;">
                Wind Speed: ${current.wind_speed_10m} km/h
            </p>
        </div>
    `;

    displayForecast(data.daily);
}

// Display 5-day forecast
function displayForecast(daily) {
    forecastSection.innerHTML = "<h2 style='grid-column:1/-1; text-align:center; color:#38bdf8;'>5-Day Forecast</h2>";

    daily.time.forEach((date, index) => {
        const info = getWeatherInfo(daily.weather_code[index]);

        const card = document.createElement("div");
        card.classList.add("forecast-card");

        card.innerHTML = `
            <h3>${new Date(date + "T00:00:00").toLocaleDateString("en-US", {
                weekday: "short"
            })}</h3>

            <div style="font-size:35px; margin:12px;">
                ${info.icon}
            </div>

            <p>${info.text}</p>

            <p style="margin-top:10px;">
                High: ${Math.round(daily.temperature_2m_max[index])}°C
            </p>

            <p>
                Low: ${Math.round(daily.temperature_2m_min[index])}°C
            </p>
        `;

        forecastSection.appendChild(card);
    });
}

// Search button event
searchBtn.addEventListener("click", getWeather);

// Enter key event
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

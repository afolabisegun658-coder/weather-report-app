const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");

const forecastContainer = document.getElementById("forecast");

const errorDiv = document.getElementById("error");
const loading = document.getElementById("loading");


/**
 * Converts WMO weather code to icon and description
 */
function getWeatherDescription(code) {

    const weatherCodes = {

        0: ["Clear Sky", "☀"],

        1: ["Partly Cloudy", "⛅"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Partly Cloudy", "⛅"],

        45: ["Foggy", "🌫"],
        48: ["Foggy", "🌫"],

        51: ["Drizzle", "🌦"],
        53: ["Drizzle", "🌦"],
        55: ["Drizzle", "🌦"],

        61: ["Rain", "🌧"],
        63: ["Rain", "🌧"],
        65: ["Rain", "🌧"],

        71: ["Snow", "❄"],
        73: ["Snow", "❄"],
        75: ["Snow", "❄"],

        80: ["Rain Showers", "🌦"],
        81: ["Rain Showers", "🌦"],
        82: ["Rain Showers", "🌦"],

        95: ["Thunderstorm", "⛈"]
    };

    return weatherCodes[code] || ["Unknown", "❔"];
}


/**
 * Fetch city coordinates from Open-Meteo geocoding API
 */
async function getCoordinates(city) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`;

    const response = await fetch(url);

    const data = await response.json();

    if (!data.results) {
        throw new Error("City not found");
    }

    return data.results[0];
}


/**
 * Fetch weather data using latitude and longitude
 */
async function getWeather(lat, lon) {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;

    const response = await fetch(url);

    return await response.json();
}


/**
 * Display current weather information
 */
function displayCurrentWeather(data, city, country) {

    const weather =
        getWeatherDescription(data.current.weather_code);

    cityName.textContent =
        `${city}, ${country}`;

    temperature.textContent =
        `${Math.round(data.current.temperature_2m)}°C`;

    description.textContent =
        weather[0];

    weatherIcon.textContent =
        weather[1];

    humidity.textContent =
        `${data.current.relative_humidity_2m}%`;

    wind.textContent =
        `${data.current.wind_speed_10m} km/h`;
}


/**
 * Display 5-day forecast
 */
function displayForecast(daily) {

    forecastContainer.innerHTML = "";

    for (let i = 0; i < 5; i++) {

        const weather =
            getWeatherDescription(daily.weather_code[i]);

        const day =
            new Date(daily.time[i]).toLocaleDateString(
                "en-US",
                { weekday: "long" }
            );

        const card =
            document.createElement("div");

        card.classList.add("forecast-card");

        card.innerHTML = `
            <div>${day}</div>
            <div>${weather[1]}</div>
            <div>
                H: ${Math.round(daily.temperature_2m_max[i])}°C
            </div>
            <div>
                L: ${Math.round(daily.temperature_2m_min[i])}°C
            </div>
        `;

        forecastContainer.appendChild(card);
    }
}


/**
 * Display error messages
 */
function showError(message) {

    errorDiv.textContent = message;
}


/**
 * Main search handler
 */
async function handleSearch() {

    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    try {

        errorDiv.textContent = "";

        loading.classList.remove("hidden");

        const location =
            await getCoordinates(city);

        const weather =
            await getWeather(
                location.latitude,
                location.longitude
            );

        displayCurrentWeather(
            weather,
            location.name,
            location.country
        );

        displayForecast(weather.daily);

    } catch (error) {

        showError("City not found.");

    } finally {

        loading.classList.add("hidden");
    }
}


/**
 * Search button click event
 */
searchBtn.addEventListener(
    "click",
    handleSearch
);


/**
 * Enter key search support
 */
cityInput.addEventListener(
    "keypress",
    function (e) {

        if (e.key === "Enter") {
            handleSearch();
        }
    }
);


// Default city on page load
handleSearch("Lagos");

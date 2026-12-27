const clock = document.querySelector("#clock");
const citySelect = document.querySelector("#city");
const loadButton = document.querySelector("#loadWeather");

const message = document.querySelector("#message");
const weather = document.querySelector("#weather");

const cityName = document.querySelector("#cityName");
const description = document.querySelector('#description');
const temperature = document.querySelector('#temperature');
const feelsLike = document.querySelector('#feelsLike');
const humidity = document.querySelector('#humidity');
const wind = document.querySelector('#wind');

const searchInput = document.querySelector("#search");

const citiesList = document.querySelector("#citiesList");

const forecast = document.querySelector("#forecast");

let cities = [];

async function findCity(name) {
    const params = new URLSearchParams({
        name: name,
        count: 5,
        language: "ru"
    }) ;

    const response = await fetch("https://geocoding-api.open-meteo.com/v1/search?" + params);

    const data = await response.json();

    return data.results || [];
}

let timer;

searchInput.addEventListener("input", function(){
    clearTimeout(timer);

    const name = searchInput.value;

    if (name.length < 3){
        cities = [];
        renderCities();
        return;
    }

    timer = setTimeout(async function(){
        const result = await findCity(name);

        if(searchInput.value !== name){
            return;
        }
        
        cities = result;

        renderCities();

        if(cities.length === 0){
            message.textContent = "Город не найден";
        }
    }, 500);
})

const weatherCodes = {
  0: "Ясное небо",
  1: "Преимущественно ясно",
  2: "Переменная облачность",
  3: "Пасмурно",
  45: "Туман",
  48: "Изморозь",
  51: "Слабая морось",
  53: "Умеренная морось",
  55: "Сильная морось",
  56: "Слабая ледяная морось",
  57: "Сильная ледяная морось",
  61: "Небольшой дождь",
  63: "Умеренный дождь",
  65: "Сильный дождь",
  66: "Слабый ледяной дождь",
  67: "Сильный ледяной дождь",
  71: "Небольшой снегопад",
  73: "Умеренный снегопад",
  75: "Сильный снегопад",
  77: "Снежные зерна",
  80: "Небольшой ливень",
  81: "Умеренный ливень",
  82: "Сильный ливень",
  85: "Небольшой ливневый снегопад",
  86: "Сильный ливневый снегопад",
  95: "Гроза",
  96: "Гроза с небольшим градом",
  99: "Гроза с сильным градом"
};

async function loadWeather(){
    const city = cities.find(city => city.name === searchInput.value);

    message.textContent = "";

    const data = await getWeatherAPI(city.latitude, city.longitude);
    renderWeather(city, data.current);

    renderForecast(data.daily);
   
}

loadButton.addEventListener("click", loadWeather);

function renderCities(){
    citiesList.innerHTML = "";
    cities.forEach((city)=>{
        const option = document.createElement("option");

        option.value = city.name;

       citiesList.append(option);
    })
}

renderCities();

function updateClock(){
    const now = new Date();

    clock.textContent = now.toLocaleString("ru-RU");
}

updateClock();

setInterval(updateClock, 1000);

async function getWeatherAPI(latitude, longitude){
    const params = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current:[
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "wind_speed_10m",
            "weather_code"
        ].join(","),

        daily:[
            "temperature_2m_min",
            "temperature_2m_max",
            "weather_code",
            "precipitation_probability_max",
            "sunrise",
            "sunset"
        ].join(","),

        timezone: "auto",
        forecast_days: 7,
        wind_speed_unit: "ms"


    });

    const url = "https://api.open-meteo.com/v1/forecast?" + params;

    const response = await fetch(url);

    const data = await response.json();

    data.daily.time.forEach ((date, index) =>{
        console.log(date);
        console.log((data.daily.temperature_2m_max[index]))
        console.log((data.daily.temperature_2m_min[index]))
        console.log(weatherCodes[data.daily.weather_code[index]])
    })

    return data;
}

function renderWeather(city, data){
    weather.hidden = false;

    cityName.textContent = city.name;

    temperature.textContent = "Температура: " + data.temperature_2m + "°C";
    feelsLike.textContent = "Ощущается как: " + data.apparent_temperature + "°C";
    humidity.textContent = "Влажность: " + data.relative_humidity_2m + "%";
    wind.textContent = "Скорость ветра: " + data.wind_speed_10m + " m/s";
    description.textContent = "Погода: " + weatherCodes[data.weather_code];
}

function renderForecast(daily){
    forecast.innerHTML = "";
    daily.time.forEach((date, index)=>{
        const card = document.createElement("div");
        const day = document.createElement("h3");
        day.textContent = formatDate(date);
        const max = document.createElement('p');

        max.textContent = "Максимум " + daily.temperature_2m_max[index];

        const min = document.createElement('p');

        min.textContent = "Минимум " + daily.temperature_2m_min[index];

        const info = document.createElement('p');

        info.textContent = weatherCodes[daily.weather_code[index]];

        const prec = document.createElement('p');

        prec.textContent = "Вероятность осадков " + daily.precipitation_probability_max[index]+"%";

        card.append(day, max, min, info, prec);

        forecast.append(card);


    })


    function formatDate(date){
        const day = new Date(date + "T00:00:00");

        return day.toLocaleDateString("ru-RU",{
            weekday: "long",
            day:"numeric",
            month:"long"
        })
    }
}

loadWeather();



// Начало домашки//

const compareBtn = document.getElementById('compareBtn');
const statusText = document.getElementById('status');
const resultSection = document.getElementById('resultSection');
const recommendationBox = document.getElementById('recommendationBox');
const tableBody = document.querySelector('#weatherTable tbody');

async function getCityCoords(cityName) {
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1&language=ru&format=json`);
  const data = await response.json();

  return data.results[0];
}

async function getWeather(lat, lon, timezone = 'auto') {
  const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&daily=temperature_2m_max,apparent_temperature_max,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,uv_index_max&timezone=' + timezone + '&forecast_days=7');
  const data = await response.json();

  return data.daily;
}

function countScore(appTemp, rain, rainProb, wind, uv) {
  let tempPoints = 50;

  if (appTemp >= 20 && appTemp <= 26) {
    tempPoints = 50;
  } else if (appTemp > 26) {
    tempPoints = 50 - (appTemp - 26) * 2;
  } else if (appTemp >= 0) {
    tempPoints = 20 + appTemp * 1.5;
  } else {
    tempPoints = 20 + appTemp * 2;
  }

  let rainPoints = 30;
  if (rain > 0.2) {
    rainPoints = 10 - rain * 5;
  } else {
    rainPoints = 30 - rainProb * 0.3;
  }
  if (rainPoints < 0) rainPoints = 0;

  let windPoints = 12;
  if (wind > 25) {
    windPoints = 12 - (wind - 25) * 0.5;
  }
  if (windPoints < 0) windPoints = 0;

  let uvPoints = 8;
  if (uv > 6) {
    uvPoints = 8 - (uv - 6) * 2;
  }
  if (uvPoints < 0) uvPoints = 0;

  let total = Math.round(tempPoints + rainPoints + windPoints + uvPoints);
  if (total < 0) {
    total = 0;
  }

  return total;
}

compareBtn.addEventListener('click', async function () {
  const city1 = document.getElementById('city1').value;
  const city2 = document.getElementById('city2').value;
  const city3 = document.getElementById('city3').value;

  if (city1 === '' || city2 === '' || city3 === '') {
    statusText.textContent = 'Пожалуйста, введите все три города!';
    return;
  }

  statusText.textContent = '';

  const citiesList = [city1, city2, city3];
  const allDays = [];

  for (let i = 0; i < citiesList.length; i++) {
    const cityInfo = await getCityCoords(citiesList[i]);
    const weather = await getWeather(cityInfo.latitude, cityInfo.longitude, cityInfo.timezone);

    for (let j = 0; j < weather.time.length; j++) {
      const date = weather.time[j];
      const temp = weather.temperature_2m_max[j];
      const appTemp = weather.apparent_temperature_max[j];
      const rain = weather.precipitation_sum[j];
      const rainProb = weather.precipitation_probability_max[j];
      const wind = weather.wind_gusts_10m_max[j];
      const uv = weather.uv_index_max[j];

      const score = countScore(appTemp, rain, rainProb, wind, uv);

      allDays.push({
        city: cityInfo.name,
        country: cityInfo.country,
        date: date,
        temp: temp,
        appTemp: appTemp,
        rain: rain,
        rainProb: rainProb,
        wind: wind,
        uv: uv,
        score: score
      });
    }
  }

  let bestDay = allDays[0];
  for (let i = 1; i < allDays.length; i++) {
    if (allDays[i].score > bestDay.score) {
      bestDay = allDays[i];
    }
  }

  tableBody.innerHTML = '';

  for (let i = 0; i < allDays.length; i++) {
    const day = allDays[i];
    const tr = document.createElement('tr');

    let badgeClass = 'badge';
    if (day === bestDay) {
      tr.className = 'best-row';
      badgeClass = 'badge winner';
    }

    tr.innerHTML =
      '<th>' + day.city + '</th>' +
      '<th>' + day.date + '</th>' +
      '<th>' + day.temp + ' °C</th>' +
      '<th>' + day.appTemp + ' °C</th>' +
      '<th>' + day.rain + ' мм (' + day.rainProb + '%)</th>' +
      '<th>' + day.wind + ' км/ч</th>' +
      '<th>' + day.uv + '</th>' +
      '<th><span class="' + badgeClass + '">' + day.score + ' из 100</span></th>';

    tableBody.append(tr);
  }

  recommendationBox.innerHTML =
    '<h2>Рекомендация для пикника</h2>'+
    '<p>Лучший город: <strong>' + bestDay.city + '</strong>, дата: <strong>' + bestDay.date + '</strong>.</p>' +
    '<p>Оценка комфорта: <span class="badge winner">' + bestDay.score + ' из 100 баллов</span></p>' +
    '<p>Ощущаемая температура: ' + bestDay.appTemp + ' °C, осадки: ' + bestDay.rain + ' мм (' + bestDay.rainProb + '%), ' +
    'порывы ветра: ' + bestDay.wind + ' км/ч, УФ-индекс: ' + bestDay.uv + '.</p>';
  
});
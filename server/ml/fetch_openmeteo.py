import requests

def fetch_open_meteo(lat: float, lon: float):
    url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": [
            "temperature_2m",
            "precipitation",
            "soil_moisture_0_to_7cm",
            "soil_moisture_7_to_28cm",
            "soil_moisture_28_to_100cm",
            "soil_moisture_100_to_255cm"
        ],
        "timezone": "auto"
    }

    response = requests.get(url, params=params, timeout=10)
    response.raise_for_status()

    data = response.json()

    # Use last available hour safely
    idx = -1

    return {
        "temperature_2m": data["hourly"]["temperature_2m"][idx],
        "rain": data["hourly"]["precipitation"][idx],
        "soil_moisture_0_to_7cm": data["hourly"]["soil_moisture_0_to_7cm"][idx],
        "soil_moisture_7_to_28cm": data["hourly"]["soil_moisture_7_to_28cm"][idx],
        "soil_moisture_28_to_100cm": data["hourly"]["soil_moisture_28_to_100cm"][idx],
        "soil_moisture_100_to_255cm": data["hourly"]["soil_moisture_100_to_255cm"][idx],
    }

# import sys
# import json
# import pandas as pd
# from inference import predict_flood_risk


# def main():
# 	# If a JSON string is passed as the first arg, use it; otherwise use a default sample.
# 	try:
# 		if len(sys.argv) > 1:
# 			data = json.loads(sys.argv[1])
# 		else:
# 			# default input for quick local testing
# 			data = {
# 				"temperature_2m": 26.18,
# 				"rain": 4.6,
# 				"soil_moisture_0_to_7cm": 0.518,
# 				"soil_moisture_7_to_28cm": 0.479,
# 				"soil_moisture_28_to_100cm": 0.475,
# 				"soil_moisture_100_to_255cm": 0.425,
# 			}

# 		df = pd.DataFrame([data])
# 		result = predict_flood_risk(df)
# 		print(json.dumps(result))

# 	except Exception as e:
# 		print(json.dumps({
# 			"error": "Python inference crash",
# 			"details": str(e)
# 		}))


# if __name__ == "__main__":
# 	main()


import sys
import json
import pandas as pd
import warnings

# Send all warnings to stderr
def warn_to_stderr(message, category, filename, lineno, file=None, line=None):
    sys.stderr.write(
        warnings.formatwarning(message, category, filename, lineno, line)
    )

warnings.showwarning = warn_to_stderr

from fetch_openmeteo import fetch_open_meteo
from inference import predict_flood_risk

import warnings
warnings.filterwarnings(
    "ignore",
    category=UserWarning,
    module="sklearn"
)

REQUIRED_FEATURES = [
    "temperature_2m",
    "rain",
    "soil_moisture_0_to_7cm",
    "soil_moisture_7_to_28cm",
    "soil_moisture_28_to_100cm",
    "soil_moisture_100_to_255cm",
]

def main():
    try:
        # ----------------------------------
        # Expect args: lat lon
        # ----------------------------------
        if len(sys.argv) < 3:
            raise ValueError("Usage: python run_inference.py <lat> <lon>")

        lat = float(sys.argv[1])
        lon = float(sys.argv[2])

        # ----------------------------------
        # Fetch Open-Meteo
        # ----------------------------------
        raw = fetch_open_meteo(lat, lon)

        weather = {
            "temperature_2m": raw["temperature_2m"],
            "rain": raw["rain"],
            "soil_moisture_0_to_7cm": raw["soil_moisture_0_to_7cm"],
            "soil_moisture_7_to_28cm": raw["soil_moisture_7_to_28cm"],
            "soil_moisture_28_to_100cm": raw["soil_moisture_28_to_100cm"],
            "soil_moisture_100_to_255cm": raw["soil_moisture_100_to_255cm"],
        }

        df = pd.DataFrame(
            [[weather[c] for c in REQUIRED_FEATURES]],
            columns=REQUIRED_FEATURES
        )

        result = predict_flood_risk(df)

        # STDOUT = JSON ONLY
        sys.stdout.write(json.dumps(result))

    except Exception as e:
        sys.stdout.write(json.dumps({
            "error": "Python inference crash",
            "details": str(e)
        }))

if __name__ == "__main__":
    main()




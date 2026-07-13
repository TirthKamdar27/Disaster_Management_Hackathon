# import requests
# import os
# import json
# from dotenv import load_dotenv

# load_dotenv()  # loads .env from server/

# SENTINEL_CLIENT_ID = os.getenv("SENTINEL_CLIENT_ID")
# SENTINEL_CLIENT_SECRET = os.getenv("SENTINEL_CLIENT_SECRET")

# TOKEN_URL = "https://services.sentinel-hub.com/oauth/token"
# PROCESS_URL = "https://services.sentinel-hub.com/api/v1/process"


# def get_access_token():
#     """Fetch OAuth access token from Sentinel Hub"""
#     r = requests.post(
#         TOKEN_URL,
#         data={
#             "grant_type": "client_credentials",
#             "client_id": SENTINEL_CLIENT_ID,
#             "client_secret": SENTINEL_CLIENT_SECRET,
#         },
#         timeout=20
#     )
#     r.raise_for_status()
#     return r.json()["access_token"]


# def fetch_sentinel_image(bbox, time_range, out_path):
#     """
#     bbox: [minLon, minLat, maxLon, maxLat]
#     time_range: (from_date, to_date) as YYYY-MM-DD
#     out_path: path to save PNG
#     """

#     access_token = get_access_token()

#     payload = {
#         "input": {
#             "bounds": {
#                 "bbox": bbox,
#                 "properties": {
#                     "crs": "http://www.opengis.net/def/crs/EPSG/0/4326"
#                 }
#             },
#             "data": [{
#                 "type": "sentinel-2-l2a",
#                 "dataFilter": {
#                     "timeRange": {
#                         "from": f"{time_range[0]}T00:00:00Z",
#                         "to": f"{time_range[1]}T23:59:59Z"
#                     },
#                     "mosaickingOrder": "mostRecent"
#                 }
#             }]
#         },
#         "output": {
#             "width": 512,
#             "height": 512,
#             "responses": [{
#                 "identifier": "default",
#                 "format": {
#                     "type": "image/png"
#                 }
#             }]
#         },
#         "evalscript": """
#         //VERSION=3
#         function setup() {
#             return {
#                 input: ["B04", "B03", "B02"],
#                 output: { bands: 3 }
#             };
#         }

#         function evaluatePixel(sample) {
#             return [sample.B04, sample.B03, sample.B02];
#         }
#         """
#     }

#     headers = {
#         "Authorization": f"Bearer {access_token}",
#         "Content-Type": "application/json"
#     }

#     r = requests.post(PROCESS_URL, headers=headers, json=payload, timeout=60)
#     r.raise_for_status()

#     with open(out_path, "wb") as f:
#         f.write(r.content)







import requests
import os
from dotenv import load_dotenv

ENV_PATH = os.path.join(os.path.dirname(__file__), "..", ".env")
load_dotenv(ENV_PATH)

SENTINEL_CLIENT_ID = os.getenv("SENTINEL_CLIENT_ID")
SENTINEL_CLIENT_SECRET = os.getenv("SENTINEL_CLIENT_SECRET")

if not SENTINEL_CLIENT_ID or not SENTINEL_CLIENT_SECRET:
    raise RuntimeError("Sentinel Hub credentials not found")

TOKEN_URL = "https://services.sentinel-hub.com/oauth/token"
PROCESS_URL = "https://services.sentinel-hub.com/api/v1/process"


def get_access_token():
    r = requests.post(
        TOKEN_URL,
        data={
            "grant_type": "client_credentials",
            "client_id": SENTINEL_CLIENT_ID,
            "client_secret": SENTINEL_CLIENT_SECRET,
        },
        timeout=15
    )
    r.raise_for_status()
    return r.json()["access_token"]


def fetch_sentinel_image(bbox, time_range, out_path):
    token = get_access_token()

    payload = {
        "input": {
            "bounds": {
                "bbox": bbox,
                "properties": {
                    "crs": "http://www.opengis.net/def/crs/EPSG/0/4326"
                }
            },
            "data": [{
                "type": "sentinel-2-l2a",
                "dataFilter": {
                    "timeRange": {
                        "from": f"{time_range[0]}T00:00:00Z",
                        "to": f"{time_range[1]}T23:59:59Z"
                    },
                    "mosaickingOrder": "mostRecent"
                }
            }]
        },
        "output": {
            "width": 512,
            "height": 512,
            "responses": [{
                "identifier": "default",
                "format": { "type": "image/png" }
            }]
        },
        "evalscript": """
        //VERSION=3
        function setup() {
            return {
                input: ["B04", "B03", "B02"],
                output: { bands: 3 }
            };
        }
        function evaluatePixel(s) {
            return [s.B04, s.B03, s.B02];
        }
        """
    }

    r = requests.post(
        PROCESS_URL,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        },
        json=payload,
        timeout=45
    )
    r.raise_for_status()

    with open(out_path, "wb") as f:
        f.write(r.content)

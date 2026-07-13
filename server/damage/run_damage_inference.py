# import sys
# import os
# from utils import colorize_mask


# import warnings
# warnings.filterwarnings("ignore")

# CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
# sys.path.insert(0, CURRENT_DIR)

# import sys
# import json
# import os
# from datetime import datetime, timedelta
# from PIL import Image
# import numpy as np

# from fetch_sentinel import fetch_sentinel_image
# from inference import load_model, run_model

# BASE_DIR = os.path.dirname(CURRENT_DIR)  
# OUTPUT_DIR = os.path.join(BASE_DIR, "outputs")
# MODEL_PATH = os.path.join(CURRENT_DIR, "model", "siamese_unet.pth")

# os.makedirs(OUTPUT_DIR, exist_ok=True)

# def main():
#     payload = json.loads(sys.argv[1])

#     city = payload["city"]
#     bbox = payload["bbox"]  

#     today = datetime.utcnow().date()
#     pre_from = (today - timedelta(days=20)).isoformat()
#     pre_to   = (today - timedelta(days=10)).isoformat()

#     post_from = (today - timedelta(days=5)).isoformat()
#     post_to   = today.isoformat()

#     pre_path = os.path.join(OUTPUT_DIR, f"{city}_pre.png")
#     post_path = os.path.join(OUTPUT_DIR, f"{city}_post.png")

#     use_fallback = False

#     try:
#         fetch_sentinel_image(bbox, (pre_from, pre_to), pre_path)
#         fetch_sentinel_image(bbox, (post_from, post_to), post_path)
#     except Exception as e:
#         print("⚠️ Sentinel failed, switching to local test images:", str(e))
#         use_fallback = True

#     if use_fallback:
#         pre_path = os.path.join(CURRENT_DIR, "test_images", "Germany_pre.tif")
#         post_path = os.path.join(CURRENT_DIR, "test_images", "Germany_post.tif")



#     pre_img = Image.open(pre_path).convert("RGB")
#     post_img = Image.open(post_path).convert("RGB")

#     # 🔍 DEBUG: check whether Sentinel actually returned data
#     # print("Pre image mean:", np.array(pre_img).mean())
#     # print("Post image mean:", np.array(post_img).mean())

#     model = load_model(MODEL_PATH)
#     mask = run_model(model, pre_img, post_img)

#     mask_path = os.path.join(OUTPUT_DIR, f"{city}_damage_mask.png")

#     color_mask = colorize_mask(mask)
#     Image.fromarray(color_mask).save(mask_path)
#     print(json.dumps({
#         "city": city,
#         "maskUrl": f"/outputs/{city}_damage_mask.png",
#         "bbox": bbox
#     }))

# if __name__ == "__main__":
#     main()



import sys
import os
import json
from datetime import datetime, timedelta
from PIL import Image
import numpy as np
import warnings

warnings.filterwarnings("ignore")

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_DIR = os.path.dirname(CURRENT_DIR)
OUTPUT_DIR = os.path.join(BASE_DIR, "outputs")
MODEL_PATH = os.path.join(CURRENT_DIR, "model", "siamese_unet.pth")

os.makedirs(OUTPUT_DIR, exist_ok=True)

from fetch_sentinel import fetch_sentinel_image
from inference import load_model, run_model
from utils import colorize_mask


def load_rgb(path):
    img = Image.open(path)
    if img.mode != "RGB":
        img = img.convert("RGB")
    img = img.resize((512, 512))
    return img


def main():
    try:
        payload = json.loads(sys.argv[1])
        city = payload["city"]
        bbox = payload["bbox"]

        today = datetime.utcnow().date()
        pre_range = (
            (today - timedelta(days=20)).isoformat(),
            (today - timedelta(days=10)).isoformat(),
        )
        post_range = (
            (today - timedelta(days=5)).isoformat(),
            today.isoformat(),
        )

        pre_path = os.path.join(OUTPUT_DIR, f"{city}_pre.png")
        post_path = os.path.join(OUTPUT_DIR, f"{city}_post.png")

        use_fallback = False

        try:
            fetch_sentinel_image(bbox, pre_range, pre_path)
            fetch_sentinel_image(bbox, post_range, post_path)
        except Exception as e:
            print("Sentinel failed, fallback used:", str(e), file=sys.stderr)
            use_fallback = True

        if use_fallback:
            pre_path = os.path.join(CURRENT_DIR, "test_images", "Germany_pre.tif")
            post_path = os.path.join(CURRENT_DIR, "test_images", "Germany_post.tif")

        pre_img = load_rgb(pre_path)
        post_img = load_rgb(post_path)

        model = load_model(MODEL_PATH)
        mask = run_model(model, pre_img, post_img)

        color_mask = colorize_mask(mask)
        mask_path = os.path.join(OUTPUT_DIR, f"{city}_damage_mask.png")
        Image.fromarray(color_mask).save(mask_path)

        print(json.dumps({
            "city": city,
            "maskUrl": f"/outputs/{city}_damage_mask.png",
            "bbox": bbox,
            "source": "fallback" if use_fallback else "sentinel"
        }))

    except Exception as e:
        # 🔴 ALWAYS return JSON
        print(json.dumps({
            "error": str(e)
        }))



if __name__ == "__main__":
    main()

import os
import numpy as np
from PIL import Image
import warnings
from utils import colorize_mask


warnings.filterwarnings("ignore")

from inference import load_model, run_model

# ---------------------------------
# Paths
# ---------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "siamese_unet.pth")

PRE_IMG_PATH = os.path.join(BASE_DIR, "test_images", "Germany_pre.tif")
POST_IMG_PATH = os.path.join(BASE_DIR, "test_images", "Germany_post.tif")

OUTPUT_PATH = os.path.join(BASE_DIR, "test_images", "germany_damage_mask.png")

# ---------------------------------
# Load TIF images
# ---------------------------------
def load_tif_rgb(path):
    img = Image.open(path)

    # Force RGB (handles 3-band TIF correctly)
    if img.mode != "RGB":
        img = img.convert("RGB")

    # Resize to training size
    img = img.resize((512, 512))

    return img


pre_img = load_tif_rgb(PRE_IMG_PATH)
post_img = load_tif_rgb(POST_IMG_PATH)

# ---------------------------------
# Debug: check pixel statistics
# ---------------------------------
print("Pre mean:", np.array(pre_img).mean())
print("Post mean:", np.array(post_img).mean())

# ---------------------------------
# Load model
# ---------------------------------
model = load_model(MODEL_PATH)

# ---------------------------------
# Run inference
# ---------------------------------
mask = run_model(model, pre_img, post_img)

print("Unique mask values:", np.unique(mask))

# ---------------------------------
# Save output
# ---------------------------------
color_mask = colorize_mask(mask)
Image.fromarray(color_mask).save(OUTPUT_PATH)

print("✅ Mask saved to:", OUTPUT_PATH)

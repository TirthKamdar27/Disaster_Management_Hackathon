# import torch
# import torch.nn.functional as F
# import numpy as np
# from PIL import Image

# from model import SiameseUNet  # we’ll add this next

# DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# def load_model(model_path):
#     model = SiameseUNet().to(DEVICE)
#     state = torch.load(model_path, map_location=DEVICE)
#     model.load_state_dict(state, strict=False)
#     model.eval()
#     return model    

# def run_model(model, pre_img, post_img):
#     model.eval()

#     # Convert PIL → numpy
#     pre = np.array(pre_img).astype(np.float32) / 255.0
#     post = np.array(post_img).astype(np.float32) / 255.0

#     # HWC → CHW
#     pre = torch.from_numpy(pre).permute(2, 0, 1)
#     post = torch.from_numpy(post).permute(2, 0, 1)

#     # Diff channel
#     diff = post - pre

#     # Stack → 9 channels
#     x = torch.cat([pre, post, diff], dim=0).unsqueeze(0).to(DEVICE)

#     with torch.no_grad():
#         out = model(x)
#         pred = torch.argmax(out, dim=1).squeeze().cpu().numpy()

#     return pred


import torch
import numpy as np
from PIL import Image
import torchvision.transforms.functional as TF

from model import SiameseUNet

# =====================================================
# CONFIG
# =====================================================

TARGET_SIZE = 512
TILE_SIZE = 512
TILE_OVERLAP = 64  # pixels
USE_TILED_INFERENCE = True  # 🔑 toggle

# =====================================================
# MODEL LOADING
# =====================================================

def load_model(model_path: str):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    model = SiameseUNet(
        n_channels=9,
        n_classes=5,
        bilinear=True
    )

    state = torch.load(model_path, map_location=device)
    model.load_state_dict(state, strict=False)  # deployment-safe
    model.to(device)
    model.eval()

    return model

# =====================================================
# SINGLE TILE INFERENCE (matches Colab exactly)
# =====================================================

def infer_tile(model, pre_img, post_img):
    device = next(model.parameters()).device

    pre = torch.tensor(
        np.array(pre_img),
        dtype=torch.float32
    ).permute(2, 0, 1) / 255.0

    post = torch.tensor(
        np.array(post_img),
        dtype=torch.float32
    ).permute(2, 0, 1) / 255.0

    diff = post - pre
    inp = torch.cat([pre, post, diff], dim=0).unsqueeze(0).to(device)

    with torch.no_grad():
        logits = model(inp)
        pred = torch.argmax(logits, dim=1)

    return pred.squeeze().cpu().numpy().astype(np.uint8)

# =====================================================
# TILE-BASED INFERENCE
# =====================================================

def tiled_inference(model, pre_img, post_img):
    w, h = pre_img.size

    # pad so divisible by TILE_SIZE
    pad_w = (TILE_SIZE - w % TILE_SIZE) % TILE_SIZE
    pad_h = (TILE_SIZE - h % TILE_SIZE) % TILE_SIZE

    pre_img = TF.pad(pre_img, (0, 0, pad_w, pad_h))
    post_img = TF.pad(post_img, (0, 0, pad_w, pad_h))

    W, H = pre_img.size

    stride = TILE_SIZE - TILE_OVERLAP

    # store votes
    vote_map = np.zeros((H, W, 5), dtype=np.uint16)

    for y in range(0, H - TILE_SIZE + 1, stride):
        for x in range(0, W - TILE_SIZE + 1, stride):
            pre_tile = pre_img.crop((x, y, x + TILE_SIZE, y + TILE_SIZE))
            post_tile = post_img.crop((x, y, x + TILE_SIZE, y + TILE_SIZE))

            pred = infer_tile(model, pre_tile, post_tile)

            for cls in range(5):
                vote_map[y:y+TILE_SIZE, x:x+TILE_SIZE, cls] += (pred == cls)

    final_mask = np.argmax(vote_map, axis=2).astype(np.uint8)

    return final_mask[:h, :w]  # remove padding

# =====================================================
# ENTRY POINT USED BY BACKEND
# =====================================================

def run_model(model, pre_img: Image.Image, post_img: Image.Image):
    """
    Backend inference entry.
    Automatically uses tiled inference.
    """

    # resize shortest side to TARGET_SIZE while preserving ratio
    pre_img = TF.resize(pre_img, TARGET_SIZE)
    post_img = TF.resize(post_img, TARGET_SIZE)

    if USE_TILED_INFERENCE:
        return tiled_inference(model, pre_img, post_img)
    else:
        return infer_tile(model, pre_img, post_img)




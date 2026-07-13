import numpy as np

CLASS_COLORS = {
    0: (0, 0, 0),        # Background
    1: (255, 0, 0),      # Non-flooded building
    2: (0, 0, 255),      # Flooded building
    3: (255, 255, 0),    # Non-flooded road
    4: (0, 255, 255),    # Flooded road
}

def colorize_mask(mask: np.ndarray):
    # 🔒 HARD SAFETY CHECKS
    if mask is None or mask.ndim != 2:
        raise ValueError(f"Invalid mask shape: {None if mask is None else mask.shape}")

    # Clamp invalid classes
    mask = np.clip(mask, 0, max(CLASS_COLORS.keys()))

    h, w = mask.shape
    color_mask = np.zeros((h, w, 3), dtype=np.uint8)

    for cls, color in CLASS_COLORS.items():
        color_mask[mask == cls] = color

    return color_mask

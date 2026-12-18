"""Builds the paired report images from raw capture.js output.

Usage: python3 -I compose-screenshots.py <rawOutDir> <reportScreenshotsDir>

<rawOutDir> contains the capture.js output directories (vscode-side,
lvce-side, vscode-inline, lvce-inline, vscode-behaviors, lvce-behaviors).
Every matrix image becomes one "VS Code | Lvce Editor" composite, scaled to a
common height and reduced to a palette PNG to keep the repository small.
Requires Pillow.
"""

import os
import sys

from PIL import Image, ImageDraw, ImageFont

HEIGHT = 800
LABEL_HEIGHT = 28
GAP = 12
BACKGROUND = (40, 44, 52)
LABEL_COLOR = (230, 230, 230)


def load_font():
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
    ):
        if os.path.exists(path):
            return ImageFont.truetype(path, 16)
    return ImageFont.load_default()


FONT = load_font()


def scaled(path, height):
    image = Image.open(path).convert("RGB")
    width = round(image.width * height / image.height)
    return image.resize((width, height), Image.LANCZOS)


def save(image, target):
    os.makedirs(os.path.dirname(target), exist_ok=True)
    image.quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(target, optimize=True)


def compose(left_path, right_path, left_label, right_label, target, height=HEIGHT):
    images = []
    for path, label in ((left_path, left_label), (right_path, right_label)):
        if path and os.path.exists(path):
            images.append((scaled(path, height), label))
        else:
            placeholder = Image.new("RGB", (round(height * 1.3), height), BACKGROUND)
            ImageDraw.Draw(placeholder).text((20, 20), "(not captured)", fill=LABEL_COLOR, font=FONT)
            images.append((placeholder, label))
    width = sum(image.width for image, _ in images) + GAP
    result = Image.new("RGB", (width, height + LABEL_HEIGHT), BACKGROUND)
    draw = ImageDraw.Draw(result)
    x = 0
    for image, label in images:
        draw.text((x + 8, 5), label, fill=LABEL_COLOR, font=FONT)
        result.paste(image, (x, LABEL_HEIGHT))
        x += image.width + GAP
    save(result, target)


def main():
    raw, out = sys.argv[1], sys.argv[2]
    vscode_label = "VS Code 1.151.0"
    lvce_label = "Lvce Editor 0.129.23 (diff-view 3.41.0)"
    for mode in ("side", "inline"):
        vscode_dir = os.path.join(raw, f"vscode-{mode}", "editor")
        lvce_dir = os.path.join(raw, f"lvce-{mode}", "editor")
        names = sorted(set(os.listdir(vscode_dir)) | set(os.listdir(lvce_dir)))
        for name in names:
            case = name[: -len(".png")]
            compose(
                os.path.join(vscode_dir, name),
                os.path.join(lvce_dir, name),
                f"{vscode_label} - {mode}",
                f"{lvce_label} - {mode}",
                os.path.join(out, "matrix", f"{case}--{mode}.png"),
            )
    for editor in ("vscode", "lvce"):
        directory = os.path.join(raw, f"{editor}-behaviors", "behaviors")
        if not os.path.isdir(directory):
            continue
        for name in sorted(os.listdir(directory)):
            image = scaled(os.path.join(directory, name), 700)
            save(image, os.path.join(out, "behaviors", f"{editor}--{name}"))


if __name__ == "__main__":
    main()

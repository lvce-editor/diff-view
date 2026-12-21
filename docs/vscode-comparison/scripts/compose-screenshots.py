"""Builds the paired report images from the raw capture output.

Usage: python3 -I compose-screenshots.py <rawOutDir> <reportScreenshotsDir> <vscodeLabel> <lvceLabel>

<rawOutDir> contains the output directories of capture.js (static-vscode,
static-lvce), behaviors.js (behaviors-vscode, behaviors-lvce) and styles.js
(styles-vscode, styles-lvce). Every screenshot that exists for either editor
becomes one "VS Code | Lvce Editor" composite, scaled to a common height and
reduced to a palette PNG to keep the repository small. Requires Pillow.
"""

import os
import sys

from PIL import Image, ImageDraw, ImageFont

LABEL_HEIGHT = 26
GAP = 10
BACKGROUND = (40, 44, 52)
LABEL_COLOR = (230, 230, 230)


def load_font():
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
    ):
        if os.path.exists(path):
            return ImageFont.truetype(path, 15)
    return ImageFont.load_default()


FONT = load_font()


def scaled(path, height):
    image = Image.open(path).convert("RGB")
    if image.height == height:
        return image
    width = round(image.width * height / image.height)
    return image.resize((width, height), Image.LANCZOS)


def save(image, target, colors):
    os.makedirs(os.path.dirname(target), exist_ok=True)
    image.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(target, optimize=True)


def compose(left_path, right_path, left_label, right_label, target, height, colors=64):
    images = []
    for path, label in ((left_path, left_label), (right_path, right_label)):
        if path and os.path.exists(path):
            images.append((scaled(path, height), label))
        else:
            placeholder = Image.new("RGB", (round(height * 1.33), height), BACKGROUND)
            ImageDraw.Draw(placeholder).text((20, 20), "(nothing captured: see the notes)", fill=LABEL_COLOR, font=FONT)
            images.append((placeholder, label))
    width = sum(image.width for image, _ in images) + GAP
    result = Image.new("RGB", (width, height + LABEL_HEIGHT), BACKGROUND)
    draw = ImageDraw.Draw(result)
    x = 0
    for image, label in images:
        draw.text((x + 8, 5), label, fill=LABEL_COLOR, font=FONT)
        result.paste(image, (x, LABEL_HEIGHT))
        x += image.width + GAP
    save(result, target, colors)


def pair_directory(vscode_dir, lvce_dir, out_dir, vscode_label, lvce_label, height, suffix_filter=None):
    names = set()
    for directory in (vscode_dir, lvce_dir):
        if os.path.isdir(directory):
            names |= {n for n in os.listdir(directory) if n.endswith(".png")}
    count = 0
    for name in sorted(names):
        if name.endswith("--inline-scrolled.png") or (name.endswith("--open.png") and (name.startswith("files__small__") or name.startswith("files__lang__"))):
            continue
        if suffix_filter and not suffix_filter(name):
            continue
        compose(
            os.path.join(vscode_dir, name),
            os.path.join(lvce_dir, name),
            vscode_label,
            lvce_label,
            os.path.join(out_dir, name),
            height,
        )
        count += 1
    return count


def main():
    raw, out, vscode_label, lvce_label = sys.argv[1:5]
    count = pair_directory(
        os.path.join(raw, "static-vscode", "editor"),
        os.path.join(raw, "static-lvce", "editor"),
        os.path.join(out, "matrix"),
        vscode_label,
        lvce_label,
        480,
    )
    count += pair_directory(
        os.path.join(raw, "behaviors-vscode", "behaviors"),
        os.path.join(raw, "behaviors-lvce", "behaviors"),
        os.path.join(out, "behaviors"),
        vscode_label,
        lvce_label,
        500,
    )
    count += pair_directory(
        os.path.join(raw, "styles-vscode"),
        os.path.join(raw, "styles-lvce"),
        os.path.join(out, "styles"),
        vscode_label,
        lvce_label,
        260,
        lambda name: name.startswith("closeup-"),
    )
    # the Source Control views (VS Code keeps one per repository, Lvce one per case)
    for repo in ("files", "edge"):
        lvce_full = os.path.join(raw, "static-lvce", "full")
        lvce_any = sorted(n for n in os.listdir(lvce_full) if n.startswith(f"{repo}__") and n.endswith("--open.png")) if os.path.isdir(lvce_full) else []
        compose(
            os.path.join(raw, "static-vscode", "full", f"_source-control--{repo}.png"),
            os.path.join(lvce_full, lvce_any[0]) if lvce_any else None,
            vscode_label,
            lvce_label,
            os.path.join(out, "source-control", f"{repo}.png"),
            560,
        )
        count += 1
    print(f"wrote {count} composite images to {out}")


if __name__ == "__main__":
    main()

"""Точки для анимаций /v2: src/assets/*.webp -> src/assets/dots/*.bin. Запускать, только если картинка поменялась.

pip install numpy pillow scipy && python3 scripts/extract-dots.py

Формат: u16 ширина, u16 высота, u8 цветов, палитра RGB, затем по 7 байт на точку:
u16 x*16, u16 y*16, u8 r*20, u8 цвет, u8 группа.
"""
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree

ASSETS = Path(__file__).resolve().parent.parent / 'src/assets'
SCALE = 3


def find_dots(name, background=(255, 255, 255), crop=(0, 0)):
    image = Image.open(ASSETS / f'{name}.webp').convert('RGBA')
    image = image.crop((*crop, *image.size))
    width, height = image.size
    big = np.array(image.resize((width * SCALE, height * SCALE), Image.BICUBIC)).astype(float)
    alpha = big[..., 3:] / 255
    paper = np.array(background, float)
    rgb = big[..., :3] * alpha + paper * (1 - alpha)
    contrast = np.abs(paper - rgb).max(2)
    # Порог от местного максимума, чтобы не терять бледные точки.
    mask = (contrast > ndimage.maximum_filter(contrast, size=9 * SCALE) * 0.5) & (contrast > 14)
    depth = ndimage.distance_transform_edt(mask)
    soft = ndimage.gaussian_filter(depth, 1.0)
    peaks = (soft == ndimage.maximum_filter(soft, size=2 * SCALE + 1)) & (depth > 1.6)
    labels, count = ndimage.label(peaks, structure=np.ones((3, 3)))
    dots = []
    for y, x in ndimage.center_of_mass(peaks, labels, range(1, count + 1)):
        cell = round(y), round(x)
        dots.append((x / SCALE, y / SCALE, depth[cell] / SCALE + 0.12, *rgb[cell]))
    dots = np.array(dots)
    tree = cKDTree(dots[:, :2])
    keep = np.ones(len(dots), bool)
    for i in np.argsort(-dots[:, 2]):
        if keep[i]:
            for j in tree.query_ball_point(dots[i, :2], dots[i, 2] * 0.8):
                keep[j] = keep[j] and j == i
    return (width, height), dots[keep]


def save(name, size, dots, groups, colors=16):
    pixels = Image.fromarray(dots[:, 3:].clip(0, 255).astype('uint8')[None])
    indexed = pixels.quantize(colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    palette = np.array(indexed.getpalette()[: colors * 3]).reshape(-1, 3)
    index = np.array(indexed)[0]
    # Светлые рисуем первыми, тёмные сверху.
    order = np.argsort(-palette.sum(1))
    rank = np.argsort(order)
    out = struct.pack('<HHB', *size, len(palette)) + palette[order].astype('uint8').tobytes()
    for (x, y, r, *_), color, group in zip(dots, index, groups):
        out += struct.pack('<HHBBB', round(x * 16), round(y * 16), round((r + 0.13) * 20), rank[color], group)
    (ASSETS / 'dots' / f'{name}.bin').write_bytes(out)
    print(name, size, len(dots), 'точек', len(out), 'байт')


def is_red(dots):
    return dots[:, 3] - dots[:, 4] > 40


def burn():
    size, dots = find_dots('art-burn')
    # 0: стоит, 1: облако, 2: красные в сетке внизу.
    save('burn', size, dots, np.where(is_red(dots), np.where(dots[:, 1] < 478, 1, 2), 0))


def partners():
    size, dots = find_dots('art-partners')
    save('partners', size, dots, (dots[:, 0] > size[0] / 2).astype(int))


def crowd():
    size, dots = find_dots('crowd', background=(243, 242, 239), crop=(950, 370))
    save('crowd', size, dots, np.zeros(len(dots), int))


def network():
    size, dots = find_dots('art-network')
    thin = dots[:, 2] < 2.6
    people, links = dots[~thin], dots[thin]
    # Человек: тело и голова над ним.
    # По вертикали мерим мягче: между головой и телом есть зазор.
    flat = people[:, :2] * [1, 0.7]
    tree = cKDTree(flat)
    group = np.full(len(people), -1)
    count = 0
    for start in range(len(people)):
        if group[start] >= 0:
            continue
        stack = [start]
        group[start] = count
        while stack:
            i = stack.pop()
            for j in tree.query_ball_point(flat[i], 24):
                if group[j] < 0:
                    group[j] = count
                    stack.append(j)
        count += 1
    # 0..99: чёрные, 100..: красные.
    red = is_red(people)
    names = {}
    for g in range(count):
        side = bool(red[group == g].mean() > 0.5)
        names[g] = (100 if side else 0) + sum(1 for v in names.values() if (v >= 100) == side)
    assert count == 22, f'ожидали 22 человека, нашли {count}'
    # Линии: цепочки точек с одинаковым шагом.
    left = list(range(len(links)))
    points = links[:, :2]
    edges = []
    while True:
        best = []
        for i in left:
            for j in left:
                step = points[j] - points[i]
                if step[0] < 0 or not 13.5 < np.hypot(*step) < 17.5:
                    continue
                chain = [i, j]
                while True:
                    mean = (points[chain[-1]] - points[i]) / (len(chain) - 1)
                    near = [k for k in left if k not in chain and np.hypot(*(points[k] - points[chain[-1]] - mean)) < 2]
                    if not near:
                        break
                    chain.append(near[0])
                if len(chain) > len(best):
                    best = chain
        if len(best) < 3:
            break
        a, b = points[best[0]], points[best[-1]]
        edges.append([*(round(float(v), 1) for v in (*a, *b)), len(best), int(is_red(links[best]).mean() > 0.5)])
        left = [k for k in left if k not in best]
    (ASSETS / 'dots/network-links.json').write_text(json.dumps(edges, separators=(',', ':')) + '\n')
    # Одиночные точки линий просто стоят на месте: группа 255.
    save('network', size, np.vstack([people, links[left]]), [names[g] for g in group] + [255] * len(left), colors=8)
    print('линий', len(edges), 'точек вне линий', len(left))


if __name__ == '__main__':
    burn()
    partners()
    crowd()
    network()

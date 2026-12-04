"""k-means своими руками: собор в 4 цветах. Run from starter with a clean Python process."""

# S13-C01
from pathlib import Path

import numpy as np
from sklearn.cluster import KMeans

folder = Path.cwd()
while folder.name in ("notebooks", "solutions"):
    folder = folder.parent
if folder.name != "starter":
    folder = folder / "starter"
photo = np.load(folder / "data/cathedral.npz")["pixels"]
pixels = photo.reshape(-1, 3).astype(float)
print("Фото:", photo.shape)
print("Пикселей:", len(pixels))
print("Разных цветов:", len(np.unique(pixels, axis=0)))
print("Небо:", photo[10, 20], "кирпич:", photo[135, 89])


# S13-C02
def nearest(pixels, centers):
    distance = ((pixels[:, None, :] - centers[None, :, :]) ** 2).sum(axis=2)
    return distance.argmin(axis=1)


def miss(pixels, centers, group):
    return float(np.sqrt(((pixels - centers[group]) ** 2).sum(axis=1).mean()))


centers = np.array([[255, 255, 255], [0, 0, 255], [255, 0, 0], [0, 0, 0]], dtype=float)
group = nearest(pixels, centers)
print("Пикселей у цветов:", np.bincount(group, minlength=4))
print("Средний промах:", round(miss(pixels, centers, group), 1))

# S13-C03
moved = np.array([pixels[group == j].mean(axis=0) for j in range(4)])
group = nearest(pixels, moved)
print("Новые центры:", moved.round().astype(int).tolist())
print("Пикселей у цветов:", np.bincount(group, minlength=4))
print("Средний промах:", round(miss(pixels, moved, group), 1))


# S13-C04
def kmeans(pixels, k, seed):
    centers = pixels[np.random.default_rng(seed).choice(len(pixels), k, replace=False)]
    for steps in range(1, 51):
        group = nearest(pixels, centers)
        new = np.array(
            [
                pixels[group == j].mean(axis=0) if (group == j).any() else centers[j]
                for j in range(k)
            ]
        )
        if np.allclose(new, centers):
            break
        centers = new
    return centers, group, steps


centers, group, steps = kmeans(pixels, 4, 0)
print("Шагов:", steps)
print("Центры:", centers.round().astype(int).tolist())
print("Средний промах:", round(miss(pixels, centers, group), 1))

# S13-C05
misses = []
for seed in range(10):
    centers, group, steps = kmeans(pixels, 4, seed)
    misses.append(round(miss(pixels, centers, group), 1))
print("Промахи стартов 0-9:", misses)
print("С наименьшим промахом:", misses.count(min(misses)), "из 10")

# S13-C06
for k in (1, 2, 4, 8, 16):
    centers, group, steps = kmeans(pixels, k, 0)
    bits = int(np.ceil(np.log2(k)))
    size = len(pixels) * bits // 8 + 3 * k
    print("k =", k, "промах", round(miss(pixels, centers, group), 1), "байт", size)
print("Без сжатия байт:", 3 * len(pixels))

# S13-C07
for k in (16, 32):
    model = KMeans(k, n_init=4, random_state=0).fit(pixels)
    c = model.cluster_centers_
    sky = ((c[:, 2] > c[:, 0] + 60) & (c[:, 2] > 150)).sum()
    green = ((c[:, 1] > c[:, 0] + 15) & (c[:, 1] > c[:, 2] + 15)).sum()
    print(
        "k =",
        k,
        "цветов неба:",
        sky,
        "зелёных:",
        green,
        "промах:",
        round(np.sqrt(model.inertia_ / len(pixels)), 1),
    )

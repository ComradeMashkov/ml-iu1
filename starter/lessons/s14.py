"""Районы Москвы на карте: группы без ответов. Run from starter with a clean Python process."""

# S14-C01
import csv
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from sklearn.cluster import AgglomerativeClustering, KMeans

folder = Path.cwd()
while folder.name in ("notebooks", "solutions"):
    folder = folder.parent
if folder.name != "starter":
    folder = folder / "starter"
with (folder / "data/moscow-districts.csv").open(encoding="utf-8") as file:
    rows = list(csv.DictReader(file))

names = [row["district"] for row in rows]
X = np.array([[float(row["rent"]), float(row["metro"]), float(row["year"])] for row in rows])
cells = np.array([int(row["cells"]) for row in rows])
print("Районов:", len(names))
print("Столбцы: аренда, тыс. ₽; до метро, м; год дома")
print("Арбат:", X[names.index("Арбат")])

# S14-C02
with (folder / "data/moscow-districts-map.json").open(encoding="utf-8") as file:
    shapes = json.load(file)


def draw_map(colors):
    fig, axes = plt.subplots(1, 2, figsize=(10, 5))
    for ax in axes:
        for name, color in zip(names, colors):
            for ring in shapes[name]:
                lon, lat = np.array(ring).T
                ax.fill(lon, lat, color=color, edgecolor="white", linewidth=0.3)
        ax.set_aspect(1.8)
        ax.axis("off")
    axes[1].set(xlim=(37.35, 37.87), ylim=(55.57, 55.92))


rent = X[:, 0]
draw_map(plt.cm.viridis((rent - rent.min()) / (rent.max() - rent.min())))
print("Тёмно-фиолетовый:", names[rent.argmin()], rent.min(), "тыс. ₽")
print("Жёлтый:", names[rent.argmax()], rent.max(), "тыс. ₽")


# S14-C03
def distance(a, b):
    return np.sqrt(((a - b) ** 2).sum())


arbat = X[names.index("Арбат")]
for name in ("Тверской", "Марьина Роща"):
    other = X[names.index(name)]
    print(name, "разница:", arbat - other, "расстояние:", round(distance(arbat, other), 1))

# S14-C04
COLORS = ["royalblue", "orange", "seagreen", "crimson"]


def show(groups):
    for g in range(4):
        inside = groups == g
        biggest = [names[i] for i in np.argsort(-cells) if inside[i]][:3]
        print(
            COLORS[g],
            inside.sum(),
            "р.",
            np.median(X[inside], axis=0).round().astype(int),
            ", ".join(biggest),
        )


raw = KMeans(4, n_init=10, random_state=0).fit_predict(X)
show(raw)
draw_map([COLORS[g] for g in raw])
print("В группе Арбата районов:", (raw == raw[names.index("Арбат")]).sum())

# S14-C05
mean = X.mean(axis=0)
spread = X.std(axis=0)
Z = (X - mean) / spread
print("Среднее:", mean.round(1))
print("Отклонение:", spread.round(2))
print("Арбат:", Z[names.index("Арбат")].round(2))
for name in ("Тверской", "Марьина Роща"):
    print(name, "расстояние:", round(distance(Z[names.index("Арбат")], Z[names.index(name)]), 2))

# S14-C06
scaled = KMeans(4, n_init=10, random_state=0).fit_predict(Z)
show(scaled)
draw_map([COLORS[g] for g in scaled])

# S14-C07
tree = AgglomerativeClustering(4, linkage="ward").fit_predict(Z)
show(tree)
draw_map([COLORS[g] for g in tree])
same = sum(np.bincount(tree[scaled == g]).max() for g in range(4))
print("Совпали с k-means:", same, "из", len(names))


# S14-C08
def neighbours(name):
    me = Z[names.index(name)]
    closest = np.argsort(np.sqrt(((Z - me) ** 2).sum(axis=1)))[1:4]
    print(
        name,
        "|",
        (scaled == scaled[names.index(name)]).sum(),
        "р. в группе | похожи:",
        ", ".join(names[i] for i in closest),
    )


neighbours("Арбат")
neighbours("Люблино")
neighbours("Коммунарка")

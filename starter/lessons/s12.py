"""Как назывался тот фильм?. Run from starter with a clean Python process."""

# S12-C01
import csv
import re
from pathlib import Path

import numpy as np
from sklearn.feature_extraction.text import CountVectorizer

folder = Path.cwd()
while folder.name in ("notebooks", "solutions"):
    folder = folder.parent
if folder.name != "starter":
    folder = folder / "starter"
data = folder / "data"

with (data / "movies-mini.csv").open(encoding="utf-8") as file:
    films = list(csv.DictReader(file))
with (data / "movie-clues.csv").open(encoding="utf-8") as file:
    clues = list(csv.DictReader(file))

titles = [film["title"] for film in films]
plots = [film["plot"] for film in films]
print("Мультфильмов:", len(films), "Подсказок:", len(clues))
print(titles[0], plots[0], sep="\n")


# S12-C02
def words(text):
    return re.findall(r"[а-яёa-z0-9]+", text.lower())


bag = CountVectorizer(tokenizer=words, token_pattern=None, lowercase=False)
counts = bag.fit_transform(plots).toarray()
print("Таблица:", counts.shape)
query = "дом улетел на воздушных шарах"
print("Слова подсказки:", words(query))
print("Слова «Вверх»:", words(plots[0]))
print("Общие:", sorted(set(words(query)) & set(words(plots[0]))))


# S12-C03
def cosines(q, table):
    dots = table @ q
    lengths = np.linalg.norm(table, axis=1) * np.linalg.norm(q)
    return np.divide(dots, lengths, out=np.zeros(len(table)), where=lengths > 0)


def by_words(text):
    return cosines(bag.transform([text]).toarray()[0], counts)


def top3(scores):
    best = np.argsort(-scores, kind="stable")[:3]
    return [(titles[i], round(float(scores[i]), 3)) for i in best if scores[i] > 0]


print(top3(by_words(query)))
print(top3(by_words("крыса управляла поваром за волосы")))

# S12-C04
with np.load(data / "movie-vectors.npz") as archive:
    vectors = dict(zip(archive["words"], archive["vectors"].astype(float)))


def embed(text):
    found = [vectors[word] for word in words(text) if word in vectors]
    if not found:
        return np.zeros(300)
    return np.mean(found, axis=0)


plot_vectors = np.array([embed(plot) for plot in plots])
print("Слов с векторами:", len(vectors))
print(
    "волосы и пряди:", round(float(cosines(vectors["волосы"], np.array([vectors["пряди"]]))[0]), 3)
)
print("дом и дому:", round(float(cosines(vectors["дом"], np.array([vectors["дому"]]))[0]), 3))


# S12-C05
def by_meaning(text):
    return cosines(embed(text), plot_vectors)


for label, text in [
    ("дом", query),
    ("грызун", "грызун командует кулинаром"),
    ("мышь", "мышь готовит еду"),
]:
    print(label, "слова:", top3(by_words(text)))
    print(label, "смысл:", top3(by_meaning(text)))


# S12-C06
def place(scores, title):
    order = [titles[i] for i in np.argsort(-scores, kind="stable") if scores[i] > 0]
    if title in order:
        return order.index(title) + 1
    return None


title_of = {film["film_id"]: film["title"] for film in films}
results = {}
for clue in clues:
    if clue["part"] == "test":
        title = title_of[clue["film_id"]]
        results[title] = [
            place(by_words(clue["query"]), title),
            place(by_meaning(clue["query"]), title),
        ]

for column, method in enumerate(["слова", "смысл"]):
    places = [pair[column] for pair in results.values()]
    first = places.count(1)
    top = sum(number is not None and number <= 3 for number in places)
    print(method, "первое место:", first, "из 16, в тройке:", top, "из 16")
print("В поисках Немо, места по словам и по смыслу:", results["В поисках Немо"])

# S12-C07
mine = "робот растит гусёнка"
print("слова:", top3(by_words(mine)))
print("смысл:", top3(by_meaning(mine)))
print("Нет вектора:", [word for word in words(mine) if word not in vectors])

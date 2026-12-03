"""Сколько стоит однушка в Москве. Run from starter with a clean Python process."""

# S11-C01
import csv
from pathlib import Path

import numpy as np
from sklearn.linear_model import LinearRegression

folder = Path.cwd()
while folder.name in ("notebooks", "solutions"):
    folder = folder.parent
if folder.name != "starter":
    folder = folder / "starter"
with (folder / "data/moscow-rent.csv").open(encoding="utf-8") as file:
    rows = list(csv.DictReader(file))

district = np.array([row["district"] for row in rows])
km = np.array([float(row["km"]) for row in rows])
rent = np.array([float(row["rent"]) for row in rows])
train = np.array([row["split"] == "train" for row in rows])
test = ~train
print("Участков:", len(rows), "train:", train.sum(), "test:", test.sum())
print("Районов:", len(set(district)))
print(next(row for row in rows if row["district"] == "Арбат"))


# S11-C02
def mean_error(predicted):
    return np.abs(predicted - rent[test]).mean()


average = rent[train].mean()
print("Средняя аренда train:", round(average, 1))
print("Ошибка среднего:", round(mean_error(average), 1))

line = LinearRegression()
line.fit(km[train].reshape(-1, 1), rent[train])
print("b:", round(line.intercept_, 1), "w:", round(line.coef_[0], 2))
print("Ошибка прямой:", round(mean_error(line.predict(km[test].reshape(-1, 1))), 1))
print("56 км от центра:", round(line.predict([[56]])[0], 1))

# S11-C03
names = sorted(set(district))
number = {name: i for i, name in enumerate(names)}
codes = np.array([number[name] for name in district])
print("Номера:", names[0], 0, names[1], 1, names[2], 2, names[3], 3)

by_number = LinearRegression()
by_number.fit(codes[train].reshape(-1, 1), rent[train])
print("b:", round(by_number.intercept_, 1), "w:", round(by_number.coef_[0], 3))
print("Ошибка:", round(mean_error(by_number.predict(codes[test].reshape(-1, 1))), 1))
print("Арбат:", round(by_number.predict([[number["Арбат"]]])[0], 1))

# S11-C04
onehot = np.zeros((len(rows), len(names)))
for i, code in enumerate(codes):
    onehot[i, code] = 1
print("Таблица:", onehot.shape)

by_district = LinearRegression(fit_intercept=False)
by_district.fit(onehot[train], rent[train])
print("Ошибка:", round(mean_error(by_district.predict(onehot[test])), 1))
print("Вес Арбата:", round(by_district.coef_[number["Арбат"]], 1))
print("Арбат в train:", rent[train & (district == "Арбат")])

# S11-C05
weights = by_district.coef_
order = np.argsort(-weights)
for i in order[:3]:
    print("дорогой:", names[i], round(weights[i], 1))
for i in order[-3:]:
    print("дешёвый:", names[i], round(weights[i], 1))


# S11-C06
def estimate(name, distance):
    print(name, distance, "км, прямая:", round(line.predict([[distance]])[0], 1))
    if name in number:
        print("  вес района:", round(weights[number[name]], 1))
    else:
        print("  такого района нет в таблице")


estimate("Хорошёвский", 6.8)
estimate("Нижегородский", 7.0)
estimate("Москва-Сити", 4.5)

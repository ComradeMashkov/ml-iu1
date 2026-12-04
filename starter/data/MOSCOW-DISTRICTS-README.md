# Районы Москвы для S14

[`moscow-districts.csv`](moscow-districts.csv): 131 район Москвы, по строке на район.

| Столбец | Смысл |
|---|---|
| `district` | район Москвы, без слова «район»: `Арбат`, `Люблино` |
| `rent` | медиана по участкам района: типичная аренда однокомнатной квартиры за январь-декабрь 2025, тыс. ₽ в месяц |
| `metro` | медиана по участкам района: расстояние от участка до ближайшего метро, м |
| `year` | медиана по участкам района: типичный год постройки дома |
| `cells` | число участков ЦИАН в районе |

[`moscow-districts-map.json`](moscow-districts-map.json): границы тех же 131 района для карт. Словарь: название района → список колец, кольцо → список точек `[долгота, широта]`.

## Источник и отбор

Те же участки ЦИАН, что в [`moscow-rent.csv`](MOSCOW-RENT-README.md): набор [ru-real-estate-geo-temporal-clusters](https://huggingface.co/datasets/cianml/ru-real-estate-geo-temporal-clusters), лицензия Apache-2.0; границы районов © участники OpenStreetMap, ODbL. Для каждого участка взяты поля `prices_1_room_50`, `nearest_metro_distance` и `house_year_50`, затем медианы по участкам района. Оставлены районы, где не меньше 5 участков: выпал только Восточный (2 участка).

Границы: внешние контуры районов из той же выгрузки OpenStreetMap (© участники OpenStreetMap, [ODbL](https://opendatacommons.org/licenses/odbl/)), по которой участки разнесены по районам в `moscow-rent.csv`. Точка контура оставлена, если она дальше 0,001 градуса от предыдущей; координаты округлены до 4 знаков.

SHA-256 `moscow-districts.csv`: `9d63f81333a618986072cb769a9a7a3684868313340791b78f398d2e401aad4a`.

SHA-256 `moscow-districts-map.json`: `8fbd4d9ea87d374a517767d33f023c71c1377b5d8a23ee78b2085cc61d74df39`.

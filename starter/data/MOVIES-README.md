# Каталог мультфильмов и подсказки для S12

- [`movies-mini.csv`](movies-mini.csv) содержит 24 мультфильма. `film_id` связывает карточку с подсказками, `title` выводится в ответе, `plot` используется при поиске. В `source` указан источник сведений о фильме. Короткие описания написаны специально для семинара.
- [`movie-clues.csv`](movie-clues.csv) содержит 8 демонстрационных и 16 отложенных подсказок. В каждой строке есть ключ `clue_id`, часть `part`, текст `query` и один задуманный фильм `film_id`. Подсказки составлены отдельно от карточек. Набор test зафиксирован до запуска поиска. Демонстрационные примеры включают удачные и неудачные выдачи.
- [`movie-vectors.npz`](movie-vectors.npz) содержит массив `words` из 20 142 форм слов и массив `vectors`. Размер архива около 9.3 МБ. В строках `vectors` векторы Navec hudlit из 300 чисел, записанные в `float16`. Взяты 20 000 наиболее частых кириллических форм из словаря модели и все слова карточек, для которых в Navec есть вектор. Пересечения объединены, запросы в отборе не участвовали.

Оба способа поиска используют один каталог и одну разбивку текста на слова. При подсчёте слова берутся из карточек. В варианте Navec из известных слов получается средний вектор запроса или карточки. Неизвестные формы в среднее не входят. Целый архив модели и дополнительные пакеты для запуска notebook не нужны.

Проверка показывает долю попаданий в первое место и в первые три на одном небольшом наборе. Оценки относятся к этим карточкам и формулировкам. В короткой подсказке может угадываться несколько сюжетов, но при подсчёте учитывается один фильм, задуманный автором запроса.

Источник векторов и описание предобучения: [Navec, модель hudlit](https://github.com/natasha/navec#downloads).

## Воспроизведение выгрузки

В архиве `navec_hudlit_v1_12B_500K_300d_100q.tar` с релиза Navec SHA-256 `0a89ec8198d0ae9ee3bbb31bbf2c0115bf033e56a337b74d6ca1fe5623165446`. Слова упорядочены по убыванию частоты в модели, при равной частоте по алфавиту. Из этого порядка берутся первые 20 000 слов, целиком состоящих из русских букв. К ним добавляются известные Navec слова из карточек. При записи архива слова и соответствующие строки векторов идут в одном алфавитном порядке.

SHA-256 готового файла из комплекта: `0daca8cc58e30559ac7d1f97e27a364ec35b7cf7a17764bbd48c5510bfd4bf58`.

## Лицензия Navec

```text
MIT License

Copyright (c) 2017

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

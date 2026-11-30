# WordUp — база для платформы прокачки английского

База для отдельного сайта, где простые слова заменяются уровнем C1–C2, а в речь добавляются живые фразы и связки для эссе и Speaking.
Этот файл — ТЗ для Claude Code: данные готовы, нужно построить сайт поверх них.

## Что в базе

| Файл | Что внутри | Кол-во |
|---|---|---|
| `data/upgrades.json` | Простое слово → 2–3 замены C1/C2 с переводом, коллокацией, примером | 111 базовых слов, 251 замена |
| `data/phrases.json` | Идиомы (`type: "idiom"`) и разговорные фразы из живой речи / фильмов (`type: "spoken"`) | 76 + 48 |
| `data/writing-kit.json` | Связки и конструкции для эссе, статей, писем, обзоров (+ инверсия, cleft) | 64 |
| `data/speaking-kit.json` | Фразы для устной части: потянуть время, мнение, согласие/несогласие, догадки по фото, сравнение | 41 |
| `data/challenges.json` | Тренажёр «Прокачай фразу»: простое предложение → подсказки → эталонные варианты | 30 |

## Схемы данных

### upgrades.json
```json
{
  "id": "base-important",
  "base": "important",
  "pos": "adj",                 // adj | verb | noun | adv | det
  "ru": "важный",
  "category": "adjectives",     // adjectives | verbs | nouns | adverbs
  "upgrades": [
    {
      "id": "w-pivotal",
      "word": "pivotal",
      "level": "C1",            // B2 | C1 | C2
      "use": "both",            // essay | speech | both
      "ru": "ключевой, поворотный",
      "collocation": "play a pivotal role in",
      "example": "Social media has played a pivotal role in ...",
      "note": "необязательное поле: ловушки, регистр"
    }
  ]
}
```

### phrases.json
```json
{ "id": "p-...", "phrase": "a double-edged sword", "type": "idiom", "level": "C1",
  "use": "both", "ru": "палка о двух концах", "meaning": "English explanation",
  "example": "...", "note": "optional" }
```

### writing-kit.json
```json
{ "id": "wr-...", "phrase": "Never before has / have…", "function": "inversion",
  "register": "formal",        // formal | neutral | informal
  "tasks": ["essay","article"], // essay | article | letter | review | report
  "ru": "...", "example": "...", "note": "optional" }
```
Значения `function`: opening, adding, contrast, cause_effect, example, opinion, concession, hedging, emphasis, conclusion, inversion, cleft, letter, review.

### speaking-kit.json
```json
{ "id": "sp-...", "phrase": "...", "function": "buying_time", "ru": "...", "example": "...", "note": "optional" }
```
Значения `function`: buying_time, opinion, agreeing, disagreeing, speculating, comparing, interacting, clarifying, deciding.

### challenges.json
```json
{ "id": "ch-01", "simple": "This problem is very important.",
  "hints": ["paramount", "pivotal"],
  "models": ["This issue is of paramount importance.", "..."],
  "focus": "upgrade" }          // upgrade | idiom | inversion | cleft | structure
```

## Функции сайта (ТЗ)

1. **Upgrade.** Карточка базового слова и его замены. Фильтры: уровень (C1/C2), где использовать (эссе / речь), часть речи. Поиск по английскому и русскому.
2. **Фразы.** Две вкладки: «Идиомы» и «Разговорные». Фильтр по `use`.
3. **Writing Kit.** Группировка по `function`, фильтр по типу задания (`tasks`) и регистру.
4. **Speaking Kit.** Группировка по `function`.
5. **«Послушать в фильмах».** Кнопка на каждом слове и фразе открывает реальные клипы с этой фразой в новой вкладке:
   - PlayPhrase: `https://www.playphrase.me/#/search?q=<encodeURIComponent(phrase)>`
   - Yarn: `https://getyarn.io/yarn-find?text=<encodeURIComponent(phrase)>`
   - YouGlish: `https://youglish.com/pronounce/<encodeURIComponent(phrase)>/english`

   Перед поиском убирай из фразы «…», «sb», «sth» и «/» с альтернативами, чтобы находились реальные совпадения. Форматы URL проверь в браузере: сайты могут поменять их.
6. **Мой словарь.**
   - Кнопка «+ В мой словарь» на любой карточке (слово, фраза, связка).
   - Форма «Добавить своё слово»: слово, перевод, пример (необязательно).
   - Статусы: `new` → `learning` → `known`.
   - Хранение в `localStorage` под ключом `wordup.mydict.v1`:
     ```json
     { "items": { "<id>": { "status": "learning", "box": 2, "due": "2026-12-03", "added": "2026-11-30", "custom": null } } }
     ```
     Для своих слов `id = "custom-<timestamp>"`, а в `custom` лежат `{word, ru, example}`.
   - Экспорт/импорт в `.json`, чтобы переносить словарь между устройствами.
7. **Тренажёр (флешкарты, система Лейтнера).**
   - Коробки 1–5, интервалы 1 / 2 / 4 / 8 / 16 дней.
   - «Знаю» перекладывает карточку в следующую коробку, «Не помню» возвращает в первую.
   - Режимы: RU → EN (вспомни слово) и простое слово → upgrade.
   - Источник карточек: «Мой словарь» или весь набор.
8. **«Прокачай фразу».** Показываем `simple` → пользователь пишет свой вариант → кнопка «Подсказка» открывает `hints` → «Показать эталон» открывает `models`. Ответ сравниваем мягко: подсвечиваем, если в ответе есть слово из `hints`. Идея в том, чтобы человек сначала думал сам, а не просто смотрел ответ.
9. **Слово дня** на главной: детерминированно по дате, `hash(YYYY-MM-DD) % totalWords`.
10. Интерфейс на русском, контент на английском. Адаптив под телефон, светлая и тёмная тема.

## Пометки для показа

- `use: "essay"` → значок ✍️ «для эссе»; `"speech"` → 🗣 «для речи»; `"both"` → оба.
- `level` показывать бейджем C1 / C2.
- Поле `note` выводить как «⚠️ Важно» под примером: там ловушки вроде *invaluable ≠ бесполезный*.

## Как расширять базу

Добавляй объекты по тем же схемам и следи, чтобы `id` были уникальными (префиксы `base-`, `w-`, `p-`, `wr-`, `sp-`, `ch-`). Если новых слов много, сайт может грузить все файлы из `data/` при старте: это меньше 200 КБ.

# Персонажи, стиль и примеры промптов

Все образы авторские: узнаваемость строится на роли, одежде и характере, а не на лицах актёров. Кадры сериала и чужие изображения не используются.

## Общий стиль (вставляется в каждый промпт)

`STYLE: cinematic stylized 3D animated feature-film look, comic-book ink accents, realistic proportions with slightly stylized faces, expressive eyes, detailed skin and hair, dramatic chiaroscuro lighting, deep shadows, volumetric haze, shallow depth of field, palette of dark red, black, deep navy blue and steel grey, Miami night noir, vertical 9:16`

`NEGATIVE: photorealistic celebrity likeness, text, watermark, extra fingers, distorted hands, deformed face, blurry, cartoon-flat, overexposed`

## Внешность героев

| Герой | Внешность | Постоянная одежда | Цветовой акцент |
|---|---|---|---|
| **Декстер Морган** | мужчина около 35 лет, короткие тёмные волосы, спокойное внимательное лицо, лёгкая тёплая улыбка, атлетичное сложение | светлая рубашка с коротким рукавом, тёмные брюки; в «ночном» режиме — прозрачная плёнка и тёмные перчатки | красный на тёмном |
| **Дебра Морган** | женщина около 30 лет, длинные русые волосы, резкие черты, живая мимика | полицейская куртка или тёмная блузка | синий |
| **Гарри Морган** | мужчина 55–60 лет, седые виски, строгий и добрый взгляд, крепкое сложение | детективный пиджак, галстук | тёплый жёлтый |
| **Рита Беннетт** | женщина около 30 лет, светлые волосы до плеч, мягкие черты, усталая улыбка | уютный светлый кардиган | тёплый персиковый |
| **Брайан Мозер (Руди Купер)** | мужчина около 38 лет, тёмные волосы, внешне похож на Декстера; два режима: «дневной» (мягкий, обаятельный) и «ночной» (холодный взгляд) | дневной: светлый свитер; ночной: тёмная куртка | красный в тени |
| **Джеймс Доакс** | высокий мужчина около 40 лет, бритая голова, суровый тяжёлый взгляд, мощное сложение | чёрная или тёмно-синяя форма сержанта | холодный синий |
| **Мария ЛаГуэрта** | женщина около 40 лет, тёмные волнистые волосы, выразительные тёмные глаза, красная помада | деловой костюм | красный |

## Правила постоянства

1. Для каждого героя сначала создаю **лист модели**: фас, три четверти, профиль, нейтральное лицо и одно выражение.
2. Лист утверждаешь ты. Только после этого кадры сцен.
3. Каждая сцена получает лист героя как референс (модели с референсами: `gemini-3-pro-image`, `gpt-image-2`, `flux-3-image`, `krea-3`).
4. Анимация идёт от утверждённого кадра сцены, а не от текста.
5. Каждый готовый кадр сверяю с листом; при расхождении лица, одежды или причёски перегенерирую.

## Примеры промптов

**Лист модели, Декстер**
```
Character model sheet of a man in his mid-30s, short dark hair, calm attentive face, subtle warm smile, athletic build, light short-sleeve shirt, dark trousers. Four views: front, three-quarter, profile, and a close-up neutral face. Plain dark grey background, even soft lighting. STYLE
```

**Сцена 1, хук**
```
Extreme close-up of the same man from the reference sheet in a dark forensic lab, faint calm smile, red and blue light on his face, reflection in a glass panel behind him stained with abstract red splatter, shallow depth of field. STYLE
```

**Сцена 2, ночной режим**
```
The same man in a plastic-sheeted room at night, clear plastic apron and dark gloves, only silhouette and one lit eye visible, dripping shadows, cold blue light from a single bulb, implied danger, nothing graphic. STYLE
```

**Сцена 11, братья**
```
Two men facing each other in a dim childhood home living room: the man from the reference sheet and his older look-alike brother, one with a soft sad expression and one with a cold intense stare, split red and blue lighting, dust in the air. STYLE
```

**Сцена 14, выбор**
```
Triptych composition for a vertical screen: left half deep red light with the older brother's silhouette, right half cold blue light with the sister, the main man in the center between them looking at the viewer, space at the bottom for large text. STYLE
```

## Промпт движения для видео (пример)

```
Slow cinematic push-in toward the man's face, subtle blink, slight head turn, the smile fades, red and blue light flickers softly on the glass behind him, dust in the air, smooth stable motion, no morphing, no flicker, face and clothing stay identical.
```

## Тестовая сцена

Тестовая сцена: сцена 1 (хук). Состав: лист Декстера, затем кадр хука, затем видеоклип 5 секунд. Ничего из этого не запущено. Запуск после твоего разрешения и подписки.

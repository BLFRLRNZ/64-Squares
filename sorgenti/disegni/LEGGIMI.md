# Come sono fatti i pezzi e le scacchiere

Tutto quello che sta in `img/` per i pezzi e per due scacchiere nasce da questi programmi. Servono solo per cambiare un disegno o aggiungerne uno: l'app non li usa.

    pip install mitsuba trimesh manifold3d shapely scikit-image scipy pillow playwright
    python3 forme.py && python3 forme2.py && python3 metallo.py && python3 morbidi.py     # le forme, in mesh/

| programma | che cosa fa | nell'app |
|---|---|---|
| `piccoli.py [pezzi]` | i pezzi incisi della scacchiera | `i-*` |
| `disegni.py A B` | i disegni grandi, in piedi e caduti | `d-*`, `r-*` |
| `tre_d.py marmo`, `metallo`, `argilla` | i pezzi modellati | `m-*`, `t-*`, `a-*` |
| `piani.py g n o x` | le figure, il neon, le sagome con le grazie, i pixel | `g-*`, `n-*`, `o-*`, `x-*` |
| `eleganti.py b e` | le sagome Bodoni e Déco | `b-*`, `e-*` |
| `tavole.py` | il marmo e il prato | `marmo.jpg`, `prato.png` |
| `foglio.py m foglio.png` | mette insieme uno stile per guardarlo, grande e a grandezza vera | |

Tutto esce in `f/`, e da lì si copia in `img/`. I pezzi alti (incisi, marmo, metallo, argilla) sono 264×311 ed escono un poco dalla casa; gli altri sono quadrati, 360×360.

L'alfiere ha sempre la croce, o una forma che non si confonde col pedone: chi provava l'app li scambiava. Uno stile nuovo si guarda a 49 punti per casa, non ingrandito.

Per aggiungere uno stile di pezzi: le immagini in `img/`, la lettera in `DISEGNI` (`pezzi.js`) e in `DIS` (`monta.py`), il nome in `PARTI` (`scena.js`); se i pezzi sono alti, anche nelle regole di `grafite.css` che elencano gli incisi. Per una scacchiera: i colori e lo sfondo in `colori.css`. Per un colore dei menu: una tavolozza intera in `colori.css`, il nome in `PARTI.sfondo`, `BUIE` se è scuro, `CIMA`, e poi `prove/temi.py nome --telefono`.

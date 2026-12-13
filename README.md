# MUNICRYPTRIX

> **Intelligent Scientific Engine** — kikokotoo chenye muundo wa kifahari, ufanisi wa hisabati, na matumizi ya haraka kupitia kibodi na PWA.

<div align="center">

[![HTML5](https://img.shields.io/badge/HTML5-e34f26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572b6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-f7df1e?style=for-the-badge&logo=javascript&logoColor=111111)](https://developer.mozilla.org/docs/Web/JavaScript)
[![PWA](https://img.shields.io/badge/PWA-5a0fc8?style=for-the-badge&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

</div>

---

## Muonekano

MUNICRYPTRIX ni calculator ya kisayansi kwa wavuti, iliyoundwa kwa palette ya royal-blue luxury. Ina paneli ya hesabu, historia ya mahesabu, memory functions, mode za DEG/RAD, na athari za sauti ambazo hutoa uzoefu wa kisasa na unaovutia.

## Vipengele vikuu

- **Orodha kamili ya kazi za kisayansi**
  - Sine, cosine, tangent na inverse trigonometry
  - Logarithm ya base 10 na natural logarithm
  - Square root, cube root, powers na absolute value
  - Factorial, π, Euler's number na percentages/modulo
- **DEG / RAD mode** — badili kwa urahisi kati ya digrii na radiani
- **Memory controls** — MC, MR, M+ na M−
- **Computation log** — hifadhi hadi mahesabu 50 ya hivi karibuni
- **Rich expression display** — sehemu za fractional, superscript, radicals na mathematical notation
- **Keyboard support** — fanya hesabu haraka bila kutumia panya
- **Audio feedback** — tone tofauti kwa namba, vigezo, functions na matokeo
- **Responsive interface** — inayofanya vizuri kwenye desktop na vifaa vya simu
- **Offline-ready** — service worker hukamilisha caching ya rasilimali muhimu

## Kuanza haraka

App hii haihitaji install ya package au build step. Iendeshe kwa server ya local ili service worker na PWA features vifanye kazi vizuri.

```bash
# Kloni repository
git clone https://github.com/Nicolous07/MuniCalculator.git

# Ingia kwenye project
cd MuniCalculator

# Fungua kwa server ya local
python3 -m http.server 8080
```

Fungua browser:

```text
http://localhost:8080
```

## Shortcuts za kibodi

| Kitufe | Kitendo |
| :--- | :--- |
| `0` – `9` | Weka namba |
| `+` `-` `*` `/` | Kuweka operators |
| `^` | Power/exponent |
| `(` `)` | Kuweka brackets |
| `%` | Modulo |
| `Enter` / `=` | Calculate result |
| `Esc` | All clear |
| `Backspace` | Futa muhusika wa mwisho |
| `Delete` | All clear |
| `s` `c` `t` | sin / cos / tan |
| `l` `n` `r` | log / ln / square root |
| `p` `e` | π / e |
| `!` | Factorial |

## Mfano wa matumizi

```text
sin(30)              = 0.5        (DEG mode)
sqrt(144)            = 12
5**3                 = 125
fact(5)              = 120
log(100)             = 2
ln(E)                = 1
abs(-42)             = 42
cbrt(27)             = 3
```

## Historia ya mahesabu

Mahesabu yote yaliyofanikiwa yanaonekana kwenye **COMPUTATION LOG**.

- Log hii inaonyesha hadi entries 50
- Kisanduku cha history kinaweza kubonyezwa ili ku-load result yake kama expression mpya
- **CLEAR** hufuta log bila kuathiri memory ya calculator

## Muundo wa project

```text
MuniCalculator/
├── index.html          # UI structure na app layout
├── style.css           # Royal-blue luxury theme na responsiveness
├── script.js           # Calculator engine, history, memory na keyboard handlers
├── manifest.json       # Progressive Web App metadata
├── service-worker.js   # Offline caching
├── icon-192.png.png    # PWA icon 192 × 192
└── icon-512.png.png    # PWA icon 512 × 512
```

## Technologies

- Semantic HTML5
- Modern CSS3, animations na responsive grids
- Vanilla JavaScript
- Web Audio API
- Service Workers
- Web App Manifest

## Contributing

Michango ya kuboresha UI, kuongeza functions, kusahihisha bugs, au kuongeza accessibility zinakaribishwa.

1. Fungua issue au eleza feature uliyopanga
2. Fungua branch mpya kwa mabadiliko yako
3. Fanya changes zenye maelezo mafupi na yanayoweza kudumishwa
4. Jaribu kwenye desktop na screen ndogo
5. Fungua Pull Request kwa maelezo yaliyo wazi

```bash
git checkout -b feature/improved-calculator
git add .
git commit -m "Add improved calculator feature"
git push origin feature/improved-calculator
```

## License

Tuma license ya project hapa ikiwa tayari ipo au uongeze faili ya `LICENSE`.

# The Prem & Ruchika Connection — v5 (C++ / Crow)

Ek hi website, C++ backend. Code chhote-chhote files me bata hua hai —
koi bhi file 250 line se badi nahi.

---

## Structure

```
src/                 C++ backend
  main.cpp             routes + server start
  handlers.cpp/.h      /api/quiz aur /api/location
  http_client.cpp/.h   libcurl (Nominatim + Google Sheets)
  rate_limit.cpp/.h    per IP throttle
  static_files.cpp/.h  public/ serve + JSON responses
  config.cpp/.h        env variables
  util.cpp/.h          json escape, time, trim

public/              frontend
  index.html
  base.css             theme, buttons
  layout.css           nav, hero, story, footer
  widgets.css          quiz, games, location
  like.css             "Do you like me?" page
  three.css            3D stages
  certs.css            certificates + lightbox
  app.js               loading, nav, reveal
  quiz.js              quiz
  location.js          geolocation + map
  games.js             number guess + RPS
  like.js              naya "Do you like me?" game
  burst.js             button particle effect
  three-core.js        shared 3D helpers
  three-globe.js       hero globe
  three-heart.js       heart model
  three-galaxy.js      galaxy
  lightbox.js          certificate preview
  certs/               certificate images
  bgm.mp3              music

Dockerfile
```

---

## Naya feature: "Do you like me?"

`#like` section me 5 sawaal hain:

1. Kya tum mujhe pasand karti ho?
2. Sach me? Ek baar phir soch lo...
3. Agar mai tumhe roz yaad karta hoon to?
4. Itna pyaara page bana diya, phir bhi nahi?
5. Aakhri baar poochh raha hoon - pakka nahi?

- **Haan** → khush message + particle burst + jawab Google Sheet me
- **Nahi** → naya sawaal
- **5 baar Nahi** → No button bhaagta hai, cursor paas aate hi screen par kahin bhi chala jata hai aur dheere-dheere chhota hota jata hai

Sawaal badalne ke liye `public/like.js` me `QUESTIONS` array edit karo.

---

## Setup — 3 steps

### 1. Google Sheet

1. `sheets.new`
2. **Extensions → Apps Script**
3. `apps-script/Code.gs` ka code paste karo
4. `SECRET` ki value badal do
5. **Deploy → New deployment → Web app** (Execute as: Me, Access: Anyone)
6. URL copy karo

### 2. Render par environment variables

| Key | Value |
|---|---|
| `SHEETS_WEBHOOK_URL` | Apps Script ka `/exec` URL |
| `SHEETS_SECRET` | wahi secret |
| `CONTACT_EMAIL` | webcosmic1@gmail.com |

### 3. Deploy

Repo push karo. Pehla build 4-6 minute (Boost + Crow compile).

---

## Local build

```bash
curl -O https://github.com/CrowCpp/Crow/releases/download/v1.3.5/crow_all.h
mv crow_all.h crow.h
g++ -O2 -std=c++17 -pthread -I. src/*.cpp -o server -lcurl -lboost_system -lz
SHEETS_WEBHOOK_URL="..." ./server
```

---

## API

```
GET  /health                 -> {"ok":true}
POST /api/quiz               {"answers":[{"question":"..","answer":".."}]}
POST /api/location           {"lat":12.34,"lon":56.78}
```

Dono POST: validate + per IP rate limit (20 sec gap, 15 per hour).
Kuch bhi disk par save nahi hota — sab seedha Google Sheets me.

---

## Dhyan rakhein

- `SHEETS_WEBHOOK_URL` aur `SHEETS_SECRET` Render ke Environment me daalo, code me nahi
- Location sirf HTTPS par chalti hai (Render par by default hai)
- `public/bgm.mp3` 18 MB ka hai — compress karne se site tez chalegi
- Render free tier 15 min baad sota hai, pehla visitor ko 30-50 sec

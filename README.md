

## O'rnatish

```bash
npm install
cp .env.example .env
# .env faylida DB ma'lumotlarini to'ldiring
```

## Ma'lumotlar bazasini tayyorlash

```bash
psql -U postgres -c "CREATE DATABASE taskboard;"
psql -U postgres -d taskboard -f db/schema.sql
```

## Ishga tushirish

```bash
node index.js
# yoki
npx nodemon index.js
```

---

## 📋 API Endpointlar

### BOARDS

| Metod | URL | Tavsif |
|-------|-----|--------|
| GET | `/api/boards` | Barcha boardlar ro'yxati |
| GET | `/api/boards/:id` | Bitta board |
| POST | `/api/boards` | Yangi board |
| PUT | `/api/boards/:id` | Boardni yangilash |
| DELETE | `/api/boards/:id` | Boardni o'chirish |
| GET | `/api/boards/:id/stats` | Board statistikasi |

### LISTS

| Metod | URL | Tavsif |
|-------|-----|--------|
| GET | `/api/lists?board_id=1` | Board ro'yxatlari |
| GET | `/api/lists/:id` | Bitta ro'yxat |
| POST | `/api/lists` | Yangi ro'yxat |
| PUT | `/api/lists/:id` | Ro'yxatni yangilash |
| DELETE | `/api/lists/:id` | Ro'yxatni o'chirish |
| GET | `/api/lists/:id/task-count` | Ro'yxatdagi vazifalar soni |

### TASKS

| Metod | URL | Tavsif |
|-------|-----|--------|
| GET | `/api/tasks` | Barcha vazifalar |
| GET | `/api/tasks?status=Pending` | Status bo'yicha filter |
| GET | `/api/tasks?title=login` | Title bo'yicha qidiruv |
| GET | `/api/tasks?list_id=1&status=Done` | Kombinatsiya |
| GET | `/api/tasks/:id` | Bitta vazifa |
| POST | `/api/tasks` | Yangi vazifa |
| PUT | `/api/tasks/:id` | Vazifani yangilash |
| DELETE | `/api/tasks/:id` | Vazifani o'chirish |

---

## 🧪 curl Misollar

### 1. Boardlar ro'yxatini olish
```bash
curl http://localhost:3000/api/boards
```

### 2. Yangi board yaratish
```bash
curl -X POST http://localhost:3000/api/boards \
  -H "Content-Type: application/json" \
  -d '{"name": "Yangi Loyiha"}'
```

### 3. Yangi ro'yxat yaratish
```bash
curl -X POST http://localhost:3000/api/lists \
  -H "Content-Type: application/json" \
  -d '{"board_id": 1, "name": "To Do"}'
```

### 4. Vazifa qo'shish
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "list_id": 1,
    "title": "Login sahifasi",
    "description": "JWT bilan autentifikatsiya",
    "status": "Pending"
  }'
```

### 5. Vazifa statusini "In Progress" ga o'zgartirish
```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "In Progress"}'
```

### 6. Vazifani "Done" qilish (completed_at avtomatik to'ldiriladi)
```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "Done"}'
```

### 7. Vazifani o'chirish
```bash
curl -X DELETE http://localhost:3000/api/tasks/1
```

### 8. "Pending" statusdagi vazifalarni filter qilish
```bash
curl "http://localhost:3000/api/tasks?status=Pending"
```

### 9. Title bo'yicha qidiruv
```bash
curl "http://localhost:3000/api/tasks?title=login"
```

### 10. Board statistikasi
```bash
curl http://localhost:3000/api/boards/1/stats
```

### 11. Ro'yxatdagi vazifalar soni
```bash
curl http://localhost:3000/api/lists/1/task-count
```



## ⚙️ Vazifalar bajarilganligi

| # | Vazifa | Status |
|---|--------|--------|
| 1 | Boardlar ro'yxatini olish | ✅ |
| 2 | Vazifalar qo'shish | ✅ |
| 3 | Vazifani yangilash | ✅ |
| 4 | Vazifani o'chirish | ✅ |
| 5 | Ro'yxatdagi vazifalar soni | ✅ |
| 6 | Filtrlash va qidiruv | ✅ |
| 7 | Statistik ma'lumotlar | ✅ |
| 8 | completed_at trigger | ✅ |
| 9 | To'liq CRUD | ✅ |

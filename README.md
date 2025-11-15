# Backend - FootballPlus

Pré-requis : Node.js, MongoDB local ou distant.

Installer dépendances (PowerShell):

```powershell
cd backend; npm install
```

Variables d'environnement:
- Copier `.env.example` en `.env` et adapter `MONGO_URI` si nécessaire.

Lancer en dev (avec nodemon):

```powershell
# Dans PowerShell
cd backend; npm run dev
```

Seeder la base:

```powershell
cd backend; npm run seed
```

API exposée:
- GET /api/health
- GET /api/articles
- POST /api/articles


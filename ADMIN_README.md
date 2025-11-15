Admin setup
===========

1. Copier `.env.example` en `.env` et définir `MONGO_URI` et `JWT_SECRET` si besoin.
2. Créer un admin (exemple):

```powershell
cd backend
node scripts/create-admin.js admin strongPassword123
```

3. Lancer le serveur: `npm run dev` et utiliser `/api/admin/login` pour obtenir un JWT.

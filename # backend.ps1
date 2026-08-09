# backend
cd backend
npm install
copy .env.example .env
# edit `backend\.env` then:
npm run seed
npm run dev

# frontend (in a new terminal)
cd frontend
npm install
npm run dev
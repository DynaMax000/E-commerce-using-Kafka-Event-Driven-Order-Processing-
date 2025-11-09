# 📦 Package List

## Root Dependencies

```json
{
  "concurrently": "^8.2.2"
}
```

**Purpose**: Run frontend and backend simultaneously in development

---

## Frontend Dependencies

### Production Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.21.1",
  "axios": "^1.6.5",
  "recharts": "^2.10.3",
  "lucide-react": "^0.303.0"
}
```

**What they do:**
- **react** & **react-dom**: Core React library
- **react-router-dom**: Client-side routing
- **axios**: HTTP client for API calls
- **recharts**: Charts and visualization (optional)
- **lucide-react**: Beautiful icon library

### Development Dependencies
```json
{
  "@types/react": "^18.2.43",
  "@types/react-dom": "^18.2.17",
  "@vitejs/plugin-react": "^4.2.1",
  "autoprefixer": "^10.4.16",
  "eslint": "^8.55.0",
  "eslint-plugin-react": "^7.33.2",
  "eslint-plugin-react-hooks": "^4.6.0",
  "eslint-plugin-react-refresh": "^0.4.5",
  "postcss": "^8.4.32",
  "tailwindcss": "^3.4.0",
  "vite": "^5.0.8"
}
```

**What they do:**
- **vite**: Lightning-fast build tool
- **tailwindcss**: Utility-first CSS framework
- **postcss**: CSS processor
- **autoprefixer**: Automatic vendor prefixes
- **eslint**: Code linting
- **@vitejs/plugin-react**: Vite React plugin

---

## Backend Dependencies

### Production Dependencies
```json
{
  "express": "^4.18.2",
  "mongoose": "^8.0.3",
  "kafkajs": "^2.2.4",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "jsonwebtoken": "^9.0.2",
  "bcryptjs": "^2.4.3",
  "joi": "^17.11.0",
  "winston": "^3.11.0",
  "uuid": "^9.0.1",
  "ws": "^8.16.0"
}
```

**What they do:**
- **express**: Web framework
- **mongoose**: MongoDB object modeling
- **kafkajs**: Kafka client for Node.js
- **cors**: Enable CORS
- **dotenv**: Environment variables
- **jsonwebtoken**: JWT authentication
- **bcryptjs**: Password hashing
- **joi**: Data validation
- **winston**: Professional logging
- **uuid**: Generate unique IDs
- **ws**: WebSocket support

### Development Dependencies
```json
{
  "nodemon": "^3.0.2"
}
```

**What it does:**
- **nodemon**: Auto-restart server on file changes

---

## Installation Size Estimates

- **Root**: ~5 MB
- **Frontend**: ~300 MB (includes Vite, React, Tailwind)
- **Backend**: ~150 MB (includes Express, MongoDB, Kafka clients)
- **Total**: ~455 MB

---

## Manual Installation Commands

If `npm run install-all` doesn't work:

```powershell
# Root
npm install

# Frontend
cd frontend
npm install --legacy-peer-deps
cd ..

# Backend
cd backend
npm install
cd ..
```

Use `--legacy-peer-deps` if you encounter peer dependency conflicts.

---

## Verify Installation

```powershell
# Check installed packages
npm list --depth=0

# Check frontend packages
cd frontend && npm list --depth=0 && cd ..

# Check backend packages  
cd backend && npm list --depth=0 && cd ..
```

---

## Update All Packages

```powershell
# Update root
npm update

# Update frontend
cd frontend && npm update && cd ..

# Update backend
cd backend && npm update && cd ..
```

---

## Troubleshooting

### "ERESOLVE unable to resolve dependency tree"
```powershell
npm install --legacy-peer-deps
```

### "Network timeout"
```powershell
npm config set fetch-timeout 600000
npm install
```

### "Permission denied"
Run PowerShell as Administrator

### Clean Install
```powershell
# Remove all node_modules
Remove-Item -Recurse -Force node_modules, frontend\node_modules, backend\node_modules

# Remove package-lock files
Remove-Item -Force package-lock.json, frontend\package-lock.json, backend\package-lock.json

# Reinstall
npm run install-all
```

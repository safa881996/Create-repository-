# Tartel standalone Windows launcher

Builds a single `.exe` that embeds the Vite production `dist/` and serves it locally (no Node required on the end-user PC).

```bash
# from repo root
npm run build
rm -rf standalone/dist && cp -a dist standalone/dist
cd standalone
GOOS=windows GOARCH=amd64 go build -ldflags="-s -w" -o "فتح ترتيل.exe" .
```

Double-click `فتح ترتيل.exe` → browser opens to the local app.

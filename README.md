<div align="center">

# ✦ Preact SQLite Data Explorer

**A browser-based, offline-capable SQLite database explorer using WebAssembly.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![WebAssembly](https://img.shields.io/badge/WebAssembly-000000?style=for-the-badge&logo=webassembly&logoColor=ffffff)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=ffffff)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- **Zero-Backend Execution:** Runs actual SQLite in your browser via `sql.js` (WebAssembly).
- **Interactive UI:** Provides a built-in SQL query editor and dynamic table results.
- **Custom Databases:** Upload your own `.db`, `.sqlite`, or `.sql` files directly through the UI to explore local data instantly and securely.
- **Preloaded Sample Data:** Includes a `sample.sql` file that initializes a mock database on load so you can start querying immediately.
- **Offline First:** Once loaded, it works completely offline. Perfect for privacy-focused data exploration.

## 🧱 Project Structure

```text
src/
|-- main.tsx           # Entry point
`-- app.tsx            # Main database interface, WebAssembly loader, and query logic
public/
`-- sample.sql         # The SQL statements to bootstrap the demo database
```

## 🛠️ Tech Stack

- Preact 10 with Vite 6
- `sql.js` (SQLite compiled to WebAssembly)
- Tailwind CSS 4 for styling
- `lucide-preact` for iconography

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## 🔌 Extension Notes & Nuances

- **In-Memory Database:** The default setup runs the SQLite database entirely in memory. Any `INSERT`, `UPDATE`, or `DELETE` queries are executed perfectly, but the data will reset upon a page refresh.
- **WebAssembly Loading:** `sql.js` requires fetching the `.wasm` binary file asynchronously. To keep the build simple, this application loads the binary via CDN (`https://sql.js.org/dist/sql-wasm.wasm`). For fully offline enterprise deployments, you should bundle the `.wasm` file using Vite's static asset handlers.
- **Result Limitations:** Extremely large queries will load into memory all at once. For very large datasets in the browser, pagination and optimized array rendering (virtualization) should be added.

## 🧪 Build & Checks

```bash
npm run build
npm run preview
```

## 🌐 Vercel Deployment

The repository includes a highly optimized `vercel.json` for Vite static deployment.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE).

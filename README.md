# CKmon

CKmon is a full-stack Pokédex with a pixel-art interface inspired by 1990s handheld games. Browse Pokémon from [PokéAPI](https://pokeapi.co/), search by name, filter by type, and open a card to see that Pokémon's details.

## Features

- Browse 20 Pokémon per page using the **Back** and **Next** controls.
- Search by part of a name, such as `pika`, and combine the search with a type filter.
- Open a Pokémon card to see its sprite, types, height, weight, and six base stats.
- Share a filtered view using its URL, for example `/?q=pika&type=electric`.

## Tech stack

| Folder | Stack | Role |
| --- | --- | --- |
| `frontend/` | Next.js App Router, TypeScript, Tailwind CSS, CSS Modules | Renders the catalog, filters, and detail pages |
| `backend/` | Go and the standard `net/http` package | Fetches Pokémon data, filters and paginates results, and returns JSON |

Next.js calls the Go API to get Pokémon data. Go reads the relevant fields from PokéAPI and turns them into a simpler response for the interface, including sprite URLs.

## Run locally

Install Node.js 22 with npm and Go 1.27.5 or newer. An internet connection is needed to fetch Pokémon data and sprites.

**Terminal 1 · Start the Go API**

```sh
cd backend
go run .
```

The API listens at [http://127.0.0.1:5001](http://127.0.0.1:5001). If [Air](https://github.com/air-verse/air) is installed and available on your PATH, you can run `npm run dev` from `backend/` for automatic restarts.

**Terminal 2 · Start Next.js**

From the repository root, run these commands.

```sh
cd frontend
npm ci
npm run dev
```

Open [http://localhost:3001](http://localhost:3001). Keep both terminals running while using the app.

## API endpoints

| Endpoint | Description |
| --- | --- |
| `GET /health` | Checks that the Go server is responding |
| `GET /pokemon` | Lists up to 20 Pokémon. Use `q` for a partial name, `type` for a type, and `offset` to skip results |
| `GET /pokemon/{name}` | Returns details for one Pokémon, for example `/pokemon/pikachu` |

The list endpoint applies search and type filters before pagination. Its response includes `results` and `next`, where `next` is `null` on the last page.

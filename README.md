# Spotify Playlist Sorter (SpotiSort)

[Türkçe](README.tr.md)

A web app that sorts your Spotify playlists and saves the new order back to Spotify. You can sort by title, artist, album, release date, date added or duration. Built with Next.js and TypeScript, in English and Turkish.

![Sorting a playlist by release date](docs/dashboard.png)

(The songs in the screenshot are made up.)

## How saving works

Spotify's simple way to change the order is to replace the whole playlist, but that drops local files and resets the "date added" column. SpotiSort moves songs one at a time instead, so nothing gets removed. The downside is speed: a playlist with hundreds of songs can take a minute or more to save. Local files and podcast episodes end up at the bottom.

## Running it

You need Node.js 20.9 or newer and a Spotify app.

1. Create an app in the [Spotify dashboard](https://developer.spotify.com/dashboard) and add this redirect URI:
   `http://127.0.0.1:3000/api/auth/callback/spotify`
2. Install the project:
   ```bash
   git clone https://github.com/tayronuk/spotify-playlist-sorter.git
   cd spotify-playlist-sorter
   npm install
   ```
3. Copy `.env.example` to `.env.local` and fill in the client ID, the client secret and a random `AUTH_SECRET`.
4. Run `npm run dev` and open http://127.0.0.1:3000. Don't use `localhost`, Spotify won't accept it as a redirect.

`npm test` runs the tests for the sorting code.

## Things to know

- Sorting by energy, tempo and the other audio features only works if your Spotify app still has access to them. Spotify closed that to new apps in November 2024. The buttons are greyed out if you don't have it.
- It uses the playlist endpoints from Spotify's February 2026 API update. I tested that part against a fake Spotify server, so try it on a copy of a playlist first.
- The address is fixed to `127.0.0.1:3000` in `lib/auth.ts`. Change it there if you want to host it somewhere.

## License

MIT

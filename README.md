# dot

Use Node 24. Run `npm ci` and `npm run dev` to edit the site. Run `npm run build` followed by `npm run preview` to check the production build.

Select GitHub Actions under Settings → Pages → Source. Push to main or run **Publish site** on main to deploy only `dist/`. Vite uses relative asset paths for project hosting.

To add Vue, install `vue` and the matching `@vitejs/plugin-vue`, register the plugin in Vite and mount the app from a module in `index.html`. Commit the updated lockfile. Keep the build command and output directory for Pages.

Run `node --test` for clock and route checks. Test `#time-atlas` and `#pathfinding` on mobile and desktop after building.

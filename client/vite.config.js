import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { weddingPages } from './src/wedding/pages.js'

// Nginx serves a folder's index.html, so a copy of ellie.html in each folder covers every wedding address.
const weddingStartPages = {
    name: 'wedding-start-pages',
    apply: 'build',
    writeBundle({ dir }) {
        for (const address of ['/wedding', '/ellie/admin', ...weddingPages.map((page) => page.path)]) {
            fs.mkdirSync(path.join(dir, address), { recursive: true })
            fs.copyFileSync(path.join(dir, 'ellie.html'), path.join(dir, address, 'index.html'))
        }
    },
}

// The start pages' content policy is for the live site. The dev server also needs inline scripts and the local API.
const devContentPolicy = {
    name: 'dev-content-policy',
    apply: 'serve',
    transformIndexHtml: (html) =>
        html
            .replace("script-src 'self'", "$& 'unsafe-inline'")
            .replace(/(img|connect)-src 'self'/g, '$& http://localhost:*'),
}

export default defineConfig({
    plugins: [react(), weddingStartPages, devContentPolicy],
    define: {},
    build: {
        rolldownOptions: {
            input: ['index.html', 'ellie.html'],
            output: {
                codeSplitting: {
                    // Every page needs React, so its own file costs nothing and stays cached between deploys
                    groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }],
                },
            },
        },
    },
})

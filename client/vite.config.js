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

export default defineConfig({
    plugins: [react(), weddingStartPages],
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

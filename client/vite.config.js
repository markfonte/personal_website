import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    define: {},
    build: {
        rolldownOptions: {
            output: {
                codeSplitting: {
                    // Every page needs React, so its own file costs nothing and stays cached between deploys
                    groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }],
                },
            },
        },
    },
})

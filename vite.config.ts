import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && process.env.VERCEL === '1') {
    const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }
    const supabaseUrl = env.VITE_SUPABASE_URL
    const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY

    if (
      !supabaseUrl ||
      !publishableKey ||
      supabaseUrl.includes('your-project-id') ||
      publishableKey.includes('your-anon')
    ) {
      throw new Error(
        'Vercel build requires VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the selected environment.',
      )
    }

    try {
      if (new URL(supabaseUrl).protocol !== 'https:') throw new Error()
    } catch {
      throw new Error('VITE_SUPABASE_URL must be a valid HTTPS URL.')
    }
  }

  return {
    server: {
      port: 5500,
      host: true,
    },
    plugins: [
      figmaAssetResolver(),
      // The React and Tailwind plugins are both required for Make, even if
      // Tailwind is not being actively used – do not remove them
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        // Alias @ to the src directory
        '@': path.resolve(__dirname, './src'),
      },
    },

    // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
    assetsInclude: ['**/*.svg', '**/*.csv'],
  }
})

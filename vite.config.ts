import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'

const playgroundRoot = fileURLToPath(new URL('.', import.meta.url))
const sdkRoot = fileURLToPath(new URL('../highlit_sdk', import.meta.url))
const localEntry = fileURLToPath(
  new URL('../highlit_sdk/packages/sdk/src/entry/index.ts', import.meta.url),
)

const readVersion = (path: string): string => {
  try {
    const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'))
    if (parsed !== null && typeof parsed === 'object' && 'version' in parsed) {
      const version = parsed.version
      if (typeof version === 'string') return version
    }
  } catch {
    // A missing manifest only affects the badge.
  }
  return 'unknown'
}

const sdkPackage = (name: string): string =>
  realpathSync(
    fileURLToPath(new URL(`../highlit_sdk/packages/sdk/node_modules/${name}`, import.meta.url)),
  )

/**
 * Dev-only prefill. Reads the SDK repo's git-ignored staging env and never writes it anywhere.
 */
const prefill = (): Plugin => ({
  name: 'playground-prefill',
  configureServer(server) {
    server.middlewares.use('/__playground/config', (_request, response) => {
      let env: Record<string, string> = {}
      try {
        env = Object.fromEntries(
          readFileSync(new URL('../highlit_sdk/.env.staging.local', import.meta.url), 'utf8')
            .split('\n')
            .filter((line) => line.includes('=') && !line.startsWith('#'))
            .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
        )
      } catch {
        env = {}
      }
      response.setHeader('content-type', 'application/json')
      response.end(
        JSON.stringify({
          api: env.HIGHLIT_STAGING_API ?? '',
          app: env.HIGHLIT_STAGING_APP_TOKEN ?? '',
          p1: env.HIGHLIT_STAGING_PLACEMENT_TOKEN ?? '',
        }),
      )
    })
  },
})

export default defineConfig(({ command }) => {
  const requested = process.env.SDK_SOURCE
  const testing = process.env.VITEST === 'true'
  const useLocal =
    !testing && (requested === 'local' || (requested !== 'remote' && command === 'serve'))

  if (useLocal && !existsSync(localEntry)) {
    throw new Error(
      `Local SDK entry not found at ${localEntry}. Run pnpm dev:remote to use the published package.`,
    )
  }

  const version = useLocal
    ? readVersion(
        fileURLToPath(new URL('../highlit_sdk/packages/sdk/package.json', import.meta.url)),
      )
    : readVersion(
        fileURLToPath(
          new URL('./node_modules/@admin-highlit/web-sdk/package.json', import.meta.url),
        ),
      )

  return {
    // Project Pages serves the site under /sdk-playground/. Local dev stays at /.
    base: process.env.GITHUB_PAGES === 'true' ? '/sdk-playground/' : '/',
    plugins: [react(), prefill()],
    define: {
      __SDK_SOURCE__: JSON.stringify(useLocal ? 'local' : 'remote'),
      __SDK_VERSION__: JSON.stringify(version),
    },
    resolve: useLocal
      ? {
          alias: {
            '@admin-highlit/web-sdk': localEntry,
            react: sdkPackage('react'),
            'react-dom': sdkPackage('react-dom'),
            axios: sdkPackage('axios'),
            valibot: sdkPackage('valibot'),
            'socket.io-client': sdkPackage('socket.io-client'),
            '@tanstack/react-query': sdkPackage('@tanstack/react-query'),
          },
        }
      : {},
    server: {
      port: 5182,
      strictPort: true,
      host: 'localhost',
      fs: { allow: [playgroundRoot, sdkRoot] },
    },
    optimizeDeps: {
      exclude: useLocal ? ['@admin-highlit/web-sdk'] : [],
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  }
})

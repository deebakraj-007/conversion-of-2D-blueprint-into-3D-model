import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function viteApiPlugin() {
  return {
    name: 'vite-api-plugin',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (req.url && req.url.startsWith('/api/')) {
          const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
          const apiName = url.pathname.slice(5); // remove '/api/'
          const filePath = path.resolve(process.cwd(), 'api', `${apiName}.js`);

          if (fs.existsSync(filePath)) {
            try {
              let body = {};
              if (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') {
                const buffers: any[] = [];
                for await (const chunk of req) {
                  buffers.push(chunk);
                }
                const data = Buffer.concat(buffers).toString();
                if (data) {
                  try {
                    body = JSON.parse(data);
                  } catch {
                    body = data;
                  }
                }
              }

              const resMock = {
                status(code: number) {
                  res.statusCode = code;
                  return this;
                },
                json(data: any) {
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(data));
                  return this;
                },
                setHeader(name: string, value: string) {
                  res.setHeader(name, value);
                  return this;
                },
                end(data: any) {
                  res.end(data);
                  return this;
                }
              };

              const reqMock = {
                method: req.method,
                headers: req.headers,
                body,
                query: Object.fromEntries(url.searchParams.entries())
              };

              const fileUrl = pathToFileURL(filePath).href;
              const modulePath = `${fileUrl}?t=${Date.now()}`;
              const { default: handler } = await import(modulePath);
              await handler(reqMock, resMock);
              return;
            } catch (err: any) {
              console.error('API Error:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
              return;
            }
          }
        }
        next();
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'NEXT_PUBLIC_', 'SUPABASE_', 'FULLSTACK_']);

  // Populate process.env so local serverless api files can access the variables
  for (const [key, value] of Object.entries(env)) {
    process.env[key] = value;
  }

  const plugins = [react(), tailwindcss(), viteApiPlugin()];
  try {
    // @ts-expect-error - source-tags file is dynamically generated and might be missing during initial run
    const m = await import('./.vite-source-tags.js');
    plugins.push(m.sourceTags());
  } catch {
    // Ignore error if file doesn't exist or import fails
  }

  const processEnvDefines: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    processEnvDefines[`process.env.${key}`] = JSON.stringify(value);
  }

  return {
    plugins,
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: processEnvDefines,
    server: {
      watch: {
        ignored: ['**/dist/**', '**/.git/**', '**/node_modules/**']
      }
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              if (id.includes('three') || id.includes('@react-three')) {
                return 'three';
              }
              if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
                return 'react';
              }
              return 'vendor';
            }
          }
        }
      }
    }
  };
})

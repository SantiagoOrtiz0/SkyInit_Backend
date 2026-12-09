# Backend de SkyInit (Deno) para Render
FROM denoland/deno:latest

WORKDIR /app
COPY . .

# Descarga las dependencias durante el build para que el arranque sea rapido
RUN deno cache app.ts

# Render define la variable PORT; app.ts ya la lee (por defecto 8001)
EXPOSE 8001

# En Render las variables de entorno se configuran en el panel (no se usa --env-file)
CMD ["deno", "run", "--allow-net", "--allow-env", "--allow-read", "--allow-write", "--allow-sys", "app.ts"]

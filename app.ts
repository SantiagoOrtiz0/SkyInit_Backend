import { Application, oakCors } from "./Dependencies/dependencias.ts";
import { constructoraRouter } from "./Router/constructoraRouter.ts";
import { serviciosRouter } from "./Router/serviciosRouter.ts";
import authRouter             from "./Router/authRouter.ts";
import googleAuthRouter       from "./Router/googleAuthRouter.ts";
import terminosRouter         from "./Router/terminosRouter.ts";
import propiedadesRouter      from "./Router/propiedadesRouter.ts";
import proyectosRouter        from "./Router/proyectosRouter.ts";
import { constructoraPanelRouter } from "./Router/constructoraPanelRouter.ts";
import { inmobiliariaPublicaRouter } from "./Router/inmobiliariaPublicaRouter.ts";
import usuarioRouter          from "./Router/usuarioRouter.ts";
import { send } from "./Dependencies/dependencias.ts";
import { serviciosInmobiliariaRouter } from "./Router/serviciosInmobiliariaRouter.ts";
import { superadminRouter } from "./Router/superadmin.ts";
import { solicitudesInmobiliariaRouter } from "./Router/solicitudesInmobiliariaRouter.ts";
import { agentePanelRouter }          from "./Router/agentePanelRouter.ts";
import dashboardRouter from "./Router/dashboardRouter.ts";
import { funcionesRouter } from "./Router/funcionesRouter.ts";
import { iniciarRecordatorios } from "./services/recordatorios.ts";

// proxy: true -> en Render el HTTPS termina en su balanceador; asi Oak lee X-Forwarded-Proto/For
// y permite las cookies seguras (Secure) y conoce la IP real del cliente.
const app = new Application({ proxy: true });

app.use(oakCors({
    origin: Deno.env.get("FRONTEND_URL") ?? "http://localhost:4321",
    credentials: true,
}));

app.use(async (ctx, next) => {
    if (ctx.request.url.pathname.startsWith("/uploads/")) {
        try {
            await send(ctx, ctx.request.url.pathname, { root: Deno.cwd() });
        } catch {
            ctx.response.status = 404;
            ctx.response.body = { error: "Archivo no encontrado" };
        }
        return;
    }
    await next();
});

// Registrar routers
const routes = [
    serviciosRouter,
    constructoraRouter,
    authRouter,
    googleAuthRouter,
    terminosRouter,
    propiedadesRouter,
    proyectosRouter,
    constructoraPanelRouter,
    inmobiliariaPublicaRouter,
    serviciosInmobiliariaRouter,
    usuarioRouter,
    superadminRouter,
    solicitudesInmobiliariaRouter,
    agentePanelRouter,  
    dashboardRouter,
    funcionesRouter,
];

routes.forEach(router => {
    app.use(router.routes());
    app.use(router.allowedMethods());
});

iniciarRecordatorios();
const PORT = Number(Deno.env.get("PORT") ?? 8001);
console.log(`Servidor corriendo por el puerto ${PORT}`);
await app.listen({ port: PORT });

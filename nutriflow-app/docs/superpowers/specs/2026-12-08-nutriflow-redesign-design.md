# NutriFlow — Rediseño de UI/UX

Fecha: 2026-12-08 · Estado: aprobado por Ángel

## Intención
NutriFlow es el proyecto principal del portafolio de Ángel para postular a Nine-67 (AI Product Engineer). Hoy la interfaz se ve "hecha por IA" (fondo oscuro con glows, orbes, cifras inventadas). Debe verse como producto de una empresa de primer nivel.

## Objetivos
- Restyle de todas las pantallas principales con la dirección aprobada (abajo), en escritorio (1280) y móvil (375/390).
- Inglés como idioma por defecto, español como opción (sistema existente `lib/translations.ts`).
- Planes renombrados: **Basic** (gratis, 15 consultas al coach cada 5 h), **Pro** ($9.99, coach ilimitado), **Max** ($19.99, todo Pro + extras). Estilo de nombres de Claude/Duolingo; nunca la palabra "Free/Gratis" en la UI.
- Mantener funcionando cuotas por plan, suscripciones (PayPal) y funciones LLM (Gemini).

## No objetivos
- Cambiar lógica de negocio, rutas o APIs en la fase de UI.
- Nuevas funcionalidades.

## Anti-objetivos
- Degradados morado/azul, glows, orbes, emoji, cifras o testimonios inventados.
- Texto de ejemplo con datos personales (login usa `you@example.com`).

## Dirección aprobada ("Fotográfica", referencia Apple/Oura)
- Landing: foto real a sangre (`public/auth-real-bg.png`) con velo oscuro, H1 grande blanco, tarjeta blanca del producto (calorías/macros/coach) encima. Debajo, franja de 4 funciones con bordes de 1px.
- App: fondo `#FAFAF8`, sidebar `#F1F2EE` con iconos de trazo, tarjetas blancas con borde `#E4E6E1`, fila de 4 KPIs, tabla de comidas con números tabulares, coach con contexto visible y cuota del plan.
- Marca: logo existente (`public/logos`), verde `#2E7D3A`, turquesa `#22A6A6`, lima `#8BC34A` para datos; tinta `#111512`.
- Tipografía: Inter (números tabulares). Botones en píldora en marketing; radios 14px en tarjetas.
- Móvil: sidebar → barra de pestañas inferior (Today, Meals, Coach, Progress, Account).
- Referencia visual: `docs/design/final/*.png`; fuente de los bocetos `docs/design/mockups-v2.html`.

## Enfoques considerados
1. Producto (Stripe/Linear): blanco, dashboard como hero. Descartado por el usuario.
2. **Fotográfica (Apple/Oura): elegida.**
3. Datos oscuros (Whoop/Levels). Descartado.
Antes: claro Westmark, oscuro editorial y crema orgánico — rechazados.

## Restricciones
- Next.js 16.2 + Tailwind 4 (leer `node_modules/next/dist/docs/` antes de cambiar APIs). Rama `pruebas`.
- Commits solo cuando Ángel lo pida.

## Fase aparte: base de datos en Supabase
La app no está en producción, así que no se migra: se crea un esquema nuevo en Supabase desde cero y se reemplaza la capa `mysql2`. Es un cambio de backend (auth, cuotas, pagos), por eso va en su propia fase/plan, después o en paralelo al rediseño. Las credenciales las pone Ángel en `.env.local`.

## Lo que queda al constructor
Pantallas no dibujadas (ejercicio, historial, perfil, ajustes, artículos, onboarding, admin) siguen el mismo sistema de tokens y componentes. Estados vacío/carga/error y `:focus-visible` en todo lo interactivo; contraste WCAG AA; movimiento 150–200 ms ease-out con `prefers-reduced-motion`.

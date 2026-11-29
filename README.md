# EVOLUTION SBN 2027

Aplicación web full-stack en React, TypeScript y Vite con servidor Express + WebSocket para multijugador en tiempo real, modos offline/campaña y cuentas opcionales en PostgreSQL.

## Desarrollo y ejecución

- Instalar dependencias: `npm install`
- Servidor de desarrollo (puerto 3000): `npm run dev`
- Verificación de tipos: `npm run lint`
- Compilación de producción: `npm run build`
- Ejecución de producción: `npm start`

## Características principales

- Arena 2D/3D (Canvas + WebGL personalizado) con 12 arenas temáticas, 200+ frutas con efectos únicos y sistema completo de mutaciones, especies y evolución.
- Modos offline (Supervivencia, Invasión, Duelo, Battle Royale, Infinito, Extremo, Exploración, Personalizado y Campaña por capítulos).
- Multijugador online por WebSocket: salas públicas y privadas, expediciones cooperativas de 10 mundos, torneos, chat de voz, amigos e invitaciones.
- Audio reactivo para jefes y arenas, personalización visual, trofeos 3D y soporte multilingüe (ES / EN / PT).

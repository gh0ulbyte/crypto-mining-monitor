# Guía de Configuración - CoinBox Mining Control

## Instalación Rápida

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Ejecutar en Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

### 3. Compilar para Producción

```bash
npm run build
npm start
```

## Conectar con Datos Reales

### Opción 1: API REST

1. Crea un backend que se conecte a tus mineros ASIC
2. Implementa endpoints como:
   - `GET /api/mining/data` - Obtener todos los datos
   - `GET /api/miners/:id` - Obtener datos de un minero específico
   - `GET /api/pools` - Obtener datos de pools

3. Actualiza `lib/miningApi.ts` para usar estos endpoints

### Opción 2: WebSockets (Recomendado para tiempo real)

1. Instala Socket.io en tu backend
2. Configura eventos para enviar actualizaciones
3. Descomenta y configura el código de WebSockets en `lib/miningApi.ts`
4. Actualiza `app/page.tsx` para usar WebSockets en lugar de polling

### Ejemplo de Backend con Express + Socket.io

```javascript
// server.js
const express = require('express')
const http = require('http')
const socketIo = require('socket.io')

const app = express()
const server = http.createServer(app)
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
})

// Simular datos de minería (reemplazar con conexión real a ASICs)
setInterval(() => {
  const miningData = {
    totalHashrate: Math.random() * 1000 + 500,
    activeMiners: 25,
    // ... más datos
  }
  
  io.emit('mining-update', miningData)
}, 3000)

server.listen(3001, () => {
  console.log('Servidor de minería corriendo en puerto 3001')
})
```

## Integración con Mineros ASIC

### Antminer (Bitmain)

Los mineros Antminer tienen una API HTTP que puedes consultar:

```javascript
// Ejemplo de conexión a Antminer
async function getAntminerData(ip: string) {
  const response = await fetch(`http://${ip}/cgi-bin/stats.cgi`)
  const data = await response.json()
  
  return {
    hashrate: data['5s'] || 0,
    temperature: data.temp1 || 0,
    status: data.status || 'unknown'
  }
}
```

### Otros Mineros

Consulta la documentación de tu minero específico para obtener la API o protocolo de comunicación.

## Variables de Entorno

Crea un archivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

## Personalización

### Colores

Edita `tailwind.config.js` para cambiar los colores del tema.

### Datos Simulados

Los datos actuales son simulados. Para datos reales:
1. Implementa tu backend
2. Actualiza `lib/miningApi.ts`
3. Modifica `app/page.tsx` para usar la API real

## Soporte

Para más información, consulta el README.md principal.


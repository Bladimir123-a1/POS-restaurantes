# 📱 Guía: Conectar la impresora WiFi al POS

## ¿Qué necesitas?
- La tablet Android con el POS
- La impresora encendida y conectada a tu router WiFi
- La IP de la impresora (aparece en su pantalla o en el menú de red)

---

## PASO 1 — Conectar la impresora al WiFi

1. Enciende la impresora
2. Entra a su **menú de configuración de red** (suele ser botón FEED largo o menú en pantalla)
3. Selecciona tu red WiFi e ingresa tu contraseña
4. Cuando diga **Connected** (o similar), anota la IP que aparece
   - Ejemplo: `192.168.1.105`

---

## PASO 2 — Instalar Termux en la tablet (solo una vez)

> **Termux** es una app gratuita que permite correr Node.js en Android.
> Es segura y ampliamente usada.

1. Abre **Play Store** en la tablet
2. Busca **Termux** (de Fredrik Fornwall)
3. Instala la app

---

## PASO 3 — Instalar Node.js en Termux (solo una vez)

1. Abre **Termux**
2. Escribe exactamente esto y presiona Enter:
   ```
   pkg update -y
   ```
   (espera que termine, puede tardar 1-2 minutos)

3. Luego escribe:
   ```
   pkg install nodejs -y
   ```
   (espera que termine)

4. Verifica que funcionó:
   ```
   node --version
   ```
   Debe mostrar algo como `v20.x.x`

---

## PASO 4 — Copiar el archivo server.js a la tablet (solo una vez)

Tienes dos opciones:

### Opción A (más fácil): USB o carpeta compartida
1. Copia el archivo `server.js` de esta carpeta a la tablet
2. Ponlo en una carpeta fácil, por ejemplo `Descargas/POS/server.js`

### Opción B: Crearlo directamente en Termux
En Termux escribe:
```
mkdir -p ~/pos && cd ~/pos
```
Luego:
```
cat > server.js << 'EOF'
```
(y pega el contenido del server.js, luego escribe `EOF` y Enter)

---

## PASO 5 — Configurar la IP en el POS

1. Abre el POS en Chrome de la tablet
2. Toca el botón **🖨️ Configurar** (arriba a la derecha del ticket)
3. Escribe la IP de tu impresora (ej: `192.168.1.105`)
4. Toca **Guardar**
5. El botón ahora muestra `🌐 192.168.1.105`

---

## CADA VEZ QUE EMPIECES EL TURNO

### Rutina de inicio (30 segundos):

**1.** Abre **Termux** y escribe:
```
node ~/pos/server.js
```
*(ajusta la ruta si pusiste server.js en otro lugar)*

Debe aparecer:
```
╔══════════════════════════════════════════╗
║   BRIDGE DE IMPRESORA — FRIEND'S A&B    ║
║  Escuchando en http://localhost:3000      ║
║  ✅ Minimiza Termux y abre el POS        ║
╚══════════════════════════════════════════╝
```

**2.** Minimiza Termux (**NO lo cierres**)

**3.** Abre el POS en Chrome — listo para imprimir

---

## Solución de problemas

| Problema | Solución |
|---|---|
| "Bridge no disponible" al imprimir | Termux se cerró — ábrelo y corre `node server.js` de nuevo |
| La impresora no imprime aunque el bridge sí está | Verifica que la IP sea correcta y que la impresora esté en la misma red WiFi |
| El botón dice "🖨️ Configurar" al abrir el POS | La IP ya está guardada, es normal — solo toca para verificarla |
| Error de timeout | La impresora se apagó o se desconectó del WiFi — reiníciala |

---

## ¿Cuál es la ruta exacta de mi server.js?

Si lo pusiste en Descargas:
```
node /storage/emulated/0/Download/POS/server.js
```

Si lo pusiste en la carpeta del POS (USB/SD):
```
node /storage/emulated/0/POS\ restaurantes/server.js
```

Si lo creaste en Termux directamente:
```
node ~/pos/server.js
```

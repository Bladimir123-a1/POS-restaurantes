/**
 * ============================================================
 *  BRIDGE DE IMPRESORA WIFI — POS FRIEND'S A&B
 * ============================================================
 *  Corre en Termux (Android) y recibe los tickets del
 *  navegador por HTTP, luego los envía a la impresora
 *  térmica por TCP en el puerto 9100 usando ESC/POS.
 *
 *  PRIMERA VEZ (solo una vez):
 *    pkg update && pkg install nodejs
 *
 *  CADA VEZ QUE ABRAS EL POS:
 *    node server.js
 *    (minimiza Termux, no lo cierres)
 * ============================================================
 */

const http = require('http');
const net  = require('net');

const PUERTO_BRIDGE = 3000;

// ── Comandos ESC/POS ─────────────────────────────────────
const ESC  = '\x1B';
const GS   = '\x1D';
const INIT = ESC + '@';            // Inicializar impresora
const BOLD_ON  = ESC + '\x45\x01';
const BOLD_OFF = ESC + '\x45\x00';
const ALIGN_C  = ESC + '\x61\x01'; // centrar
const ALIGN_L  = ESC + '\x61\x00'; // izquierda
const CUT      = GS  + '\x56\x41\x00'; // corte completo

// ── Servidor HTTP ─────────────────────────────────────────
const server = http.createServer((req, res) => {
  // Cabeceras CORS para que Chrome de la tablet pueda llamar a localhost
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Preflight CORS
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Estado (para verificar que el bridge está activo)
  if (req.method === 'GET' && req.url === '/estado') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, mensaje: 'Bridge activo ✅' }));
    return;
  }

  // Imprimir
  if (req.method === 'POST' && req.url === '/imprimir') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      let ip, puerto, texto;
      try {
        ({ ip, puerto, texto } = JSON.parse(body));
      } catch (e) {
        res.writeHead(400);
        res.end('JSON inválido');
        return;
      }

      if (!ip || !texto) {
        res.writeHead(400);
        res.end('Faltan campos: ip, texto');
        return;
      }

      puerto = puerto || 9100;

      // Armar payload ESC/POS completo
      const payload = Buffer.from(
        INIT +
        ALIGN_L +
        texto +
        '\n\n\n' +   // 3 saltos antes del corte para que no quede apretado
        CUT,
        'utf8'
      );

      console.log(`[${new Date().toLocaleTimeString()}] Imprimiendo en ${ip}:${puerto} — ${payload.length} bytes`);

      const socket = net.createConnection({ host: ip, port: puerto }, () => {
        socket.write(payload);
        socket.end();
      });

      let respondido = false;

      socket.on('close', () => {
        if (!respondido) {
          respondido = true;
          console.log(`[${new Date().toLocaleTimeString()}] ✅ Impresión enviada.`);
          res.writeHead(200);
          res.end('OK');
        }
      });

      socket.on('error', (err) => {
        if (!respondido) {
          respondido = true;
          console.error(`[${new Date().toLocaleTimeString()}] ❌ Error TCP: ${err.message}`);
          res.writeHead(500);
          res.end('Error TCP: ' + err.message);
        }
      });

      socket.setTimeout(6000, () => {
        if (!respondido) {
          respondido = true;
          console.error(`[${new Date().toLocaleTimeString()}] ⏱ Timeout conectando a ${ip}:${puerto}`);
          socket.destroy();
          res.writeHead(500);
          res.end('Timeout: no se pudo conectar a la impresora');
        }
      });
    });
    return;
  }

  res.writeHead(404);
  res.end('No encontrado');
});

server.listen(PUERTO_BRIDGE, '127.0.0.1', () => {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   BRIDGE DE IMPRESORA — FRIEND\'S A&B    ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║  Escuchando en http://localhost:${PUERTO_BRIDGE}      ║`);
  console.log('║  Listo para recibir tickets del POS      ║');
  console.log('║                                          ║');
  console.log('║  ✅ Minimiza Termux y abre el POS        ║');
  console.log('║  ❌ NO cierres esta ventana              ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
});

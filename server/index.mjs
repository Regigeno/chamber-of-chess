import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { existsSync, createReadStream, statSync } from "node:fs";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { Chess } from "chess.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const engineDir = join(root, "server", "engines");
const patriciaPath = join(engineDir, "patricia");
const velvetPath = join(engineDir, "velvet");
const port = Number(process.env.PORT || 8787);

function available() {
  return existsSync(patriciaPath) && existsSync(velvetPath);
}

function headFor(fen) {
  const count = new Chess(fen).board().flat().filter(Boolean).length;
  if (count >= 22) return "patricia";
  if (count >= 13) return "velvet-risky";
  return "velvet-normal";
}

function ask(binary, fen, style) {
  return new Promise((resolve) => {
    const child = spawn(binary, [], { stdio: ["pipe", "pipe", "pipe"] });
    let buffer = "";
    let score = null;
    const timer = setTimeout(() => {
      child.kill();
      resolve({ uci: null, score: null });
    }, 8000);
    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString();
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const mate = / score mate (-?\d+)/.exec(line);
        const cp = / score cp (-?\d+)/.exec(line);
        if (mate) score = Number(mate[1]) > 0 ? 100000 - Number(mate[1]) : -100000 - Number(mate[1]);
        else if (cp) score = Number(cp[1]);
        if (line.startsWith("bestmove")) {
          clearTimeout(timer);
          const uci = line.split(/\s+/)[1];
          child.kill();
          resolve({ uci: uci && uci !== "(none)" ? uci : null, score });
        }
      }
    });
    child.on("error", () => {
      clearTimeout(timer);
      resolve({ uci: null, score: null });
    });
    child.stdin.write("uci\nisready\n");
    if (style) child.stdin.write(`setoption name Style value ${style}\n`);
    child.stdin.write("isready\n");
    child.stdin.write(`position fen ${fen}\n`);
    child.stdin.write("go movetime 200\n");
  });
}

function send(response, status, body) {
  const json = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(json),
  });
  response.end(json);
}

function serveStatic(request, response) {
  const url = new URL(request.url, "http://127.0.0.1");
  const relative = url.pathname === "/" ? "/index.html" : url.pathname;
  const file = join(root, "dist", decodeURIComponent(relative));
  if (!file.startsWith(join(root, "dist")) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
  response.writeHead(200, {
    "content-type": types[extname(file)] || "application/octet-stream",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": "require-corp",
  });
  createReadStream(file).pipe(response);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  if (request.method === "GET" && url.pathname === "/api/cerberus") {
    send(response, 200, { available: available() });
    return;
  }
  if (request.method === "POST" && url.pathname === "/api/cerberus") {
    if (!available()) {
      send(response, 200, { available: false, uci: null, score: null });
      return;
    }
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    let fen = "";
    try {
      fen = JSON.parse(Buffer.concat(chunks).toString()).fen;
      new Chess(fen);
    } catch {
      send(response, 400, { error: "A FEN is required." });
      return;
    }
    const head = headFor(fen);
    const binary = head === "patricia" ? patriciaPath : velvetPath;
    const style = head === "velvet-risky" ? "Risky" : head === "velvet-normal" ? "Normal" : null;
    const result = await ask(binary, fen, style);
    send(response, 200, { available: true, head, ...result });
    return;
  }
  if (existsSync(join(root, "dist"))) {
    serveStatic(request, response);
    return;
  }
  response.writeHead(404);
  response.end("Not found");
});

server.listen(port, "127.0.0.1");

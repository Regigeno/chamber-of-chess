export type GoResult = {
  best: string | null;
  lines: InfoLine[];
};

export type InfoLine = {
  depth: number;
  multipv: number;
  score: number;
  pv: string[];
};

type Pending = {
  test: (line: string) => boolean;
  lines: string[];
  resolve: (lines: string[]) => void;
  reject: (error: Error) => void;
  timer: number;
};

export class UciClient {
  private worker: Worker | null = null;
  private chain: Promise<unknown> = Promise.resolve();
  private pending: Pending | null = null;
  options = new Map<string, { min?: number; max?: number }>();
  name = "engine";

  constructor(private readonly url: string) {}

  private ensure(): Worker {
    if (!this.worker) {
      const worker = new Worker(this.url);
      worker.onmessage = (event) => {
        const line = String(event.data ?? "").trim();
        if (!line || !this.pending) return;
        this.pending.lines.push(line);
        if (this.pending.test(line)) {
          const done = this.pending;
          this.pending = null;
          window.clearTimeout(done.timer);
          done.resolve(done.lines);
        }
      };
      worker.onerror = () => {
        this.pending?.reject(new Error("Engine failed to start."));
        this.pending = null;
      };
      this.worker = worker;
    }
    return this.worker;
  }

  private run(commands: string[], until: (line: string) => boolean, timeoutMs: number): Promise<string[]> {
    const job = this.chain.then(
      () =>
        new Promise<string[]>((resolve, reject) => {
          const timer = window.setTimeout(() => {
            if (this.pending) {
              this.pending = null;
              reject(new Error("Engine timed out."));
            }
          }, timeoutMs);
          this.pending = { test: until, lines: [], resolve, reject, timer };
          const worker = this.ensure();
          for (const command of commands) worker.postMessage(command);
        }),
    );
    this.chain = job.then(
      () => undefined,
      () => undefined,
    );
    return job;
  }

  async init(): Promise<void> {
    const lines = await this.run(["uci"], (line) => line === "uciok", 20000);
    for (const line of lines) {
      if (line.startsWith("id name ")) this.name = line.slice(8);
      if (!line.startsWith("option name ")) continue;
      const name = line.slice("option name ".length).split(" type ")[0];
      const min = / min (-?\d+)/.exec(line);
      const max = / max (-?\d+)/.exec(line);
      this.options.set(name, {
        min: min ? Number(min[1]) : undefined,
        max: max ? Number(max[1]) : undefined,
      });
    }
    if (this.options.has("Use NNUE")) {
      await this.run(["setoption name Use NNUE value false", "isready"], (line) => line === "readyok", 10000);
    } else {
      await this.run(["isready"], (line) => line === "readyok", 10000);
    }
  }

  async configure(commands: string[]): Promise<void> {
    await this.run([...commands, "isready"], (line) => line === "readyok", 10000);
  }

  async go(fen: string, go: string): Promise<GoResult> {
    const lines = await this.run([`position fen ${fen}`, go], (line) => line.startsWith("bestmove"), 20000);
    const bestLine = lines.find((line) => line.startsWith("bestmove"));
    const best = bestLine?.split(/\s+/)[1];
    return {
      best: best && best !== "(none)" ? best : null,
      lines: parseInfos(lines),
    };
  }
}

export function parseInfos(lines: string[]): InfoLine[] {
  const found: InfoLine[] = [];
  for (const line of lines) {
    if (!line.startsWith("info ") || !line.includes(" pv ")) continue;
    const depth = Number(/ depth (\d+)/.exec(line)?.[1] ?? 0);
    const multipv = Number(/ multipv (\d+)/.exec(line)?.[1] ?? 1);
    const mate = / score mate (-?\d+)/.exec(line);
    const cp = / score cp (-?\d+)/.exec(line);
    let score = 0;
    if (mate) {
      const moves = Number(mate[1]);
      score = moves > 0 ? 100000 - moves : -100000 - moves;
    } else if (cp) {
      score = Number(cp[1]);
    } else {
      continue;
    }
    const pv = line.split(" pv ")[1]?.split(/\s+/) ?? [];
    found.push({ depth, multipv, score, pv });
  }
  const best = new Map<number, InfoLine>();
  for (const info of found) {
    const current = best.get(info.multipv);
    if (!current || info.depth >= current.depth) best.set(info.multipv, info);
  }
  return [...best.values()].sort((a, b) => a.multipv - b.multipv);
}

let stockfish: UciClient | null = null;
let fairy: UciClient | null = null;
let booting: Promise<void> | null = null;

function engineUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function getStockfish(): UciClient {
  stockfish ??= new UciClient(engineUrl("engines/stockfish/stockfish-19-lite-single.js"));
  return stockfish;
}

export function getFairy(): UciClient {
  fairy ??= new UciClient(engineUrl("engines/fairy/worker.js"));
  return fairy;
}

export function bootEngines(): Promise<void> {
  booting ??= Promise.all([getStockfish().init(), getFairy().init()]).then(() => undefined);
  return booting;
}

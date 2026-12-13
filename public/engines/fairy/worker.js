/* GPL-3.0 worker for Fairy-Stockfish. See Copying.txt in this folder. */
const root = new URL("./", self.location.href);
importScripts(new URL("stockfish.js", root).href);

let ready = null;

function boot() {
  if (!ready) {
    ready = Stockfish({
      locateFile: (file) => new URL(file, root).href,
      mainScriptUrlOrBlob: new URL("stockfish.js", root).href,
    }).then((engine) => {
      engine.addMessageListener((line) => postMessage(String(line)));
      return engine;
    });
  }
  return ready;
}

onmessage = (event) => {
  const command = String(event.data);
  boot().then((engine) => engine.postMessage(command));
};

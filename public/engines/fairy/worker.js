/* GPL-3.0 worker for Fairy-Stockfish. See Copying.txt in this folder. */
importScripts("/engines/fairy/stockfish.js");

let ready = null;

function boot() {
  if (!ready) {
    ready = Stockfish({
      locateFile: (file) => "/engines/fairy/" + file,
      mainScriptUrlOrBlob: new URL("/engines/fairy/stockfish.js", self.location.origin).href,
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

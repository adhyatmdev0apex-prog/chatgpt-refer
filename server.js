const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");

const ROOT = path.resolve(__dirname);
const BLOCKED_DIRECTORY = "ppt_useless";
const BLOCKED_FILES = new Set(["package.json", "package-lock.json", "server.js"]);
const CONTENT_TYPES = new Map([
  [".avif", "image/avif"],
  [".css", "text/css; charset=utf-8"],
  [".gif", "image/gif"],
  [".htm", "text/html; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".mp3", "audio/mpeg"],
  [".mp4", "video/mp4"],
  [".ogg", "audio/ogg"],
  [".otf", "font/otf"],
  [".pdf", "application/pdf"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".ttf", "font/ttf"],
  [".txt", "text/plain; charset=utf-8"],
  [".wav", "audio/wav"],
  [".webm", "video/webm"],
  [".webp", "image/webp"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
]);

function sendText(response, status, message) {
  response.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(message);
}

async function serve(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
      .replaceAll("\\", "/");
  } catch {
    sendText(response, 400, "Bad request");
    return;
  }

  const segments = pathname.split("/").filter(Boolean);
  if (
    segments.some((segment) => segment.startsWith(".")
      || segment.toLowerCase() === BLOCKED_DIRECTORY)
  ) {
    sendText(response, 404, "Not found");
    return;
  }

  let filePath = path.resolve(ROOT, `.${pathname}`);
  if (filePath !== ROOT && !filePath.startsWith(`${ROOT}${path.sep}`)) {
    sendText(response, 404, "Not found");
    return;
  }

  try {
    let stats = await fs.stat(filePath);
    if (stats.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      stats = await fs.stat(filePath);
    }

    const realPath = await fs.realpath(filePath);
    if (realPath !== ROOT && !realPath.startsWith(`${ROOT}${path.sep}`)) {
      sendText(response, 404, "Not found");
      return;
    }

    const name = path.basename(realPath).toLowerCase();
    const extension = path.extname(realPath).toLowerCase();
    const contentType = CONTENT_TYPES.get(extension);
    if (
      !stats.isFile()
      || !contentType
      || BLOCKED_FILES.has(name)
      || realPath.split(path.sep).some((segment) => segment.toLowerCase() === BLOCKED_DIRECTORY)
    ) {
      sendText(response, 404, "Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Length": stats.size,
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
    });
    if (request.method === "HEAD") {
      response.end();
      return;
    }

    const stream = (await fs.open(realPath, "r")).createReadStream();
    stream.on("error", (error) => {
      console.error("Static file read failed:", error);
      if (!response.headersSent) {
        sendText(response, 500, "Internal server error");
      } else {
        response.destroy(error);
      }
    });
    stream.pipe(response);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") {
      sendText(response, 404, "Not found");
      return;
    }
    console.error("Static file request failed:", error);
    sendText(response, 500, "Internal server error");
  }
}

const server = http.createServer((request, response) => {
  void serve(request, response);
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, "0.0.0.0", () => {
  console.log(`Static site listening on port ${port}`);
});

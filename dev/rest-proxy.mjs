// supabase-js calls <url>/rest/v1/...; bare PostgREST has no such prefix. This tiny proxy maps it.
import http from "node:http";
const target = { host: "127.0.0.1", port: 54328 };
http
  .createServer((req, res) => {
    const path = req.url.replace(/^\/rest\/v1/, "") || "/";
    const up = http.request({ ...target, path, method: req.method, headers: req.headers }, (r) => {
      res.writeHead(r.statusCode, r.headers);
      r.pipe(res);
    });
    up.on("error", (e) => { res.writeHead(502); res.end(String(e)); });
    req.pipe(up);
  })
  .listen(54321, () => console.log("REST proxy on http://127.0.0.1:54321 -> PostgREST :54328"));

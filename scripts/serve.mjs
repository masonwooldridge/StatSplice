import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/src/styles.css', ['src/styles.css', 'text/css']],
  ...['app', 'draft-engine', 'fixture-data', 'nba-stat-rules', 'v6-stats'].map(name =>
    ['/src/' + name + '.js', ['src/' + name + '.js', 'text/javascript']]),
]);
const port = Number(process.env.PORT || 4180);
createServer(async (req, res) => {
  const file = files.get(req.url?.split('?')[0]);
  if (!file || !['GET', 'HEAD'].includes(req.method)) return res.writeHead(404).end('Not found');
  try {
    const body = await readFile(new URL('../' + file[0], import.meta.url));
    res.writeHead(200, {'Content-Type': file[1] + '; charset=utf-8', 'X-Content-Type-Options': 'nosniff'});
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(500).end('Could not load file');
  }
}).listen(port, '127.0.0.1', () => console.log('Open http://127.0.0.1:' + port));

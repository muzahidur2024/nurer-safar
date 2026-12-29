# Local game server. Same as python -m http.server, but many files can be asked for at once.
import functools, http.server
class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128
Server(("127.0.0.1", 8765), functools.partial(http.server.SimpleHTTPRequestHandler, directory="game")).serve_forever()

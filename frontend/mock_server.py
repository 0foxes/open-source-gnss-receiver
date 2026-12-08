import argparse
import copy
import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


GPS_DATA = {
    "latitude": 43.4723,
    "longitude": -80.5449,
    "altitude": 350.0,
    "velocity": 0.0,
    "satellites": [
        {"id": 3, "azimuth": 30, "elevation": 65, "snr": 42, "tracked": True},
        {"id": 8, "azimuth": 110, "elevation": 40, "snr": 38, "tracked": True},
        {"id": 11, "azimuth": 200, "elevation": 75, "snr": 45, "tracked": True},
        {"id": 17, "azimuth": 270, "elevation": 25, "snr": 22, "tracked": False},
        {"id": 22, "azimuth": 310, "elevation": 50, "snr": 36, "tracked": True},
        {"id": 27, "azimuth": 155, "elevation": 30, "snr": 33, "tracked": True},
        {"id": 32, "azimuth": 70, "elevation": 55, "snr": 31, "tracked": False},
        {"id": 6, "azimuth": 235, "elevation": 20, "snr": 28, "tracked": False},
    ],
}


class GPSHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        if self.path != "/api/gps":
            self.send_error(404, "Use /api/gps")
            return

        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Connection", "keep-alive")
        self.end_headers()

        data = copy.deepcopy(GPS_DATA)
        try:
            while True:
                data["latitude"] += 0.00001
                data["longitude"] += 0.00001
                data["altitude"] += 0.1
                data["velocity"] = 15.0
                for satellite in data["satellites"]:
                    satellite["azimuth"] = (satellite["azimuth"] + 1) % 360

                payload = json.dumps(data, separators=(",", ":"))
                self.wfile.write(f"data: {payload}\n\n".encode("utf-8"))
                self.wfile.flush()
                time.sleep(1)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def log_message(self, format_string, *args):
        print("%s - %s" % (self.address_string(), format_string % args))


def main():
    parser = argparse.ArgumentParser(description="Mock GNSS event-stream server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.host, args.port), GPSHandler)
    print(f"Mock GNSS SSE server running at http://{args.host}:{args.port}/api/gps")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping mock GNSS SSE server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

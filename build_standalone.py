#!/usr/bin/env python3
import base64
import re
import os
import shutil

def build():
    base_dir = os.path.dirname(os.path.abspath(__file__))

    source_html_path = os.path.join(base_dir, "index.source.html")
    if not os.path.exists(source_html_path):
        source_html_path = os.path.join(base_dir, "index.html")

    with open(source_html_path, "r", encoding="utf-8") as f:
        html = f.read()

    with open(os.path.join(base_dir, "styles.css"), "r", encoding="utf-8") as f:
        css = f.read()

    with open(os.path.join(base_dir, "audio.js"), "r", encoding="utf-8") as f:
        audio_js = f.read()

    with open(os.path.join(base_dir, "gameData.js"), "r", encoding="utf-8") as f:
        gamedata_js = f.read()

    with open(os.path.join(base_dir, "app.js"), "r", encoding="utf-8") as f:
        app_js = f.read()

    # Tailwind JS - safe replace using lambda
    tailwind_path = os.path.join(base_dir, "tailwind.min.js")
    if os.path.exists(tailwind_path):
        with open(tailwind_path, "r", encoding="utf-8") as f:
            tailwind_js = f.read()
        html = re.sub(r'<script\s+src=[\'"]https://cdn\.tailwindcss\.com[\'"]\s*></script>', lambda m: f'<script>\n{tailwind_js}\n</script>', html)

    # PeerJS - safe replace using lambda
    peerjs_path = os.path.join(base_dir, "peerjs.min.js")
    if os.path.exists(peerjs_path):
        with open(peerjs_path, "r", encoding="utf-8") as f:
            peerjs_js = f.read()
        html = re.sub(r'<script\s+src=[\'"]peerjs\.min\.js[\'"]\s*></script>', lambda m: f'<script>\n{peerjs_js}\n</script>', html)

    # QRCode JS - safe replace using lambda
    qrcode_path = os.path.join(base_dir, "qrcode.min.js")
    if os.path.exists(qrcode_path):
        with open(qrcode_path, "r", encoding="utf-8") as f:
            qrcode_js = f.read()
        html = re.sub(r'<script\s+src=[\'"]qrcode\.min\.js[\'"]\s*></script>', lambda m: f'<script>\n{qrcode_js}\n</script>', html)

    board_path = os.path.join(base_dir, "assets", "board.jpg")
    if os.path.exists(board_path):
        with open(board_path, "rb") as f:
            board_b64 = base64.b64encode(f.read()).decode("utf-8")
        html = html.replace('src="assets/board.jpg"', f'src="data:image/jpeg;base64,{board_b64}"')

    # Inlining CSS
    style_tag = f"<style>\n{css}\n</style>"
    html = re.sub(r'<link\s+rel=[\'"]stylesheet[\'"]\s+href=[\'"]styles\.css[\'"]\s*>', lambda m: style_tag, html)

    # Inlining scripts
    inline_script = f"""  <script>
{audio_js}

{gamedata_js}

{app_js}
  </script>"""

    html = re.sub(r'<script\s+src=[\'"]audio\.js[\'"]\s*></script>\s*<script\s+src=[\'"]gameData\.js[\'"]\s*></script>\s*<script\s+src=[\'"]app\.js[\'"]\s*></script>', lambda m: inline_script, html)

    out_file = os.path.join(base_dir, "venture_game.html")
    with open(out_file, "w", encoding="utf-8") as f:
        f.write(html)

    # Also keep index.html in sync
    index_out = os.path.join(base_dir, "index.html")
    with open(index_out, "w", encoding="utf-8") as f:
        f.write(html)

    # Copy to downloads if available
    dl_dir = os.path.expanduser("~/Downloads")
    if os.path.exists(dl_dir):
        shutil.copy2(out_file, os.path.join(dl_dir, "venture_game.html"))
        print(f"Copied to {os.path.join(dl_dir, 'venture_game.html')}")

    # Copy to web public dist directory if available
    web_dist_dir = os.path.expanduser("~/Students-Dashboard-App/dist")
    if os.path.exists(web_dist_dir):
        shutil.copy2(out_file, os.path.join(web_dist_dir, "venture_game.html"))
        shutil.copy2(out_file, os.path.join(web_dist_dir, "game.html"))
        print(f"Copied to web dist: {web_dist_dir}")

    print(f"venture_game.html generated successfully ({len(html)} bytes).")

if __name__ == "__main__":
    build()

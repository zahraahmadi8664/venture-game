#!/usr/bin/env python3
import base64
import re
import os

def build():
    base_dir = os.path.dirname(os.path.abspath(__file__))

    with open(os.path.join(base_dir, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()

    with open(os.path.join(base_dir, "styles.css"), "r", encoding="utf-8") as f:
        css = f.read()

    with open(os.path.join(base_dir, "audio.js"), "r", encoding="utf-8") as f:
        audio_js = f.read()

    with open(os.path.join(base_dir, "gameData.js"), "r", encoding="utf-8") as f:
        gamedata_js = f.read()

    with open(os.path.join(base_dir, "app.js"), "r", encoding="utf-8") as f:
        app_js = f.read()

    board_path = os.path.join(base_dir, "assets", "board.jpg")
    with open(board_path, "rb") as f:
        board_b64 = base64.b64encode(f.read()).decode("utf-8")

    # Inlining CSS
    style_tag = f"<style>\n{css}\n</style>"
    html = re.sub(r'<link\s+rel=[\'"]stylesheet[\'"]\s+href=[\'"]styles\.css[\'"]\s*>', style_tag, html)

    # Inlining Base64 board image
    html = html.replace('src="assets/board.jpg"', f'src="data:image/jpeg;base64,{board_b64}"')

    # Inlining scripts
    script_tags = """  <script src="audio.js"></script>
  <script src="gameData.js"></script>
  <script src="app.js"></script>"""

    inline_script = f"""  <script>
{audio_js}

{gamedata_js}

{app_js}
  </script>"""

    if script_tags in html:
        html = html.replace(script_tags, inline_script)
    else:
        html = re.sub(r'<script\s+src="audio\.js"></script>\s*<script\s+src="gameData\.js"></script>\s*<script\s+src="app\.js"></script>', inline_script, html)

    out_file = os.path.join(base_dir, "venture_game.html")
    with open(out_file, "w", encoding="utf-8") as f:
        f.write(html)

    print(f"venture_game.html generated successfully ({len(html)} bytes).")

if __name__ == "__main__":
    build()

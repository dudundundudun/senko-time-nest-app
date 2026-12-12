from pathlib import Path

p = Path(__file__).resolve().parents[1] / "index.html"
t = p.read_text(encoding="utf-8")
s = t.find("<!-- HELP / GUIDE -->")
e = t.find("<!-- DO -->")
if s < 0 or e < 0:
    raise SystemExit(f"markers not found: {s} {e}")
new = """        <!-- HELP / GUIDE -->
        <section class="panel" id="panel-guide" role="tabpanel" hidden>
          <div class="card guide-card" id="guideBody"></div>
        </section>

"""
p.write_text(t[:s] + new + t[e:], encoding="utf-8")
print("patched guide")

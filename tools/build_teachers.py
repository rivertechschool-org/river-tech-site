#!/usr/bin/env python3
"""
Build pages/teachers.html from two source files and one existing page.

  assets/data/schedule-q1-2026-27.json   the class schedule (single source of truth)
  assets/data/teachers.json              the people, their roles and their photographs
  pages/why-river-tech.html              borrowed for the head, nav and footer, so the
                                         page cannot drift from the rest of the site

Usage:  python3 tools/build_teachers.py <repo_root>
"""
import sys, os, io, re, json, html as htmlmod
from collections import OrderedDict, defaultdict

ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
SHELL_PAGE = os.path.join(ROOT, "pages", "why-river-tech.html")
SCHEDULE = os.path.join(ROOT, "assets", "data", "schedule-q1-2026-27.json")
PEOPLE = os.path.join(ROOT, "assets", "data", "teachers.json")
OUT = os.path.join(ROOT, "pages", "teachers.html")

DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
PANEL_LABEL = {"elem": "Elementary", "ms": "Middle School", "jh": "Junior High",
               "hs": "High School", "home": "Homeschool"}
INITIALS = re.compile(r'\(((?:[A-Z]{2})(?:\s*(?:,|&amp;|&)\s*[A-Z]{2})*)\)')
ROOM_CHARS = "☕🚀🌳☀💡🎨📚🎻🎸💃🤖🏎🎤"

# ---------------------------------------------------------------- helpers

def strip_tags(s):
    return re.sub(r'<[^>]+>', '', s)


def parse_time(label):
    """'10:25&ndash;11:05' -> (625, 665) minutes from midnight. None if not a clock."""
    t = strip_tags(label).replace("&ndash;", "–").replace("&mdash;", "–")
    m = re.match(r'\s*(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})', t)
    if not m:
        return None
    h1, m1, h2, m2 = (int(x) for x in m.groups())
    def to24(h):
        return h + 12 if h < 8 else h
    return to24(h1) * 60 + m1, to24(h2) * 60 + m2


def room_of(text):
    text = htmlmod.unescape(text)
    for ch in text:
        if ch in ROOM_CHARS:
            return ch
    return ""


def clean_subject(text):
    text = htmlmod.unescape(strip_tags(text))
    for ch in ROOM_CHARS:
        text = text.replace(ch, "")
    for ent in ("&#9749;", "&#128131;", "&#127908;", "&#127950;", "&#127925;"):
        text = text.replace(ent, "")
    text = INITIALS.sub("", text)
    return re.sub(r'\s+', ' ', text).strip(" ,")


def plain_subject(text):
    """The subject as a parent would say it: no elective letters, no group markers."""
    text = clean_subject(text)
    text = re.sub(r'^\([ABC]\)\s*', '', text)
    text = re.sub(r'^Elective:\s*', '', text)
    text = re.sub(r'\s*\[(UH|YH)\]', '', text)
    return text.strip(" ,")

# ---------------------------------------------------------------- the pivot

def build_slots(schedule, grades):
    """Every scheduled line, attributed to the grade groups it actually belongs to."""
    by_panel_color = defaultdict(list)
    for g in grades:
        for c in g["colors"]:
            by_panel_color[(g["panel"], c)].append(g["id"])

    slots = []
    for panel in schedule["panels"]:
        pid = panel["id"]
        days = DAYS if pid != "home" else ["Monday", "Tuesday", "Thursday", "Friday"]
        pending = defaultdict(int)   # column -> rows still covered by a rowspan above
        # A cell with rowspan runs to the end of the last row it covers, so work out
        # every row's own span first — otherwise a two-row rehearsal looks 40 minutes long.
        row_span = []
        for r in panel["rows"]:
            cs = r["cells"]
            row_span.append(parse_time(" ".join(l["text"] for l in cs[0]["lines"]).replace("\u2013", "&ndash;"))
                            if cs and cs[0].get("class") == "time-cell" else None)
        for ri, row in enumerate(panel["rows"]):
            cells = row["cells"]
            if not cells or cells[0].get("class") != "time-cell":
                for k in list(pending):
                    if pending[k] > 0:
                        pending[k] -= 1
                continue
            time_label = " ".join(l["text"] for l in cells[0]["lines"])
            # Some panels were typed with a literal en dash and some with &ndash;.
            # Normalise, or the same slot appears as two different rows.
            time_label = time_label.replace("\u2013", "&ndash;")
            span = parse_time(time_label)
            di = 0
            for c in cells[1:]:
                # A cell higher up the table with rowspan still occupies its column,
                # so the day a cell lands on is not simply its position in the row.
                while pending.get(di, 0) > 0:
                    di += 1
                day = days[di] if di < len(days) else None
                width = c["colspan"]
                cell_span = span
                if c["rowspan"] > 1:
                    for k in range(di, di + width):
                        pending[k] = c["rowspan"]
                    last = None
                    for j in range(ri, min(ri + c["rowspan"], len(row_span))):
                        if row_span[j]:
                            last = row_span[j]
                    if span and last:
                        cell_span = (span[0], last[1])
                di += width
                if day is None:
                    continue
                dayset = days if width > 1 else [day]
                cell_time = time_label
                if c.get("class") == "prod":
                    for ln in c["lines"]:
                        if ln.get("role") == "small" and re.fullmatch(r'[\d:;&a-z–-]+', ln["text"]) and parse_time(ln["text"]):
                            cell_time = ln["text"]
                            cell_span = parse_time(cell_time)
                for idx, ln in enumerate(c["lines"]):
                    text = ln["text"]
                    activity = ln.get("activity")
                    if activity:
                        # Repeated on each class tab for readers; pivot once only.
                        if pid == "elem":
                            subject = activity["subject"]
                            who = re.split(r'\s*(?:,|&amp;|&)\s*', INITIALS.search(subject).group(1))
                            slots.append(dict(who=who, day=day, time=activity["time"],
                                              span=parse_time(activity["time"]), group=activity["group"],
                                              grades=[], what=clean_subject(subject), plain=plain_subject(subject),
                                              room=room_of(subject), duty=False))
                        continue
                    if ln.get("role") == "small":
                        continue
                    m = INITIALS.search(text)
                    if not m:
                        continue
                    who = re.split(r'\s*(?:,|&amp;|&)\s*', m.group(1))
                    gids = by_panel_color.get((pid, ln.get("color")), [])
                    if not gids:
                        continue
                    what = clean_subject(text)
                    room = room_of(text)
                    if not what:
                        # A line that is only initials — e.g. "(CH, EV & DA)" under a
                        # production title. The subject is the title at the top of the
                        # cell, and the room is wherever the cell says it is.
                        above = c["lines"][:idx]
                        for prev in above:
                            cand = clean_subject(prev["text"])
                            if cand:
                                what = cand
                                break
                        for prev in above:
                            room = room or room_of(prev["text"])
                    if c.get("class") == "prod":
                        room = room or "\U0001F3A4"
                    if not what:
                        continue
                    for d in dayset:
                        slots.append(OrderedDict([
                            ("who", who), ("day", d), ("time", cell_time), ("span", cell_span),
                            ("group", PANEL_LABEL.get(pid, pid)), ("grades", gids),
                            ("what", what), ("plain", plain_subject(text) or plain_subject(what)),
                            ("room", room), ("duty", row.get("class") == "lunch-row"),
                        ]))
            for k in list(pending):
                if pending[k] > 0:
                    pending[k] -= 1
    return slots


def per_teacher(slots, people):
    out = defaultdict(dict)
    for s in slots:
        for w in s["who"]:
            key = (s["day"], s["time"], s["what"])
            entry = out[w].get(key)
            if entry:
                entry["grades"] = sorted(set(entry["grades"]) | set(s["grades"]))
                if s["group"] not in entry["groups"]:
                    entry["groups"].append(s["group"])
            else:
                out[w][key] = {"day": s["day"], "time": s["time"], "span": s["span"],
                               "what": s["what"], "plain": s.get("plain") or s["what"],
                               "room": s["room"], "duty": s["duty"],
                               "grades": list(s["grades"]), "groups": [s["group"]]}
    for p in people:
        for ms in p.get("manual_slots", []):
            key = (ms["day"], ms["time"], ms["what"])
            out[p["initials"]].setdefault(key, {
                "day": ms["day"], "time": ms["time"], "span": parse_time(ms["time"]),
                "what": ms["what"], "plain": plain_subject(ms["what"]),
                "room": "\U0001F3A4", "duty": False,
                "grades": [g["id"] for g in []], "groups": [ms["group"]]})
    return {k: sorted(v.values(), key=lambda e: (DAYS.index(e["day"]) if e["day"] in DAYS else 9,
                                                 e["span"][0] if e["span"] else 9999)) for k, v in out.items()}

# ---------------------------------------------------------------- page

CSS = '<link rel="stylesheet" href="/assets/css/people.css?v=20261216">\n'
JS = '<script defer src="/assets/js/people.js?v=20261216"></script>'


def build():
    schedule = json.load(io.open(SCHEDULE, encoding="utf-8"), object_pairs_hook=OrderedDict)
    data = json.load(io.open(PEOPLE, encoding="utf-8"), object_pairs_hook=OrderedDict)
    people, grades, rooms = data["people"], data["grades"], data["rooms"]

    slots = build_slots(schedule, grades)
    weeks = per_teacher(slots, people)

    # ---- cards
    cards = {"faculty": [], "production": [], "office": []}
    for p in people:
        if p.get("hidden"):
            continue
        ini = p["initials"]
        mine = weeks.get(ini, [])
        gids = sorted({g for e in mine for g in e["grades"]})
        uniq = {}
        for e in mine:
            if e["duty"]:
                continue
            raw = e.get("plain") or e["what"]
            key = htmlmod.unescape(strip_tags(raw)).replace("\u2014", "-").replace("&", "and").lower()
            key = re.sub(r'[^a-z0-9 ]', '', key).strip()
            if key and key not in uniq:
                uniq[key] = raw
        subjects = [uniq[k] for k in sorted(uniq)]
        group = p.get("section", "faculty")
        searchable = htmlmod.escape(htmlmod.unescape(" ".join([p["name"], p["role"], strip_tags(p["line"])] + subjects)), quote=True)
        portrait = ""
        if p.get("photo"):
            portrait = '<div class="portrait"><img src="/assets/images/teachers/%s" alt="%s" loading="lazy"></div>' % (p["photo"], p["name"])
        bio = p.get("bio") or p["line"]
        link = ""
        if mine:
            link = '<a class="week" data-who="%s" href="#tpw-%s">View %s’s week <span aria-hidden="true">↓</span></a>' % (ini, ini, p["name"].split()[0])
        if group == "office":
            link = '<a class="week" href="mailto:learn@rivertech.me">learn@rivertech.me ↗</a>'
        cards[group].append(
            '<li class="tp-card" data-grades="%s" data-search="%s" id="profile-%s">%s'
            '<div class="profile"><h3>%s</h3><p class="role">%s</p>'
            '<div class="bio" id="bio-%s">%s</div>%s</div></li>'
            % (" ".join(gids), searchable, ini, portrait, p["name"], p["role"], ini, bio, link))

    # ---- every teacher's week, as tabs
    tabs, panels = [], []
    first = True
    for p in people:
        if p.get("hidden"):
            continue
        ini, mine = p["initials"], weeks.get(p["initials"], [])
        if not mine:
            continue
        times = OrderedDict()
        for e in mine:
            times.setdefault(e["time"], e["span"][0] if e["span"] else 9999)
        order = sorted(times, key=lambda t: times[t])
        grid = defaultdict(list)
        for e in mine:
            grid[(e["time"], e["day"])].append(e)

        rows = []
        for t in order:
            cells = []
            for day in DAYS:
                items = grid.get((t, day), [])
                if not items:
                    cells.append("<td></td>")
                    continue
                bits = []
                for e in items:
                    label = "%s%s" % (e["what"], (" " + e["room"]) if e["room"] else "")
                    groups = ", ".join(e["groups"])
                    bits.append('%s<br><small style="font-weight:400;opacity:.62">%s</small>'
                                % (label, groups))
                cells.append('<td%s>%s</td>' % (' class="tpw-duty"' if items[0]["duty"] else "",
                                                "<br>".join(bits)))
            rows.append('<tr><td class="time-cell">%s</td>%s</tr>' % (t, "".join(cells)))

        tabs.append('<button class="schedule-tab%s" type="button" data-who="%s">%s<br><small>%s</small></button>'
                    % (" active" if first else "", ini, p["name"].split()[0], p["role"]))
        panels.append(
            '<div class="tpw-panel" id="tpw-%s"%s><h3 tabindex="-1">%s</h3><div class="schedule-table-wrap" tabindex="0" role="region" aria-label="Weekly teaching schedule">'
            '<table class="schedule-table"><thead><tr><th>Time</th><th>Monday</th><th>Tuesday</th>'
            '<th>Wednesday</th><th>Thursday</th><th>Friday</th></tr></thead><tbody>%s</tbody></table></div>'
            '<p class="tp-wfoot">%s’s week · Quarter 1 · %s</p></div>'
            % (ini, "" if first else " hidden", p["name"],
               "".join(rows), p["name"].split()[0], schedule["as_of"]))
        first = False

    # ---- filter buttons
    buttons = "".join('<button type="button" data-grade="%s" aria-pressed="false">%s</button>'
                      % (g["id"], g["label"]) for g in grades)

    key = "".join('<span>%s %s</span>' % (sym, name) for sym, name in rooms)

    body = """
    <main class="people">
      <section class="team-intro">
        <div><h1>Our teachers</h1>
          <p>Small classes mean we know <em>your child by name.</em></p>
          <a class="intro-link" href="#find">Find a teacher ↓</a>
        </div>
        <figure>
          <img id="team" src="/assets/images/teachers/2026-27/group-normal.jpg" alt="River Tech teaching team outside the school" fetchpriority="high">
          <figcaption><span>River Tech · 2026–27</span><button hidden id="candid" type="button">See the outtake ↗</button></figcaption>
        </figure>
      </section>
      <section id="find" aria-labelledby="finder">
        <div class="find-head"><h2 id="finder">Meet the team</h2>
        <label class="sr-only" for="tp-search">Search by name or subject</label>
        <input type="search" id="tp-search" placeholder="Name or subject, e.g. robotics"></div>
        <div class="tp-grades" role="group" aria-label="Filter by grade">
          <button type="button" data-grade="" aria-pressed="true">Everyone</button>%(buttons)s
        </div>
        <p id="tp-answer" role="status"></p>
        <div class="group"><ul class="profiles">%(faculty)s</ul></div>
        <section class="group curtain">
          <div class="backdrop"><h2>Behind the curtain</h2></div>
          <ul class="profiles">%(production)s</ul>
        </section>
        <section class="group office">
          <h2>School office</h2>
          <ul class="profiles">%(office)s</ul>
        </section>
        <p id="no-results" hidden>No one matches those filters. <button type="button" id="clear">Show everyone</button></p>
      </section>
      <section id="weeks">
        <h2>A week at River Tech</h2>
        <p>These teaching schedules show the first quarter, as of September 17, 2026. For class times, see the <a href="/pages/family-hub.html#calendar/schedules">Family Hub</a>.</p>
        <div class="tpw">
          <div class="schedule-tabs">%(tabs)s</div>
          %(panels)s
        </div>
        <div class="tp-key">%(key)s</div>
        <a class="week" href="#find">Back to the team ↑</a>
      </section>
      <section class="contact"><h2>Reaching a teacher</h2>
        <p>Email <a href="mailto:learn@rivertech.me">learn@rivertech.me</a> with the teacher’s name. Brooke will pass your message along.</p>
        <p>If a concern is still unresolved after you speak with the teacher, write to the principal and copy the teacher.</p>
      </section>
    </main></div>
""" % dict(buttons=buttons, key=key, tabs="".join(tabs), panels="".join(panels),
           **{key: "".join(items) for key, items in cards.items()})

    # ---- shell
    shell = io.open(SHELL_PAGE, encoding="utf-8").read()
    head_end = shell.index('<div class="content-area">') + len('<div class="content-area">')
    tail_start = shell.index('<!-- Footer -->')
    head, tail = shell[:head_end], shell[tail_start:]

    title = "Our Teachers | River Tech School, Post Falls, ID"
    desc = "Meet River Tech’s teachers and staff in Post Falls, Idaho. Find a teacher by name, subject or grade and learn how to contact the school."
    url = "https://www.rivertechschool.com/pages/teachers.html"
    head = re.sub(r'<title>.*?</title>', '<title>'+title+'</title>', head)
    head = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda m: m[1]+desc, head)
    head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1]+title, head)
    head = head.replace("https://www.rivertechschool.com/pages/why-river-tech.html", url)
    def schema(m):
        data = json.loads(m[1])
        for obj in data.get("@graph", []):
            if obj.get("@type") == "WebPage":
                obj.update(name=title, description=desc, url=url)
        return '<script type="application/ld+json">'+json.dumps(data, ensure_ascii=False)+'</script>'
    head = re.sub(r'<script type="application/ld\+json">(.*?)</script>', schema, head)
    head = head.replace("</head>", CSS + "</head>")
    head = head.replace('href="why-river-tech.html" class="active"', 'href="why-river-tech.html"')
    js = JS
    rendered = head + body + js + tail
    if "--check" in sys.argv:
        if io.open(OUT, encoding="utf-8").read() != rendered:
            raise SystemExit("teachers.html disagrees with the schedule or people source")
        print("teachers.html matches the source")
        return
    with io.open(OUT, "w", encoding="utf-8") as fh:
        fh.write(rendered)

    print("Wrote %s" % OUT)
    print("  %d public profiles" % sum(map(len, cards.values())))
    missing = [p["name"] for p in people if not p.get("photo") and not p.get("hidden")]
    print("  portraits still needed (%d): %s" % (len(missing), ", ".join(missing)))


if __name__ == "__main__":
    build()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""꼬마별 어린이신문 — 매일 호 데이터 생성기.

사용 예:
  python3 work/kids_news/generate_daily.py --date 2026-12-20
  python3 work/kids_news/generate_daily.py --date 2026-12-21 --push

동작:
  1) content/<YYYY-MM-DD>.json (기사 원고: easy/elem 두 수준 + 워크시트 원고)을 읽어 검증한다.
  2) 날짜를 시드로 스도쿠(4x4, 유일해 보장)·미로(완전 미로)·연결 순서를 만들어
     <repo>/data/daily.json 과 <repo>/data/archive/<YYYY-MM-DD>.json 을 쓴다.
  3) archive/index.json 에 날짜를 추가한다(최신순).
  4) --push 이면 git commit & push (GitHub Pages 자동 반영).

기본 repo 경로: work/kids_news/repo  (tessios/kids-daily-news 클론)
"""
import argparse
import datetime
import json
import os
import random
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_REPO = os.path.join(HERE, "repo")
KST = datetime.timezone(datetime.timedelta(hours=9))

REQUIRED_CATEGORIES = [
    ("science", "과학·우주"),
    ("nature", "자연·동물"),
    ("society", "우리 사회"),
    ("world", "세계 이야기"),
    ("culture", "생활·문화"),
]

PROVERB_POOL = [
    {"saying": "티끌 모아 태산", "meaning": "작은 것도 하나씩 모으면 아주 커져요."},
    {"saying": "천 리 길도 한 걸음부터", "meaning": "아주 먼 길도 한 걸음씩 내디디면 닿을 수 있어요."},
    {"saying": "시작이 반이다", "meaning": "무슨 일이든 첫걸음을 떼면 이미 절반은 한 거예요."},
    {"saying": "고래 싸움에 새우 등 터진다", "meaning": "힘센 사람들이 싸우면 약한 사람이 먼저 다쳐요."},
    {"saying": "우물 안 개구리", "meaning": "좁은 곳만 보고 살면 세상이 얼마나 넓은지 몰라요."},
    {"saying": "등잔 밑이 어둡다", "meaning": "가까이 있는 것은 오히려 잘 보이지 않아요."},
    {"saying": "세 살 버릇 여든까지 간다", "meaning": "어릴 때 들인 습관은 늙을 때까지 남아요."},
    {"saying": "낮말은 새가 듣고 밤말은 쥐가 듣는다", "meaning": "아무도 없다고 해도 말을 조심해서 해야 해요."},
]

FORBIDDEN = ["김윤찬", "한명화", "윤찬", "포스코", "송도", "랜드마크", "010-3278", "korea.yoonchan"]
# '리아'는 '이탈리아' 같은 나라 이름 안에서는 허용하고, 단독으로 쓰인 경우만 잡는다.
FORBIDDEN_RE = [re.compile(r"(?<![이탈가시불])리아(?![의를가는와도에])")]


# ---------------------------------------------------------------- 검증
def validate(content, date):
    errs = []
    if content.get("date") != date:
        errs.append(f"content.date({content.get('date')}) != --date({date})")
    arts = content.get("articles") or []
    if len(arts) != 5:
        errs.append(f"articles must be 5, got {len(arts)}")
    for i, (aid, cat) in enumerate(REQUIRED_CATEGORIES):
        if i >= len(arts):
            break
        a = arts[i]
        if a.get("id") != aid:
            errs.append(f"article[{i}].id must be {aid}, got {a.get('id')}")
        if a.get("category") != cat:
            errs.append(f"article[{i}].category must be {cat}")
        if not a.get("title"):
            errs.append(f"article[{i}] missing title")
        for lv in ("easy", "elem"):
            d = a.get(lv)
            if not isinstance(d, dict):
                errs.append(f"article[{i}].{lv} missing")
                continue
            if not d.get("summary"):
                errs.append(f"article[{i}].{lv}.summary missing")
            body = d.get("body") or []
            if not (4 <= len(body) <= 7):
                errs.append(f"article[{i}].{lv}.body has {len(body)} sentences (expect 4-7)")
            words = d.get("words") or []
            if not (2 <= len(words) <= 4):
                errs.append(f"article[{i}].{lv}.words has {len(words)} (expect 2-4)")
            for w in words:
                if not w.get("term") or not w.get("mean"):
                    errs.append(f"article[{i}].{lv}.words item incomplete")
            if not d.get("question"):
                errs.append(f"article[{i}].{lv}.question missing")
    ws = content.get("worksheet") or {}
    if not (4 <= len(ws.get("tracing_words") or []) <= 5):
        errs.append("worksheet.tracing_words must have 4-5 words")
    if not (4 <= len(ws.get("matching") or []) <= 6):
        errs.append("worksheet.matching must have 4-6 pairs")
    if not (4 <= len(ws.get("ox") or []) <= 8):
        errs.append("worksheet.ox must have 4-8 items")
    raw = json.dumps(content, ensure_ascii=False)
    for bad in FORBIDDEN:
        if bad in raw:
            errs.append(f"privacy: forbidden token found in content: {bad}")
    for rx in FORBIDDEN_RE:
        if rx.search(raw):
            errs.append("privacy: standalone name-like token found in content")
    return errs


# ---------------------------------------------------------------- 스도쿠 4x4
def _shuffle_sudoku(rng):
    base = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]]
    digits = [1, 2, 3, 4]
    rng.shuffle(digits)
    m = {i + 1: digits[i] for i in range(4)}
    g = [[m[v] for v in row] for row in base]
    # row swaps inside bands / band swaps
    bands = [0, 1]
    rng.shuffle(bands)
    rows = []
    for b in bands:
        pair = [b * 2, b * 2 + 1]
        rng.shuffle(pair)
        rows += pair
    g = [g[r] for r in rows]
    stacks = [0, 1]
    rng.shuffle(stacks)
    cols = []
    for s in stacks:
        pair = [s * 2, s * 2 + 1]
        rng.shuffle(pair)
        cols += pair
    g = [[row[c] for c in cols] for row in g]
    return g


def _count_solutions(grid, limit=2):
    cnt = [0]

    def ok(r, c, v):
        for i in range(4):
            if grid[r][i] == v or grid[i][c] == v:
                return False
        br, bc = (r // 2) * 2, (c // 2) * 2
        for i in range(br, br + 2):
            for j in range(bc, bc + 2):
                if grid[i][j] == v:
                    return False
        return True

    def solve():
        if cnt[0] >= limit:
            return
        for r in range(4):
            for c in range(4):
                if grid[r][c] == 0:
                    for v in (1, 2, 3, 4):
                        if ok(r, c, v):
                            grid[r][c] = v
                            solve()
                            grid[r][c] = 0
                            if cnt[0] >= limit:
                                return
                    return
        cnt[0] += 1

    solve()
    return cnt[0]


def make_sudoku(rng, blanks=8):
    sol = _shuffle_sudoku(rng)
    puzzle = [row[:] for row in sol]
    cells = [(r, c) for r in range(4) for c in range(4)]
    rng.shuffle(cells)
    removed = 0
    for r, c in cells:
        if removed >= blanks:
            break
        keep = puzzle[r][c]
        puzzle[r][c] = 0
        trial = [row[:] for row in puzzle]
        if _count_solutions(trial) == 1:
            removed += 1
        else:
            puzzle[r][c] = keep
    return {"puzzle": puzzle, "solution": sol, "blanks": removed}


# ---------------------------------------------------------------- 미로
N, E, S, W = 1, 2, 4, 8
DX = {E: (1, 0), W: (-1, 0), S: (0, 1), N: (0, -1)}
OPP = {E: W, W: E, S: N, N: S}


def make_maze(rng, cols=10, rows=12):
    walls = [[N | E | S | W for _ in range(cols)] for _ in range(rows)]
    visited = [[False] * cols for _ in range(rows)]
    stack = [(0, 0)]
    visited[0][0] = True
    while stack:
        x, y = stack[-1]
        dirs = [N, E, S, W]
        rng.shuffle(dirs)
        moved = False
        for d in dirs:
            dx, dy = DX[d]
            nx, ny = x + dx, y + dy
            if 0 <= nx < cols and 0 <= ny < rows and not visited[ny][nx]:
                walls[y][x] &= ~d
                walls[ny][nx] &= ~OPP[d]
                visited[ny][nx] = True
                stack.append((nx, ny))
                moved = True
                break
        if not moved:
            stack.pop()
    # solution path via DFS
    start, goal = (0, 0), (cols - 1, rows - 1)
    path = []

    def dfs(x, y, seen):
        path.append([x, y])
        if (x, y) == goal:
            return True
        seen.add((x, y))
        for d in (N, E, S, W):
            if walls[y][x] & d:
                continue
            dx, dy = DX[d]
            nx, ny = x + dx, y + dy
            if 0 <= nx < cols and 0 <= ny < rows and (nx, ny) not in seen:
                if dfs(nx, ny, seen):
                    return True
        path.pop()
        return False

    dfs(start[0], start[1], set())
    return {"cols": cols, "rows": rows, "walls": walls, "solution": path,
            "start": [0, 0], "goal": [cols - 1, rows - 1]}


# ---------------------------------------------------------------- 조립
def build_daily(content, date):
    rng = random.Random(int(date.replace("-", "")))
    ws = content["worksheet"]
    d = datetime.date.fromisoformat(date)

    out = {
        "date": date,
        "weekday": content.get("weekday") or "월화수목금토일"[d.weekday()],
        "issue": d.timetuple().tm_yday,
        "year": d.year,
        "theme": content.get("theme", ""),
        "editor_note": content.get("editor_note", ""),
        "generated_at": datetime.datetime.now(KST).isoformat(timespec="seconds"),
        "articles": content["articles"],
        "worksheet": {
            "tracing_words": ws["tracing_words"],
            "matching": ws["matching"],
            "matching_order": rng.sample(range(len(ws["matching"])), len(ws["matching"])),
            "proverbs": ws.get("proverbs") or rng.sample(PROVERB_POOL, 3),
            "proverb_order": rng.sample(range(3), 3),
            "ox": ws["ox"],
            "draw_prompt": ws["draw_prompt"],
            "sudoku": make_sudoku(rng, int(ws.get("sudoku_blanks", 8))),
            "maze": make_maze(rng, int((ws.get("maze") or {}).get("cols", 10)),
                              int((ws.get("maze") or {}).get("rows", 12))),
        },
    }
    return out


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write("\n")


def update_archive_index(repo, date):
    idx_path = os.path.join(repo, "data", "archive", "index.json")
    dates = []
    if os.path.exists(idx_path):
        try:
            dates = json.load(open(idx_path, encoding="utf-8")).get("dates", [])
        except Exception:
            dates = []
    if date not in dates:
        dates.append(date)
    dates = sorted(set(dates), reverse=True)
    write_json(idx_path, {"dates": dates})


def git(repo, *args):
    r = subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True)
    return r.returncode, (r.stdout or "") + (r.stderr or "")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", default=datetime.datetime.now(KST).strftime("%Y-%m-%d"))
    ap.add_argument("--content", default="")
    ap.add_argument("--repo", default=DEFAULT_REPO)
    ap.add_argument("--push", action="store_true")
    a = ap.parse_args()

    date = a.date
    content_path = a.content or os.path.join(HERE, "content", f"{date}.json")
    repo = os.path.abspath(os.path.expanduser(a.repo))
    if not os.path.exists(content_path):
        print(f"ERROR: content not found: {content_path}", file=sys.stderr)
        return 2
    if not os.path.isdir(os.path.join(repo, "data")):
        print(f"ERROR: repo data dir not found: {repo}/data (clone tessios/kids-daily-news first)", file=sys.stderr)
        return 2

    content = json.load(open(content_path, encoding="utf-8"))
    errs = validate(content, date)
    if errs:
        print("VALIDATION FAILED:")
        for e in errs:
            print(" -", e)
        return 1

    daily = build_daily(content, date)
    write_json(os.path.join(repo, "data", "daily.json"), daily)
    write_json(os.path.join(repo, "data", "archive", f"{date}.json"), daily)
    update_archive_index(repo, date)
    # 백업용 원고도 저장소 tools/content 에 남긴다(공개되어도 개인정보 없음)
    write_json(os.path.join(repo, "tools", "content", f"{date}.json"), content)

    ws = daily["worksheet"]
    print(f"OK {date} 제{daily['issue']}호 — articles={len(daily['articles'])} "
          f"sudoku blanks={ws['sudoku']['blanks']} maze={ws['maze']['cols']}x{ws['maze']['rows']} "
          f"path={len(ws['maze']['solution'])}")
    print(f"wrote {repo}/data/daily.json, archive/{date}.json")

    if a.push:
        rc, out = git(repo, "add", "-A")
        rc, out = git(repo, "commit", "-m", f"Daily issue {date} (제{daily['issue']}호)")
        print(out.strip()[:500])
        if rc != 0 and "nothing to commit" not in out:
            return 3
        git(repo, "pull", "--rebase", "--autostash", "origin", "main")
        rc, out = git(repo, "push", "origin", "HEAD:main")
        print("push:", rc, out.strip()[:300])
        if rc != 0:
            return 4
    return 0


if __name__ == "__main__":
    sys.exit(main())

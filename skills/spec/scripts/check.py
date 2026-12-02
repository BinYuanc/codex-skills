#!/usr/bin/env python3
"""Check handoff coverage, required sections, task dependencies, and PRD drift state."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys


ID = r"[A-Z][A-Z0-9]*-\d+"
REQUIREMENT_ID = rf"(?![DT]-){ID}"
DECISION_ID = r"D-\d+"
TASK_ID = r"T-\d+"
# shortcut: 扫描静态标注；运行时生成的标注以可定位的原型证据补齐。
MARKER = re.compile(r"""(?<![\w:-])data-req\s*=\s*\\?(["'])([^"'\\]+)\\?\1""")
HTML_COMMENT = re.compile(r"<!--.*?-->", re.S)
TECH_TEMPLATE = Path(__file__).resolve().parents[1] / "references/tech.md"
PRD_REQUIRED_SECTIONS = ("目标与范围", "需求树与业务关联", "权限与非功能护栏")
STATE_STATUSES = {"pending", "in_progress", "verified", "deferred"}
STATE_SCHEMA_VERSION = 1


def sections(path, heading_pattern=r"#{1,6}"):
    heading_re = re.compile(rf"^{heading_pattern}[ \t]+(.+?)[ \t]*$")
    fence_re = re.compile(r"^[ \t]*(`{3,}|~{3,})")
    result = []
    current_heading = None
    body_lines = []
    fence_char = None
    fence_len = 0

    for line in path.read_text(encoding="utf-8").splitlines(keepends=True):
        m_fence = fence_re.match(line)
        if m_fence:
            token = m_fence.group(1)
            if fence_char is None:
                fence_char, fence_len = token[0], len(token)
            elif (token[0] == fence_char and len(token) >= fence_len
                  and line.strip() == token[0] * len(line.strip())):
                fence_char, fence_len = None, 0
        if fence_char is None:
            m_head = heading_re.match(line.rstrip("\r\n"))
            if m_head:
                if current_heading is not None:
                    result.append((current_heading, "".join(body_lines)))
                current_heading = m_head.group(1)
                body_lines = []
                continue
        if current_heading is not None:
            body_lines.append(line)

    if current_heading is not None:
        result.append((current_heading, "".join(body_lines)))
    return result


def table(paths, title, id_pattern, min_columns, *, allow_empty=False, require_each=True):
    rows = {}
    matched_any = False
    for path in paths:
        matches = [body for heading, body in sections(path) if heading == title]
        if len(matches) > 1 or (require_each and len(matches) != 1):
            raise ValueError(f"{path} 必须有一个「{title}」章节")
        if not matches:
            continue
        matched_any = True
        for line in matches[0].splitlines():
            line = line.strip()
            if not line.startswith("|"):
                continue
            cells = [cell.strip() for cell in re.split(r"(?<!\\)\|", line.strip("|"))]
            row_id = cells[0].strip("`")
            if row_id == "编号" or re.fullmatch(r":?-{3,}:?", row_id):
                continue
            if not re.fullmatch(id_pattern, row_id) or len(cells) < min_columns:
                raise ValueError(f"{path}「{title}」格式错误：{line}")
            if row_id in rows:
                raise ValueError(f"{path}「{title}」重复编号：{row_id}")
            rows[row_id] = cells[1:]
    if not matched_any:
        raise ValueError(f"缺少「{title}」章节：{', '.join(map(str, paths))}")
    if not allow_empty and not rows:
        raise ValueError(f"「{title}」没有编号：{', '.join(map(str, paths))}")
    return rows


def has_text(text):
    return text not in {"", "-", "—", "待定", "待补", "无", "N/A"}


def split_tokens(text):
    return [tok.strip("`") for tok in re.split(r"[\s,，、]+", text.strip()) if tok.strip("`")]


def row_digest(req_type, requirement, acceptance):
    canonical = "\n".join((req_type.strip(), requirement.strip(), acceptance.strip()))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def check_task_dependencies(tasks):
    errors = []
    graph = {}
    dep_targets = set()
    for task_id, cells in tasks.items():
        deps_raw = cells[1].strip()
        if not has_text(deps_raw):
            graph[task_id] = []
            continue
        deps = split_tokens(deps_raw)
        bad = [tok for tok in deps if not re.fullmatch(TASK_ID, tok) or tok not in tasks]
        if bad:
            errors.append(f"{task_id} 前置任务不存在或格式错误：{', '.join(bad)}")
        valid_deps = [tok for tok in deps if tok in tasks]
        graph[task_id] = valid_deps
        dep_targets.update(valid_deps)

    state = {}  # None: unvisited, 1: visiting, 2: visited
    cycles = set()

    def dfs(node, path):
        state[node] = 1
        for dep in graph.get(node, ()):
            if state.get(dep) == 1:
                idx = path.index(dep)
                cycles.add(" -> ".join(path[idx:] + [dep]))
            elif not state.get(dep):
                dfs(dep, path + [dep])
        state[node] = 2

    for node in sorted(graph):
        if not state.get(node):
            dfs(node, [node])
    if cycles:
        errors.append(f"任务表前置依赖存在循环：{'; '.join(sorted(cycles))}")
    return errors, dep_targets


def make_state_item(req_id, cells, status="pending", evidence=""):
    req_type, requirement, acceptance = cells[0], cells[1], cells[2]
    return {
        "id": req_id,
        "type": req_type,
        "requirement": requirement,
        "acceptance": acceptance,
        "row_sha256": row_digest(req_type, requirement, acceptance),
        "status": status,
        "evidence": evidence,
    }


def load_state_json(path):
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as err:
        return None, [f"状态文件 JSON 格式错误：{err}"]
    if not isinstance(data, dict):
        return None, ["状态文件根节点必须为 JSON 对象"]
    if data.get("schema_version") != STATE_SCHEMA_VERSION:
        return None, [f"状态文件 schema_version 须为 {STATE_SCHEMA_VERSION}"]
    if not isinstance(data.get("items"), list):
        return None, ["状态文件必须包含 items 数组"]
    return data, []


def init_state(args):
    if args.state.exists() and not args.force:
        return [f"状态文件已存在：{args.state}（如需覆盖请传入 --force，增量同步请用 state-sync）"], []
    prd = table(args.prd, "需求表", REQUIREMENT_ID, 4, require_each=False)
    items = [make_state_item(req_id, cells) for req_id, cells in prd.items()]
    payload = {"schema_version": STATE_SCHEMA_VERSION, "items": items}
    args.state.parent.mkdir(parents=True, exist_ok=True)
    args.state.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return [], []


def sync_state(args):
    if not args.state.exists():
        return init_state(args)
    prd = table(args.prd, "需求表", REQUIREMENT_ID, 4, require_each=False)
    data, load_errors = load_state_json(args.state)
    if load_errors:
        return load_errors, []

    old_by_id = {
        entry["id"]: entry
        for entry in data["items"]
        if isinstance(entry, dict) and isinstance(entry.get("id"), str)
    }
    items = []
    for req_id, cells in prd.items():
        fresh = make_state_item(req_id, cells)
        prev = old_by_id.get(req_id)
        prev_status = prev.get("status") if isinstance(prev, dict) else None
        if (prev
                and prev.get("type") == fresh["type"]
                and prev.get("requirement") == fresh["requirement"]
                and prev.get("acceptance") == fresh["acceptance"]
                and prev.get("row_sha256") == fresh["row_sha256"]
                and isinstance(prev_status, str) and prev_status in STATE_STATUSES):
            fresh["status"] = prev_status
            fresh["evidence"] = prev.get("evidence", "") if isinstance(prev.get("evidence"), str) else ""
        items.append(fresh)

    payload = {"schema_version": STATE_SCHEMA_VERSION, "items": items}
    args.state.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return [], []


def check_state(args):
    errors = []
    warnings = []
    prd = table(args.prd, "需求表", REQUIREMENT_ID, 4, require_each=False)
    data, load_errors = load_state_json(args.state)
    if load_errors:
        return load_errors, warnings

    seen = {}
    for idx, entry in enumerate(data["items"]):
        if not isinstance(entry, dict) or not isinstance(entry.get("id"), str):
            errors.append(f"状态文件第 {idx + 1} 项缺少有效 id")
            continue
        req_id = entry["id"]
        if req_id in seen:
            errors.append(f"状态文件重复编号：{req_id}")
            continue
        seen[req_id] = entry

    missing = prd.keys() - seen.keys()
    extra = seen.keys() - prd.keys()
    if missing:
        errors.append(f"状态文件缺少 PRD 需求：{', '.join(sorted(missing))}")
    if extra:
        errors.append(f"状态文件包含 PRD 不存在的需求：{', '.join(sorted(extra))}")

    verified_count = 0
    deferred_ids = []
    for req_id, cells in prd.items():
        entry = seen.get(req_id)
        if not entry:
            continue
        expected = make_state_item(req_id, cells)
        if (entry.get("type") != expected["type"]
                or entry.get("requirement") != expected["requirement"]
                or entry.get("acceptance") != expected["acceptance"]
                or entry.get("row_sha256") != expected["row_sha256"]):
            errors.append(f"{req_id} 内容或校验码与当前 PRD 不一致（请确认未篡改，合法修订后运行 state-sync）")
        status = entry.get("status")
        if not isinstance(status, str) or status not in STATE_STATUSES:
            errors.append(f"{req_id} 状态无效（须为 pending/in_progress/verified/deferred）：{status!r}")
            continue
        raw_ev = entry.get("evidence", "")
        if not isinstance(raw_ev, str):
            errors.append(f"{req_id} 的 evidence 须为字符串")
            continue
        evidence = raw_ev.strip()
        if status == "verified":
            verified_count += 1
            if not has_text(evidence):
                errors.append(f"{req_id} 状态为 verified 但缺少 evidence 证据")
        elif status == "deferred":
            deferred_ids.append(req_id)
            if not has_text(evidence) or len(evidence) < 4:
                errors.append(f"{req_id} 状态为 deferred 但缺少明确延期理由")
            elif args.require_done and not re.search(rf"\b{DECISION_ID}\b", evidence):
                errors.append(f"{req_id} 在 --require-done 下标为 deferred，evidence 须引用已定决策编号（如 D-001）")
        elif args.require_done and status in {"pending", "in_progress"}:
            errors.append(f"{req_id} 尚未完成（当前状态：{status}）")

    if args.require_done and prd and verified_count == 0 and deferred_ids:
        errors.append("所有需求均为 deferred，未完成任何交付项")
    elif deferred_ids:
        warnings.append(f"以下需求标为 deferred（请确认已在决策表批准）：{', '.join(sorted(deferred_ids))}")
    return errors, warnings


def check(args):
    if args.stage == "state-init":
        return init_state(args)
    if args.stage == "state-sync":
        return sync_state(args)
    if args.stage == "state-check":
        return check_state(args)

    errors = []
    warnings = []

    def report(label, ids, *, warn=False):
        if ids:
            msg = f"{label}：{', '.join(sorted(ids))}"
            (warnings if warn else errors).append(msg)

    coverage = {}
    if args.coverage:
        coverage = table(args.coverage, "原型覆盖表", REQUIREMENT_ID, 5)
        tags = set()
        for path in args.source:
            cleaned = HTML_COMMENT.sub("", path.read_text(encoding="utf-8"))
            for _, value in MARKER.findall(cleaned):
                ids = value.split()
                if not ids or any(not re.fullmatch(REQUIREMENT_ID, item) for item in ids):
                    errors.append(f"{path} 的 data-req 编号无效：{value!r}")
                tags.update(ids)
        report("原型覆盖表里标为代码、源码缺少 data-req",
               {item for item, cells in coverage.items() if cells[0] == "代码"} - tags)
        report("原型源码有 data-req、覆盖表未登记", tags - coverage.keys())
        report("原型覆盖表缺标注类型或证据", {
            item for item, (kind, _, _, evidence, *_) in coverage.items()
            if kind not in {"代码", "证据"} or not has_text(evidence)
        })
    if args.stage == "prototype":
        return errors, warnings

    prd = table(args.prd, "需求表", REQUIREMENT_ID, 4, require_each=False)
    ui_ids = {item for item, cells in prd.items() if cells[0] == "界面"}
    report("PRD 需求类型须为界面或非界面",
           {item for item, cells in prd.items() if cells[0] not in {"界面", "非界面"}})
    if args.coverage:
        report("原型有、PRD 界面需求未登记", coverage.keys() - ui_ids)
        report("PRD 界面需求有、原型覆盖表未登记", ui_ids - coverage.keys())
    elif ui_ids:
        report("未提供 --coverage，以下界面需求缺少原型核对", ui_ids, warn=args.draft)

    prd_sections_map = {}
    for path in args.prd:
        for heading, body in sections(path, "##"):
            text = body.strip()
            if has_text(text):
                prd_sections_map.setdefault(heading, []).append(text)

    missing_prd_sections = [s for s in PRD_REQUIRED_SECTIONS if s not in prd_sections_map]
    if missing_prd_sections:
        report("PRD 缺少必需章节或内容，请按 references/prd.md 补齐", missing_prd_sections)

    if "需求树与业务关联" in prd_sections_map:
        tree_text = "\n".join(prd_sections_map["需求树与业务关联"])
        tree_ids = set(re.findall(rf"(?<![A-Za-z0-9-]){REQUIREMENT_ID}(?![A-Za-z0-9-])", tree_text))
        report("PRD 需求表有、需求树未挂接", prd.keys() - tree_ids)
        prefixes = {item.split("-", 1)[0] for item in prd}
        unknown_tree_ids = {
            item for item in tree_ids - prd.keys()
            if item.split("-", 1)[0] in prefixes
        }
        report("PRD 需求树引用了需求表不存在的编号", unknown_tree_ids)
    if args.stage == "prd":
        return errors, warnings

    decisions = table([args.handoff], "决策表", DECISION_ID, 4, allow_empty=True)
    report("决策状态须为已定、待定或阻塞",
           {item for item, cells in decisions.items() if cells[0] not in {"已定", "待定", "阻塞"}})
    blocked = {item for item, cells in decisions.items() if cells[0] == "阻塞"}
    pending_decisions = {item for item, cells in decisions.items() if cells[0] == "待定"}
    report("仍有阻塞决策，技术稿只能作为草稿", blocked, warn=args.draft)

    tech_sections = dict(sections(args.tech, "##"))
    missing_sections = {
        heading for heading, _ in sections(TECH_TEMPLATE, "##")
        if not has_text(tech_sections.get(heading, "").strip())
    }
    if missing_sections:
        report("技术稿缺少必需章节或内容，请按 references/tech.md 补齐", missing_sections)
        return errors, warnings

    tasks = table([args.tech], "任务表", TASK_ID, 5, allow_empty=True)
    dep_errors, dep_targets = check_task_dependencies(tasks)
    errors.extend(dep_errors)

    routes = table([args.tech], "需求与决策去向表", ID, 4)
    approved = {item for item, cells in decisions.items() if cells[0] == "已定"}
    known_ids = prd.keys() | coverage.keys() | decisions.keys()
    report("技术稿缺少去向", (prd.keys() | coverage.keys() | approved) - routes.keys())
    report("技术稿去向表引用未知编号", routes.keys() - known_ids)
    unapproved_in_routes = routes.keys() & (blocked | pending_decisions)
    if unapproved_in_routes:
        report("技术稿去向表引用尚未拍板的决策（待定／阻塞）", unapproved_in_routes, warn=args.draft)

    referenced_tasks = set()
    for item, (status, task_or_reason, files, *_) in routes.items():
        if status == "实施":
            task_ids = set(split_tokens(task_or_reason))
            if not task_ids or not has_text(files):
                errors.append(f"{item} 实施项需要任务编号和文件路径")
            report(f"{item} 引用任务表中不存在的任务", task_ids - tasks.keys())
            referenced_tasks.update(task_ids & tasks.keys())
        elif status in {"延期", "沿用"}:
            if not has_text(task_or_reason):
                errors.append(f"{item} 的{status}项缺少理由或依据")
        else:
            errors.append(f"{item} 的去向须为实施、延期或沿用")

    orphan_tasks = tasks.keys() - referenced_tasks - dep_targets
    report("任务表存在未被去向表或前置依赖引用的孤儿任务", orphan_tasks)
    return errors, warnings


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stage", choices=("prototype", "prd", "tech", "state-init", "state-sync", "state-check"))
    parser.add_argument("--coverage", type=Path, nargs="+", action="extend", default=[])
    parser.add_argument("--source", type=Path, nargs="+", action="extend", default=[])
    parser.add_argument("--prd", type=Path, nargs="+", action="extend")
    parser.add_argument("--handoff", type=Path)
    parser.add_argument("--tech", type=Path)
    parser.add_argument("--state", type=Path)
    parser.add_argument("--draft", action="store_true")
    parser.add_argument("--require-done", action="store_true")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    if (args.stage == "prototype" or args.source) and not args.coverage:
        parser.error("原型核对或传入 --source 时需要 --coverage")
    if args.stage != "prototype" and not args.prd:
        parser.error(f"{args.stage} 阶段需要 --prd")
    if args.stage == "tech" and not (args.handoff and args.tech):
        parser.error("tech 阶段需要 --handoff 和 --tech")
    if args.stage in {"state-init", "state-sync", "state-check"} and not args.state:
        parser.error(f"{args.stage} 需要 --state")

    try:
        errors, warnings = check(args)
    except (OSError, ValueError) as error:
        errors, warnings = [str(error)], []
    labels = {
        "tech": "技术稿核对",
        "state-init": "状态清单初始化",
        "state-sync": "状态清单同步",
        "state-check": "状态清单核对",
    }
    label = labels.get(args.stage, "编号核对")
    for w in warnings:
        print(f"[警告] {w}", file=sys.stderr)
    if errors:
        print(f"{label}失败", *errors, sep="\n- ", file=sys.stderr)
        return 1
    suffix = "（草稿模式）" if args.draft and warnings else ""
    print(f"{args.stage} {label}通过{suffix}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

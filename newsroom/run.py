"""One-shot local draft runner. The inherited flock is released on exit or crash."""
import argparse
from datetime import datetime, timezone, timedelta
import fcntl
import os
from pathlib import Path
import re
import shutil
import sys
import time
from shifts import target, end

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
mode = parser.add_mutually_exclusive_group(required=True)
mode.add_argument("--scheduled", action="store_true", help="real local review queue, never deploy")
mode.add_argument("--test", metavar="NAME", help="isolated capture, no scheduled state")
parser.add_argument("--slot", choices=["08", "14", "20"])
parser.add_argument("--check", metavar="JSON", help="validate edited issue against its run")
parser.add_argument("--replay", action="store_true", help="test only, existing site and Horizon snapshot, no network")
args = parser.parse_args()
desktop = os.environ.get('CODEX_THREAD_ID') == (os.environ.get('AITOWN_LEGACY_THREAD') or '__disabled__')
if desktop and (args.test or args.check):
    parser.error('DESKTOP_READ_ONLY: no new work or checks')
if args.test is not None and not re.fullmatch(r"[a-zA-Z0-9_-]{1,64}", args.test):
    parser.error("use a short alphanumeric test name")
if args.test and not args.slot:
    parser.error("specify --slot for a test")
if args.replay and not args.test:
    parser.error("replay requires --test NAME")
if args.check and not args.slot:
    parser.error("specify --slot of the draft")
beijing = timezone(timedelta(hours=8))
slot = args.slot
start = None
if args.scheduled and not args.check:
    now = datetime.now(beijing)
    try:
        start = target(now, slot)
    except ValueError as error:
        parser.error(str(error))
    slot = start.strftime("%H")
    if start > now:
        print("WAITING for Beijing shift", start.isoformat(), file=sys.stderr, flush=True)
        time.sleep((start - now).total_seconds())
node = shutil.which("node")
if not node:
    parser.error("Node 24 required")
os.umask(0o077)
root = here/"local"/("tests/"+args.test if args.test else "queue")
if desktop and not (root/'.lock').is_file():
    sys.exit('DESKTOP_READ_ONLY: no project queue yet. Stop here.')
root.mkdir(parents=True, exist_ok=True)
lock = (root/".lock").open("a")
try:
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
except BlockingIOError:
    print("WAITING for current newsroom owner", file=sys.stderr, flush=True)
    fcntl.flock(lock, fcntl.LOCK_EX)
# A queued follower may have waited longer than the JS freshness guard.
# Never drift to another date or launch a new capture after this shift.
now = datetime.now(beijing)
if start and not start <= now < end(start):
    run = start.strftime("%Y-%m-%d-%H")
    if not (root/run/"manifest.json").is_file():
        sys.exit(f"Shift {run} closed without a result. Check pending evidence and editorial handoff.")
    reuse_only = run
else:
    reuse_only = ""
if desktop:
    reuse_only = start.strftime("%Y-%m-%d-%H")
    if not (root/reuse_only/"manifest.json").is_file():
        sys.exit('DESKTOP_READ_ONLY: no completed shift. Stop here.')
os.set_inheritable(lock.fileno(), True)
os.environ["AITOWN_LOCKED"] = "1"
os.execv(node, [str(node), str(here/"run.mjs"), str(root), now.isoformat(), slot or "-",
                "replay" if args.replay else "test" if args.test else "scheduled",
                str(Path(args.check).resolve()) if args.check else "", reuse_only])

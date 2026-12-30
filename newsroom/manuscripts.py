"""Single-machine, local review desk. No network, posting or publication path."""
import argparse
import datetime as dt
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE / 'local'
DESKTOP = os.environ.get('AITOWN_LEGACY_THREAD') or '__disabled__'
PARTS = ('articles', 'briefing', 'art')


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(file):
    return json.loads(file.read_text())


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def record(file, data):
    # Never replace an existing event. Link the complete file into place.
    with tempfile.NamedTemporaryFile(dir=file.parent, delete=False) as tmp:
        tmp.write((json.dumps(data, ensure_ascii=False, indent=2)+'\n').encode())
        tmp.flush()
        os.fsync(tmp.fileno())
    try:
        os.link(tmp.name, file)
    finally:
        Path(tmp.name).unlink()


def now():
    return dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).isoformat()


def inventory(folder):
    files = {}
    for f in sorted(folder.rglob('*')):
        require(not f.is_symlink(), 'Links not accepted in packet')
        if f.is_file() and f != folder/'submission.json':
            require(f.stat().st_size > 0, 'Empty '+f.name)
            files[str(f.relative_to(folder))] = digest(f)
    return files


def verify_queue(queue, run):
    require(read(queue/run/'manifest.json').get('artifacts'), 'Missing queue integrity digests')
    subprocess.run(['node', '--input-type=module', '-e',
                    "import {staged} from './run.mjs';staged(process.argv[1],process.argv[2],'scheduled')",
                    str(queue),run], cwd=HERE, check=True)
    return digest(queue/run/'manifest.json')


def validate_issue(folder, issue):
    # Bind all article keys, source labels, timestamps and text to the same shift.
    result = subprocess.run(['node','--input-type=module','-e',"""
import {validate} from './desk.mjs'
import {readFileSync as read} from 'node:fs'
const load=x=>JSON.parse(read(process.argv[1]+'/'+x+'.json'))
console.log(JSON.stringify(validate(JSON.parse(read(0)),load('candidates'),load('manifest').asof)))
""",str(folder)],cwd=HERE,input=json.dumps(issue),capture_output=True,text=True)
    require(result.returncode==0 and json.loads(result.stdout)==issue, 'Briefing does not match the validated bilingual candidate set')


def perform(root, run, actor, action, version=None, report=None, previous=None):
    require(re.fullmatch(r'20\d\d-\d\d-\d\d-(08|14|20)',run),'Bad shift')
    dt.datetime.strptime(run,'%Y-%m-%d-%H')
    require(action=='status' or (actor and actor != DESKTOP),'Only the project team can write')
    queue = root/'queue'
    packet = root/'manuscripts'/run
    manifest = verify_queue(queue,run)
    if run.endswith('-14'):
        require(action=='status','14 is candidates only')
        return dict(status='CANDIDATES_ONLY',run=run,dir=str(queue/run))
    packet.mkdir(parents=True, exist_ok=True)
    with (packet/'.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        versions = sorted(int(p.name[1:]) for p in packet.glob('r*') if re.fullmatch(r'r[1-9]\d*',p.name))
        require(versions==list(range(1,len(versions)+1)),'Broken version sequence')
        last, verdict, claimed = None, None, None
        writers=set()
        for v in versions:
            folder=packet/f'r{v}'
            claim=read(folder/'claim.json')
            sub=read(folder/'submission.json')
            require((claim['run'],claim['version'],claim['manifest'],claim['previous'])==(run,v,manifest,last),'Wrong shift / parent')
            require(sub['files']==inventory(folder),'Packet changed')
            require(not last or (verdict and 'revise' in verdict['decision'].values()),'Unrequested revision')
            writers.update([claim['owner'],*claim.get('contributors',[])])
            last=digest(folder/'submission.json')
            ack=packet/f'ack-r{v}.json'
            result=packet/f'decision-r{v}.json'
            claimed=read(ack) if ack.exists() else None
            verdict=read(result) if result.exists() else None
            if claimed:
                require(claimed['submission']==last and claimed['reviewer'] not in writers,'Invalid acknowledgement')
            if verdict:
                require(claimed and verdict['submission']==last and verdict['reviewer']==claimed['reviewer']
                        and set(verdict['decision'])==set(PARTS) and all(x in ('pass','revise') for x in verdict['decision'].values())
                        and verdict['notes'].strip(), 'Invalid decision')
        n=len(versions)
        work=packet/f'work-r{n+1}'
        require(list(packet.glob('work-r*'))==([work] if work.exists() else []),'Unexpected work folder')
        status=('REVISION_REQUIRED' if 'revise' in verdict['decision'].values() else 'REVIEW_RECORDED') if verdict else (
                'IN_REVIEW' if claimed else 'AWAITING_REVIEW' if last else 'OPEN')
        state=dict(run=run,version=n,submission=last,status=status,dir=str(packet))
        if work.exists():
            require(status in ('OPEN','REVISION_REQUIRED') and not work.is_symlink(), 'Unexpected working copy')
            claim=read(work/'claim.json')
            require((claim['run'],claim['version'],claim['manifest'],claim['previous'])==(run,n+1,manifest,last),'Wrong claim')
            state.update(status='IN_PROGRESS',owner=claim['owner'],work=str(work),workingVersion=n+1)
        if action=='status':
            return state
        if action=='claim':
            if work.exists():
                return dict(state,status='RESUME' if claim['owner']==actor else 'BUSY')
            if status not in ('OPEN','REVISION_REQUIRED'):
                return state
            require(previous==last,'Revision needs previous submission digest')
            tmp=Path(tempfile.mkdtemp(prefix='.claim-',dir=packet))
            record(tmp/'claim.json',dict(run=run,version=n+1,owner=actor,at=now(),manifest=manifest,previous=last))
            tmp.rename(work)
            return dict(state,status='CLAIMED',work=str(work),workingVersion=n+1)
        if action=='submit':
            if not work.exists() and n and n==version:
                return state
            require(work.exists() and version==n+1 and claim['owner']==actor,'Wrong author / version')
            require(isinstance(claim.get('contributors',[]),list) and all(isinstance(i,str) and i.strip() for i in claim.get('contributors',[])), 'Invalid contributors')
            files=inventory(work)
            for name in ('articles.md','briefing.json','sources.json','art/index.json','review.md'):
                require(name in files,'Missing '+name)
            require(read(work/'sources.json') and read(work/'art/index.json'),'Missing evidence')
            issue=read(work/'briefing.json')
            require(issue.get('key')==read(queue/run/'manifest.json')['key'] and 3<=len(issue['items'])<=8,'Wrong issue')
            require(all(all(str(row.get(k) or '').strip() for k in ('url','title','titleEn','body','bodyEn','why','whyEn')) for row in issue['items']),'Incomplete bilingual copy')
            validate_issue(queue/run, issue)
            receipt=work/'submission.json'
            if not receipt.exists():
                record(receipt,dict(files=files,at=now()))
            require(read(receipt)['files']==inventory(work),'Changed while sealing')
            work.rename(packet/f'r{version}')
            return dict(run=run,status='AWAITING_REVIEW',version=version,submission=digest(packet/f'r{version}/submission.json'),dir=str(packet/f'r{version}'))
        require(n and n==version and previous==last and actor not in writers and not work.exists(),'Stale packet or author may not review')
        if action=='ack':
            if claimed:
                return dict(state,reviewer=claimed['reviewer'])
            record(ack,dict(submission=last,reviewer=actor,at=now()))
            return dict(state,status='IN_REVIEW',reviewer=actor)
        require(action=='decide' and claimed and claimed['reviewer']==actor and not verdict,'Not assigned or already reviewed')
        decision=report.get('decision',{})
        require(set(decision)==set(PARTS) and all(x in ('pass','revise') for x in decision.values())
                and isinstance(report['notes'],str) and report['notes'].strip(),'Need three findings and explicit notes')
        record(result,dict(submission=last,reviewer=actor,at=now(),decision=decision,notes=report['notes']))
        return dict(state,status='REVISION_REQUIRED' if 'revise' in decision.values() else 'REVIEW_RECORDED')


if __name__=='__main__':
    os.umask(0o077)
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=['status','claim','submit','ack','decide'])
    parser.add_argument('run')
    parser.add_argument('--version',type=int)
    parser.add_argument('--submission')
    parser.add_argument('--report',type=Path)
    a=parser.parse_args()
    try:
        print(json.dumps(perform(ROOT,a.run,os.environ.get('CODEX_THREAD_ID'),a.action,a.version,
                          read(a.report) if a.report else {},a.submission),ensure_ascii=False,indent=2))
    except (OSError,ValueError,KeyError,TypeError,subprocess.CalledProcessError) as exc:
        parser.exit(1,'STOP: '+str(exc)+'\n')

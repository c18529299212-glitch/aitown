"""Fetch public discovery metadata only. No provider keys, model calls or outbound publishing."""
import os, sys, subprocess, json, asyncio
from pathlib import Path
from datetime import datetime, UTC, timedelta
import httpx

root = Path(__file__).resolve().parents[1]
upstream = root.parent / "horizon-upstream-1227"
revision = "adff6117df6539c257cfd2233d6a3477e657a52d"
def git(*args):
    return subprocess.check_output(["git", "-C", str(upstream), *args], text=True).strip()
if git("rev-parse", "HEAD") != revision or git("status", "--porcelain", "--", "src"):
    sys.exit("Horizon source changed. Review it before running.")
os.environ.pop("GITHUB_TOKEN", None)
sys.path.insert(0, str(upstream))
from src.models import (GitHubSourceConfig, GoogleNewsConfig, HackerNewsConfig,
                        RedditConfig, RedditSubredditConfig)
from src.scrapers.github import GitHubScraper
from src.scrapers.google_news import GoogleNewsScraper
from src.scrapers.hackernews import HackerNewsScraper
from src.scrapers.reddit import RedditScraper

async def allow_public(request):
    if request.url.scheme != "https" or request.url.host not in {
        "github.com", "api.github.com", "hacker-news.firebaseio.com",
        "news.google.com", "www.reddit.com", "old.reddit.com"
    }:
        raise ValueError("Unexpected origin")
    for key in ("authorization", "cookie"):
        request.headers.pop(key, None)

async def main():
    now = datetime.now(UTC)
    since = now - timedelta(hours=48)
    async with httpx.AsyncClient(timeout=14, trust_env=False,
          event_hooks={"request":[allow_public]}, headers={"User-Agent":"Aitown/2.0 (+https://aitown.work/)"},
          limits=httpx.Limits(max_connections=6)) as client:
        feeds = {
          "github":GitHubScraper([GitHubSourceConfig(type="trending", since="daily"),
            *[GitHubSourceConfig(type="repo_releases", owner=o, repo=r)
              for o,r in [("openai","codex"),("anthropics","claude-code"),("ggml-org","llama.cpp")]]], client),
          "google":GoogleNewsScraper(GoogleNewsConfig(enabled=True, max_results=45,
              query='("OpenAI" OR "Anthropic" OR "DeepMind" OR "DeepSeek" OR "Qwen" OR "AI models")'), client),
          "hn":HackerNewsScraper(HackerNewsConfig(fetch_top_stories=30, min_score=20), client),
          "reddit":RedditScraper(RedditConfig(fetch_comments=0, subreddits=[
            RedditSubredditConfig(subreddit=sub, fetch_limit=12, min_score=15)
            for sub in ["LocalLLaMA","MachineLearning"]]),client)
        }
        async def collect(name, scraper):
            try:
                result = await asyncio.wait_for(scraper.fetch(since), 80)
                rows = []
                for x in result.items:
                    if x.url.scheme != "https" or x.url.username or x.url.password: continue
                    meta = x.metadata
                    rows.append(dict(title=x.title[:350], url=str(x.url), time=x.published_at.isoformat(),
                        context=(x.content or "")[:280] if name=="github" else "",
                        **{k:meta[k] for k in ("discussion_url","score","descendants","stars_period",
                            "source_name","subreddit","prerelease") if k in meta}))
                return dict(status=result.status, failures=result.failures, items=rows)
            except Exception as e:
                return dict(status="failure", failures={name:type(e).__name__}, items=[])
        results=dict(zip(feeds, await asyncio.gather(*(collect(*pair) for pair in feeds.items()))))
        out = root/"build/audit/horizon.json"
        out.parent.mkdir(parents=True,exist_ok=True)
        out.with_suffix(".tmp").write_text(json.dumps(dict(revision=revision, captured=now.isoformat(), feeds=results), indent=2))
        out.with_suffix(".tmp").replace(out)
        for name, data in results.items():
            print(name, data["status"], len(data["items"]), list(data["failures"])[:4])
        if not any(d["items"] for d in results.values()): sys.exit("No fresh candidates")
asyncio.run(main())

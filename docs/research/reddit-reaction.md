# How hot was the reaction? r/coffeejp post, 2026-12

*No usernames. The post asked which coffee chains in Japan serve espresso. See [reddit-outreach.md](reddit-outreach.md) for why it was posted.*

## 1. What we want to know

Did this post get **more reaction than a normal post in the same subreddit**? Raw numbers (15 comments) mean little without a baseline, so every measure below is compared with the subreddit's usual level.

## 2. Measures

| # | Measure | Formula | Why |
|---|---|---|---|
| M1 | Comments by others | all comments − the poster's own replies | The poster's replies inflate the count |
| M2 | Distinct commenters | unique accounts other than the poster | 1 person × 3 comments ≠ 3 people |
| M3 | Thread share of the week | (post + comments) ÷ the subreddit's weekly contributions | Uses the sidebar number; needs no other data |
| M4 | Reach ratio | post views ÷ the subreddit's weekly visitors | Views are only visible to the poster, so this replaces a views comparison |
| M5 | Talk rate | comments ÷ views × 1,000 | Of those who saw it, how many spoke |
| M6 | **Comment percentile** (main measure) | rank of M1 **counted over each post's first 72 hours**, among the subreddit's posts of the last year (crossposts left out) | The direct answer to "more than usual?", with every post given the same time |
| M7 | **Heat ratio** | M1 in 72 hours ÷ the median of the same count (same set as M6) | Easy to read: 3.0 = three times a normal post |
| M8 | Score percentile | rank of the net score in the same set | Comments can be high while votes are low (debate, or "just Google it") |

**Reading it:**
- Hot: M6 ≥ 90th percentile, or M7 ≥ 3.
- Above normal: M6 between 75 and 90.
- Normal: below 75.
- High comments with a low score (M8 < 50) = people care about the question, but the post itself didn't land. Worth rewording the next one.

**Fair comparison:**
- **Same age.** Other posts' totals were collected over weeks to a year; ours over 3 days. So every post is counted over its first 72 hours only, using each comment's time.
- Leave out crossposts and posts removed by moderators.

## 3. Results (post 3 days old)

From the post page and the subreddit sidebar:
- Comments: 15
- Score: 1
- Views: 3.8K
- Weekly visitors: 1.6K
- Weekly contributions: 34

| # | Measure | Value |
|---|---|---|
| M1 | Comments by others | **13** (15 − 2 from the poster), all in the first 72 hours (11 comments in the first 24) |
| M2 | Distinct commenters | **11** |
| — | Thread shape | 9 top-level comments, 6 replies; the longest chain is 5 deep (a follow-up about flat whites) |
| M3 | Thread share of the week | (1 + 15) ÷ 34 = **47%** |
| M4 | Reach ratio | 3,800 ÷ 1,600 = **2.4×** |
| M5 | Talk rate | 15 ÷ 3,800 × 1,000 = **3.9 per 1,000 views** |
| M6 | Comment percentile | **94th** (6th of 91 posts over a year, ours included); **92nd** among text posts |
| M7 | Heat ratio | 13 ÷ median 3 = **4.3×**; 13 ÷ 4 = **3.3×** among text posts |
| M8 | Score percentile | **3rd–22nd** (the shown score was 0, 1 and 2 in three views the same day; Reddit adjusts shown scores) |

**Verdict: hot for comments, cold for votes.**
- Comments: counted over the same first 3 days, only 5 posts in the last year drew more comments from others. That is above the 90th-percentile line, against all posts and against text posts alone.
- Votes: in the bottom quarter of the subreddit. People wanted to answer the question, but few upvoted the post.
- In this subreddit, plain recommendation questions draw answers but not votes (another "where should I go" question had 11 comments and a score of 0). So the low score is partly the post type.
- **An earlier version of this doc said "above normal, not hot".** That compared our 3-day count with other posts' lifetime totals, which favoured older posts. Matching ages changed the answer.

## 4. Baseline

**Data:**
- The latest 100 posts from the subreddit's "new" listing, from 1 day to just over a year old (read 2026-12-08).
- For each post, the time of every comment was read from its old Reddit page with [reddit-reaction-collect.js](reddit-reaction-collect.js), run in the founder's browser. The script only reads public pages and keeps no usernames.
- 647 of the 690 comments had a time. The rest were deleted.

**Comparison set (main):**
- Start from posts at least 3 days old, other than ours: 97.
- Leave out 7 crossposts (shown with no source subreddit), since their comments live elsewhere.
- That leaves **90 posts**.

**When comments arrive:** across those 90 posts, 66% of comments came in the first 24 hours and 83% in the first 72 hours. So lifetime totals are about 1.2× the 3-day count on average, but much more for a few long-running threads.

Comments by others in the first 72 hours (ours: 13):

| Set | Posts | Median | Mean | 75th pct | 90th pct | Ours: percentile | Rank | × median |
|---|---|---|---|---|---|---|---|---|
| **Main: last year** | 90 | 3 | 4.3 | 6 | 9.0 | **94** | **6 of 91** | **4.3×** |
| Last 90 days | 24 | 4 | 4.5 | 6.25 | 7.7 | 96 | 2 of 25 | 3.3× |
| Text posts only (same type as ours) | 51 | 4 | 5.6 | 7 | 11.0 | **92** | 5 of 52 | **3.3×** |
| Photo and link posts only | 39 | 1 | 2.4 | 3 | 7.0 | 97 | 2 of 40 | 13× |

The same comparison with other counts, last year, all 90 posts:

| Count | Median | Ours | Ours: percentile | × median |
|---|---|---|---|---|
| All comments, first 72 hours | 4 | 15 | 89 | 3.8× |
| All comments, first 24 hours | 2 | 11 | 87 | 5.5× |
| All comments, lifetime (not age-matched; the first version) | 5 | 15 | 84 | 3.0× |

- **The 5 posts with more comments from others in their first 3 days** are all questions people answer from their own experience, or a shop write-up:
  - better-value beans than a named roaster (27)
  - home roasting in Japan (25)
  - coffee recommendations in Osaka (21)
  - a Starbucks Reserve Roastery photo post (18)
  - where to buy espresso beans in Tokyo (16)
- **Text and photo posts behave differently.**
  - Photo posts get votes (median score 22) but few comments.
  - Text posts get comments but few votes (median score 3). Ours (0–2) is in their bottom third.

**Limits:**
- Older posts were made when the subreddit was smaller and slower. The last-90-days row (96th percentile) agrees with the year, so this does not change the answer.
- The comment counts per post come from one read on 2026-12-08. Deleted comments (6%) are missing from every post, ours included.
- 90 posts is still a small set: one or two posts either way moves the percentile by about 1 point.

## 5. What it means for the product

- **The question is worth asking.** 11 different people answered. Given the same 3 days, only 5 of 90 posts in the last year drew more comments from others.
- **The answers back the change to "espresso machine or not".** People want to know where they can get espresso or an Americano at all, and the chain they named most is Starbucks, which has a machine everywhere. Nobody asked whether a machine is semi or fully automatic.
- **Next post:**
  - Lead with something to look at (a list, a map, photos) rather than a bare question. Photo and list posts here get higher scores.
  - Measure it the same way at 3 and 7 days.

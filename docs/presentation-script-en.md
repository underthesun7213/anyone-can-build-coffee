# Presentation script (English)

Status: draft for 2026-12-11, 15:00 JST · Korean source with sources and notes: [presentation-script.md](presentation-script.md)

- Lines marked **(founder)** are the founder's own words, translated from Korean without changing their meaning. The other lines are Claude's draft from the project documents.
- About 8 minutes. Times are a guide.
- *No real person's name or personal data.*

---

## 1. Title (10 s)

**Screen:** logo, "Find your real espresso.", espresso-japan.juha.dev

> This is a map of Shibuya, Omotesando and Harajuku that tells you whether a cafe has an espresso machine.

## 2. Problem (90 s)

**Screen:** "Before you walk in, can you tell if this cafe has an espresso machine?" → **From web pages: about 20 of 36 cafes (56%), no.**

> **(founder)** Do you all like coffee? Coffee is a drink of modern life, drunk all over the world. Measured in raw beans, the world uses about twice as much coffee as cocoa, the bean chocolate is made from. With a market that big, people's tastes differ. Personally, I like an Americano: a strong espresso with water, where you can taste the coffee oils. And I don't really like Starbucks, because it only tastes bitter.
>
> **(founder)** I have lived in Japan for about a year now, and what I've noticed is that Japan loves very bitter drip coffee. Seeing that most cafes had no espresso machine, I despaired. And whenever I came across a cafe that did have one, I thought: I wish I could have known about this place in advance.
>
> So we looked at 36 independent cafes in the launch area, with AI reading their websites, menus and articles. For about 20 of them, 56%, web pages alone could not tell us whether there is a machine.
>
> You can find out by scrolling through each cafe's photos on Google Maps. But you have to do that for every single cafe. This site does that work in advance.

## 3. Solution (60 s)

**Screen:** one cafe page: the status badge, the source link, the checked date.

> Each cafe answers one question: is there an espresso machine? Instead of star ratings, we show that answer, where we checked it, and when.
>
> We count espresso-based coffee. Even if the menu doesn't say "espresso", an Americano or a lungo from a machine counts. So Lawson is a yes, and FamilyMart and 7-Eleven, which use drip machines, are a no.
>
> **(founder)** Why espresso-based coffee and not just espresso? Because there are many more kinds of coffee made on an espresso base than espresso itself, and people drink them much more.
>
> **(founder)** Cafes without a machine are hidden from the list, not deleted. At this early stage there's no need to delete them as unneeded when we can simply hide them. There's no image data and the set is small, so it costs nothing to keep them.

## 4. Market validation (60 s)

**Screen:** two columns. "We have evidence" / "Not yet".

| We have evidence | Not yet |
|---|---|
| About 20 of 36 cafes: no machine answer from web pages | 0 of 3 interviewees rated the pain 4 or more |
| Reddit post: 6th of 91 posts in a year for comments | 0 requests for a list or a site |

> We confirmed that the information is scattered. We have not confirmed that it really hurts. All three people we interviewed said it wasn't a big problem, or described no problem, and none of them drinks espresso often.
>
> On the other hand, a question we posted on r/coffeejp, "Which chains actually serve espresso?", got 13 comments from 11 people in three days. That put it 6th out of 91 posts that year for comments. But it got few upvotes, and nobody asked for a list.
>
> **(founder)** Coffee is a matter of taste, and espresso is just one kind of it. I think people probably don't go as far as suffering over it. I myself use a moka pot or a French press to make strong coffee where I can enjoy the coffee oils.

## 5. Market size (40 s)

**Screen:** funnel. 42.68 M → 7.21 M → 6.35 M (about 122,000 a week) · plus about 162,000 residents.

> In 2025, 42.68 million people visited Japan. 7.21 million came from ten countries we define as espresso cultures, and about 6.35 million of them visited Tokyo. That's about 122,000 a week. About 162,000 people from the same ten countries also live in Japan.
>
> Our first goal is 100 visits a week by month three, less than 0.1% of that. These numbers are a ceiling, not demand.

**Small print on screen:** "Espresso cultures" is our own list: Australia, New Zealand, UK, Ireland, France, Germany, Italy, Spain, USA, Canada. The Tokyo figure covers 8 of them.

## 6. Product and demo (2 min)

**Demo order:** list and map (40 cafes) → Near me / By station → a cafe page (status, source, date) → Google sign-in → save to My list → the submit form → switch EN ↔ JA.

> There are 41 cafes in the database. The one without a machine is hidden from the list, not deleted. Eleven of them were added yesterday: Ask Maps suggested them, and we confirmed each one from its Google Maps photos. The five chains (Tully's, Doutor, Lawson, FamilyMart and 7-Eleven) are answered once for the whole chain. A submission doesn't go live until an admin reviews it.

## 7. Business model (15 s)

> There's no revenue model for now. It's an undergraduate side project; if running costs appear, we'll consider ads then.

## 8. Getting users (30 s)

> Our launch community is Reddit's r/coffeejp. We first posted only a question, with no link, to measure the reaction. The goal is 100 visits a week by month three; below 20 a week, we stop.

## 9. Competition (60 s)

**Screen:** left, Ask Maps answers ("Shibuya 6, Omotesando 5, Harajuku 5 · chains 0"); right, our map with 40 cafes on one screen.

> On Google Maps you sometimes find the answer by digging through reviews and photos. Tabelog has no espresso filter. On Instagram you only know if a machine happens to be in a photo. The only site that answers the machine question directly is Good Coffee, a specialty site that even names the machine model, but it has no dates and is only in Japanese.
>
> The biggest threat is Google's Ask Maps, available in Japan in English since August. We tested it, and it was accurate: all 5 answers we could check were right. The difference is how it works. Ask about a station and you get 5 or 6 cafes, all specialty cafes. Not one of the 12 Doutor or 7 Tully's stores with machines in this area appeared. And the answers have no dates.
>
> **(founder)** The difference of my app is browsing. With Ask Maps, you have to ask every single time.
>
> **(founder)** With Ask Maps, you can't browse many cafes on a map at a glance. It's like the difference between a filter and a question in plain language, the same way a chat interface can't replace a map. An answer that gives you recommendations, or part of the results, is not the same as a filter.

## 10. How we built it, and what we learned (60 s)

**Screen:** PRD 7 versions, 4 rounds of five-persona review · 13 plans · 101 tests (57 site + 21 database + 23 in real browsers, computer and iPhone engine) · Astro + Cloudflare Workers + Supabase

> We worked in a loop: plan, functional review, founder review, rework, review again, build, review the result. For the map we used Leaflet and OpenStreetMap instead of the Google Maps API, because of cost.
>
> **(founder)** Looking back, I should have focused more on online communities and interviews. I would interview people who like coffee from the start. This isn't a survey of how people see coffee, so I think it's fine to choose who to ask that way. Reddit turned out to be much better at commenting than I expected, so I could have gathered many more opinions and much more information from Reddit and other communities.
>
> **(founder)** Next: expand nationwide, add a page introducing Japan's coffee culture, and add images, which we left out for now because of copyright and similar issues.

---

## Likely questions

| Question | Answer |
|---|---|
| Can't you just ask ChatGPT or Google? | Ask Maps was accurate: all 5 answers we could check were right. The difference is browsing. There, you ask every time and get 5–6 specialty cafes. Here, you open the map and see the whole area, chains included, with a checked date. |
| Can't you just look at Google photos? | Yes. That's how we added 11 cafes. The problem is you have to scroll through photos for every cafe. This site does it once and adds a date. |
| Is it really a painful problem? | Not yet, from the interviews. We confirmed the information is scattered. Next, we'd interview people who drink espresso almost daily. |
| How do you keep the data right? | Every cafe has a source and a checked date. Submissions go live only after admin review. |
| When would you stop? | Under 20 visits a week at month three, or if Google Maps or Tabelog adds a machine filter. |

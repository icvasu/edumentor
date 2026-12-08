# How to post News, Blogs and Announcements on Edumentor360

No login, no coding. Everything happens in the **"Posts" tab** of the Edumentor360 Google Sheet (the same Sheet that collects leads). A new or edited row shows on the website **within about 5 minutes**.

## Add a post: one row per post

| Column | What to write | Example |
|---|---|---|
| **date** | Publish date (YYYY-MM-DD). A future date = scheduled: it appears on that day. | 2027-05-14 |
| **type** | `News`, `Blog` or `Announcement` (pick from the dropdown) | News |
| **title** | Clear headline, under ~70 characters. Put the main search words first. | COMEDK UGET 2027 result declared: what to do next |
| **summary** | 1–2 sentences shown on the cards and in Google results (under ~155 characters) | Results are out. Here's how counselling works and the documents to keep ready. |
| **content** | The full article (formatting below) | |
| **image_url** | Optional. A link to an image (see Images below) | |
| **link** | Optional. The official notice link (must start with https://) | https://www.comedk.org |
| **status** | `Draft` (hidden) or `Published` (live) | Published |
| **show_as_banner** | `Yes` to show this post in the yellow bar at the top of every page | No |
| **banner_until** | Last date the banner shows (YYYY-MM-DD). Leave empty = until you change it | 2027-05-31 |
| **slug** | Optional. The web address part, e.g. `comedk-result-2027` → /update-comedk-result-2027. Leave empty to use the title. **Don't change it after publishing**, or old links break. | |
| **author** | Optional. Shown under the title | Edumentor360 team |

**Announcements** (type `Announcement`) always appear in the top banner while active. Only the newest active one shows.

## Formatting the content cell
- Leave an **empty line** between paragraphs (in a Sheet cell press **Ctrl+Enter** / **Cmd+Enter** for a new line).
- `## Heading` on its own line makes a sub-heading.
- Lines starting with `- ` become a bullet list.
- `**bold words**` makes bold text.
- `[link text](https://example.com)` makes a link.

## Images
- Use a **Google Drive** image: upload it → Share → "Anyone with the link" → copy link → paste into image_url. The website converts it automatically.
- Or any image link that starts with `https://`.
- Only use images you own or are allowed to use (your own photos, official college press images with permission, free stock like Unsplash/Pexels). Never copy photos from Google Images or news sites.
- Best size: 1200 × 675 (landscape).

## Writing rules (important for Google, ChatGPT and ads)
1. **Facts only, with the source.** Put the official notice in `link`. Never post rumours or "expected" cut-offs as facts.
2. **Never promise seats.** Don't write "guaranteed admission", "100% seat" or "MBBS without NEET". These break Google/Meta ad rules and the law.
3. **Write for parents:** short sentences, what it means for them, what to do next, and the key dates.
4. **Use the words people search for** in the title and first paragraph: e.g. "COMEDK 2027 counselling dates", "KCET 2027 result", "MBBS management quota Karnataka 2027".
5. **Post often.** 3–5 useful posts a week in admission season (April–August) helps rankings more than anything else you can do.
6. Edit a post by editing its row. Unpublish by setting status to `Draft`. Delete by deleting the row.

## Something not showing?
- Is status `Published`, and is the date today or earlier?
- Wait 5 minutes (the site refreshes posts every 5 minutes).
- Check the title cell isn't empty.

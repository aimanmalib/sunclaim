# 0028: Devpost image gallery = eight production captures padded to 3:2

- Status: accepted
- Date: 2026-12-19

## Context
The form's Image gallery takes uploaded files with captions. Devpost's help centre gives no size or ratio for gallery
images; the only image spec on the submission steps page is for the project thumbnail: "This should be a JPG, PNG or
GIF format, 5 MB max file size. For best results, use a 3:2 ratio."
(https://help.devpost.com/article/126-know-your-submission-steps, read 2026-12-19). Gallery images show in the same
3:2 frame on project pages, so a 16:9 capture would be cropped by the page.

## Decision
- The gallery is eight files in `docs/gallery/`, cut from the production captures already in the repo
  (`video/assets/shots/`, 1920×1080, production app on the Jira test site, 19 Dec). No mock-ups, no generated images.
- Each file is padded to 3:2 on white (1920×1280) and stays under 5 MB; nothing is redrawn. Sources, order and crops
  live in `docs/gallery/sources.json`; `python3 scripts/jana-galeri.py` rebuilds them.
- Image 1 is the panel's Manufacturer claim with both warranty end dates (who pays, and until when).
- The admin capture is cropped above the product-warranty table, whose heading shows twice on that page (a `Heading`
  plus the table caption); the duplicate is a separate fix.
- The Rovo chat capture was taken with another work item open beside the chat; its caption says so rather than hiding it.
- Every image was looked at: no other app in Jira's menus, no e-mail address, avatar or person's name, no real
  manufacturer brand.
- `tests/submission.test.ts` checks that each caption names a `docs/gallery/*.png` that exists, is 3:2 and is at most
  5 MB, and that there are 6–8 of them.

## Way back
Delete `docs/gallery/` and the paths in `## Image gallery`; the caption checks still pass without the image checks once
`imageProblems` is removed from the test.

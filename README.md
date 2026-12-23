
# onlyyrred

## Automatic Instagram stats

The site refreshes Instagram stats from Meta's official API every six hours. It reads follower and media counts and calculates average likes from up to the 10 most recent media items whose like counts are visible.

The connected Instagram account must be a Creator or Business account. To enable updates:

1. Create a Meta Business app and add the Instagram API with Instagram Login.
2. In the app dashboard, generate a long-lived access token for `@onlyyrred` with the `instagram_business_basic` permission.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add a repository secret named `INSTAGRAM_ACCESS_TOKEN`.
4. Run **Actions → Refresh Instagram stats → Run workflow** once to create the first snapshot. Future snapshots run automatically every six hours.

Meta long-lived Instagram access tokens expire after 60 days. Refresh the token and update the GitHub secret before it expires. Never commit or share the token.

See Meta's [Instagram API with Instagram Login guide](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/).

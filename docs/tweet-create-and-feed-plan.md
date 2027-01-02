# Plan: create tweet and tweet feed (frontend)

**Goal:** a signed-in user can post a tweet and read everyone's tweets, newest first, from the real API instead of localStorage.

**Decided:** small backend fixes are included, likes/retweets/replies are hidden, older tweets load with a "Load more" button, and delete is left out.

## API used
- `POST /api/tweets` with `{ content }` (max 200 characters) returns the new tweet.
- `GET /api/tweets/feed?page=1&pageSize=20` returns `{ tweets, page, pageSize, hasMore }`.
- `GET /api/tweets?userId=` returns one user's tweets, for the profile page.
- Each tweet has `id, userId, content, createdAt, modifiedAt, authorName, authorUsername, authorAvatarUrl`.

## Step 1: Backend fixes (TwitterClone)
- `TweetConfiguration.cs.cs`: map the relationship with `HasOne(t => t.User)` on `UserId`. Today EF also expects a `UserId1` column that no migration creates, so create and feed fail.
- Run `dotnet ef migrations has-pending-model-changes`; expect no new migration.
- `TweetsController`: add `[Authorize]`, so a missing or expired token returns 401 and the frontend signs the user out.

## Step 2: Get the frontend running again
- `AuthProvider.jsx`: add the missing `}` that closes `updateProfile`. The app can't compile without it.
- `AuthProvider.jsx`: read `res.expiresAt`, not `res.expiryAt`. The wrong name signs users out on every reload.
- Rename `services/permission.js` to `permissions.js`, the name `NavLinks` and `RequirePermission` import.
- `services/api.js`: add `createdAt` to `toUser()`, so the profile stops showing "Invalid Date".

## Step 3: Tweet API layer
- New `services/tweets.js`: `getFeed(page)`, `getUserTweets(userId)` and `createTweet(content)`, all through the existing `api()`.
- It also has `toTweet(dto)`, which maps to the names the card uses: `name`, `handle`, `avatar`, `text`, `createdAt`.
- `validation/schemas.js`: add `TWEET_MAX = 200` and a `tweetSchema` (trimmed, not empty, max 200).

## Step 4: Hooks
- New `hooks/useFeed.js`: holds tweets, `hasMore`, and loading and error states, with `loadMore`, `retry` and `addTweet`.
- `addTweet` puts the tweet returned by the API at the top. `loadMore` skips ids already shown, because new posts shift the pages.
- New `hooks/useUserTweets.js` for the profile page.
- Delete `hooks/useTweets.js` and the sample `tweets` in `data/data.js`. No new libraries.

## Step 5: UI
- `NewTweet.jsx`: limit 200 instead of 280, "Posting..." state, no double submit, API error shown under the box. Clear the text and draft only after success. Keep Ctrl+Enter.
- `Tweet.jsx`: show author, handle, relative time and text. Remove the action row and image.
- `Feed.jsx`: add loading, error with retry, empty and "Load more" states. Search filters loaded tweets only, and its placeholder says so. The tab title becomes plain "Home".
- `ProfileView.jsx`: use `useUserTweets` and remove "Likes received". It shares the old hook, so it must change too.
- Update the CSS modules, the outdated comment in `home/page.jsx`, and the tweet and data sections of `FEATURES.md`.

## Step 6: Check it works
- `npm run lint` and `npm run build` pass, and the backend builds.
- Post a tweet: it appears at the top with the right name, and is still there after a reload without signing in again.
- Empty and 201-character tweets are blocked. With the API stopped, an error shows and the text is kept.
- With more than 20 tweets, "Load more" adds older ones without duplicates, then disappears at the end.
- An expired token sends the user to `/login`. A second user sees the first user's tweets.

## Not in this phase
- Likes, retweets, replies, images, and editing or deleting tweets.
- **Security gap to fix before edit/delete:** `PUT` and `DELETE /api/tweets/{id}` don't check who owns the tweet.
- Change password calls `/api/auth/change-password`, which the backend doesn't have yet.
- The "Manage users" link points to `/admin/users`, which doesn't exist yet.

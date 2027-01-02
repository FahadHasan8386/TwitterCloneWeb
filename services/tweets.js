// Every tweet request the UI makes. Base URL, token and errors live in api().
import { api } from "./api";

const PAGE_SIZE = 20;

// API tweet -> the shape <Tweet /> uses
function toTweet(dto) {
  return {
    id: dto.id,
    name: dto.authorName,
    username: dto.authorUsername, // picks the colour of the initials avatar
    handle: `@${dto.authorUsername}`,
    avatar: dto.authorAvatarUrl ?? "", // "" -> initials
    text: dto.content,
    createdAt: dto.createdAt,
  };
}

// Newest first. Pages start at 1.
export async function getFeed(page) {
  const feed = await api(`/api/tweets/feed?page=${page}&pageSize=${PAGE_SIZE}`);
  return { tweets: feed.tweets.map(toTweet), hasMore: feed.hasMore };
}

export async function getUserTweets(userId) {
  const tweets = await api(`/api/tweets?userId=${encodeURIComponent(userId)}`);
  return tweets.map(toTweet);
}

// The API takes the author from the token, so only the text is sent.
export async function createTweet(content) {
  return toTweet(await api("/api/tweets", { method: "POST", body: { content } }));
}

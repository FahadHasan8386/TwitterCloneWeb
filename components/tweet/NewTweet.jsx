"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import UserAvatar from "@/components/user/UserAvatar";
import { TWEET_MAX, tweetSchema } from "@/validation/schemas";
import styles from "./Tweet.module.css";

// `onAdd(text)` sends the tweet to the API and throws if that fails.
export default function NewTweet({ onAdd }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef(null); // will hold the real <textarea>

  // on mount: load the saved draft and put the cursor in the tweet box.
  // (class 28 read localStorage inside useState - that breaks on the server)
  useEffect(() => {
    const draft = localStorage.getItem("draft");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only storage on mount
    if (draft) setText(draft);
    textareaRef.current.focus();
  }, []);

  // save the draft 500ms after the user STOPS typing
  useEffect(() => {
    const timerId = setTimeout(() => {
      localStorage.setItem("draft", text);
    }, 500);
    return () => clearTimeout(timerId);
  }, [text]);

  const charsLeft = TWEET_MAX - text.length;
  const parsed = tweetSchema.safeParse(text); // parsed.data = the trimmed text
  const canPost = parsed.success && !posting;

  async function handleTweet() {
    if (!canPost) return;
    setPosting(true);
    setError("");
    try {
      await onAdd(parsed.data);
      // only now is it safe to drop the text and the draft
      setText("");
      localStorage.removeItem("draft");
    } catch (err) {
      setError(err.fieldErrors?.content ?? err.message);
    }
    setPosting(false);
    textareaRef.current?.focus(); // gone if an expired session sent us to /login
  }

  // Ctrl + Enter (Cmd + Enter on Mac) posts the tweet
  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleTweet();
    }
  }

  return (
    <>
      <div className={styles.newTweet}>
        <UserAvatar user={user} />
        <textarea
          ref={textareaRef}
          placeholder="What's happening?"
          aria-label="What's happening?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={TWEET_MAX}
          readOnly={posting}
        />
      </div>

      {error && (
        <p className={styles.postError} role="alert">
          {error}
        </p>
      )}

      <div className={styles.newTweetFooter}>
        <span className={`${styles.charCount} ${charsLeft < 20 ? styles.warning : ""}`}>
          {charsLeft}
        </span>
        <button
          type="button"
          className={styles.tweetBtnSmall}
          onClick={handleTweet}
          disabled={!canPost}
        >
          {posting ? "Posting..." : "Tweet"}
        </button>
      </div>
    </>
  );
}

CREATE TABLE IF NOT EXISTS "lounge_posts" (
  "id" serial PRIMARY KEY NOT NULL,
  "category" text NOT NULL,
  "title" text NOT NULL,
  "content" text NOT NULL,
  "author_mbti" text,
  "nickname" text NOT NULL,
  "password_hash" text NOT NULL,
  "likes" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "balance_topics" (
  "id" serial PRIMARY KEY NOT NULL,
  "option_a" text NOT NULL,
  "option_b" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

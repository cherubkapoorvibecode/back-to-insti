CREATE TABLE circles (
 code TEXT PRIMARY KEY,
 expires INTEGER NOT NULL,
 created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX circles_expiry ON circles(expires);
--> statement-breakpoint
CREATE TABLE circle_members (
 secret TEXT PRIMARY KEY,
 member TEXT NOT NULL UNIQUE,
 room TEXT NOT NULL REFERENCES circles(code) ON DELETE CASCADE,
 nickname TEXT COLLATE NOCASE NOT NULL,
 host INTEGER NOT NULL,
 seen INTEGER NOT NULL,
 last_post INTEGER NOT NULL DEFAULT 0,
 UNIQUE(room,nickname)
);
--> statement-breakpoint
CREATE TABLE circle_lines (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 room TEXT NOT NULL REFERENCES circles(code) ON DELETE CASCADE,
 author TEXT NOT NULL,
 nickname TEXT NOT NULL,
 message TEXT NOT NULL,
 spot TEXT NOT NULL,
 posted INTEGER NOT NULL,
 nonce TEXT NOT NULL,
 UNIQUE(author,nonce)
);
--> statement-breakpoint
CREATE INDEX circle_history ON circle_lines(room,id);

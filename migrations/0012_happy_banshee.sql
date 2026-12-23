CREATE TABLE IF NOT EXISTS "snob_group_shares" (
	"group_id" uuid PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"published_at" timestamp,
	"created_by" text,
	"created_date" timestamp DEFAULT now() NOT NULL,
	"updated_date" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "snob_group_shares_token_unique" UNIQUE("token")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "snob_group_shares" ADD CONSTRAINT "snob_group_shares_group_id_snob_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."snob_groups"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "snob_group_shares" ADD CONSTRAINT "snob_group_shares_created_by_snobs_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."snobs"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "ranking_item_attributes_item_id_idx" ON "ranking_item_attributes" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "ranking_items_group_id_idx" ON "ranking_items" USING btree ("group_id");
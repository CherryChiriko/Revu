# SQL Database

`supabase_sql.sql` is the canonical Supabase migration for study state.

It replaces the old numbered scratch snippets and defines:

- explicit card states: `new`, `waiting`, `due`, and `mastered`
- deck counts derived from both `cards_a` and `cards_c`
- cached deck display counts: `due_count`, `waiting_count`, `new_count`, `mastered_count`, and `suspended_count`
- per-deck daily reviewed/learned counters
- timezone-local daily streak rows
- limit-based active, inactive, and frozen streak states

Cards become `mastered` when `review_interval >= public.card_mastered_interval_days()`.
That helper currently returns `180`, so the threshold can be changed in one place if the SRS policy changes.

Use the JSONB overload for session updates when a session can touch more than one deck:

```sql
select public.update_streaks_after_session(
  auth.uid(),
  '[{"deck_id":"00000000-0000-0000-0000-000000000000","cards_reviewed":10,"cards_learned":0}]'::jsonb,
  10,
  5,
  'America/Los_Angeles'
);
```

`shared_decks_migration.sql` adds official decks whose cards are stored once and linked by every learner. It wraps `refresh_deck_counts` and replaces `_trg_card_progress_refresh` and `import_deck`, so if you re-run `supabase_sql.sql`, `mastery_migration.sql`, `streak_patch.sql` or `marketplace_migration.sql`, those go back to the old versions and shared decks stop counting correctly.

`partial_import_migration.sql` lets learners import chosen cards of a marketplace deck and add the rest later. Run it after `shared_decks_migration.sql`, and run it again if you ever re-run that file or `marketplace_migration.sql`: they bring back the old `import_deck(uuid)`, and two versions make imports fail.

`import_as_standard_migration.sql` lets learners import a character deck as standard cards. Run it last of the import migrations, and again after re-running `partial_import_migration.sql` or anything before it, for the same reason.

Keep `supabase_sql.sql` as the canonical migration/source-of-truth file.

`temp_schema_breaking_changes.sql` is a one-time cleanup for the current unreleased schema. Run `supabase_sql.sql` first so the new functions exist, then run the temp schema cleanup once, then delete the temp query/file after it succeeds.


`character_limit_migration.sql` makes the database refuse new character cards beyond the free plan's limit, so it can't be bypassed by calling Supabase directly.

`repair_daily_totals.sql` is a one-time repair for daily totals that were counted more than once. Read its preview before applying it.

`privacy_migration.sql` makes emails, private decks and study data readable only by their owner, and adds `delete_account`. Run it after the migrations above, then deploy the functions `username-login` and `delete-account`. Re-running `supabase_sql.sql` or `streak_patch.sql` only makes account deletion slower; re-running `marketplace_migration.sql` replaces its public-read rules, so run this file again afterwards.

`withdrawal_migration.sql` records web purchases so buyers can withdraw within 14 days. Run it before deploying `stripe-webhook` and `withdraw-purchase`: the webhook fails without the table.

`lifetime_limit_migration.sql` stops selling Lifetime after 300 sales, web and Google Play together. Run it before deploying `create-checkout-session`, `stripe-webhook` and `revenuecat-webhook`. The query at the end of the file shows how many are sold.

`streak_rules_migration.sql` holds the streak rules (listed at the top of the file): a streak is lost at midnight if the goal was missed although there were enough cards, and frozen if there weren't. Run it last, and again after re-running `supabase_sql.sql`, `mastery_migration.sql`, `streak_patch.sql` or `streak_patch2`, which bring back the old rules. Don't re-run `streak_patch.sql` on real data: it deletes all streak history and card progress.

`card_edits_migration.sql` lets learners edit the cards of an official deck for themselves. Run it before deploying the app: without it, saving an edit to an official card fails.

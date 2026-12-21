import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "volunteer_applications" ADD COLUMN "keep_for_future" boolean DEFAULT false;`)

  /*
   * ICT 7: put existing rows on the new clocks. A gift that was never paid is
   * an intention, kept 12 months from when it was started (the cleanup then
   * deletes it); until now it carried the seven-year fiscal date. A monthly
   * gift that never got going had no date at all.
   */
  await db.execute(sql`
   UPDATE "donations" SET "delete_after" = "created_at" + interval '12 months'
   WHERE "status" IN ('open', 'pending', 'canceled', 'expired', 'failed');`)
  await db.execute(sql`
   UPDATE "recurring_donations" SET "delete_after" = "created_at" + interval '12 months'
   WHERE "kind" = 'monthly' AND "status" IN ('pending', 'failed') AND "delete_after" IS NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "volunteer_applications" DROP COLUMN "keep_for_future";`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "courses" ALTER COLUMN "price_is_free" SET DEFAULT false;
  ALTER TABLE "_courses_v" ALTER COLUMN "version_price_is_free" SET DEFAULT false;
  ALTER TABLE "projects" ADD COLUMN "link_to" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_link_to" varchar;
  ALTER TABLE "anbi_gegevens" ADD COLUMN "trade_name" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "courses" ALTER COLUMN "price_is_free" SET DEFAULT true;
  ALTER TABLE "_courses_v" ALTER COLUMN "version_price_is_free" SET DEFAULT true;
  ALTER TABLE "projects" DROP COLUMN "link_to";
  ALTER TABLE "_projects_v" DROP COLUMN "version_link_to";
  ALTER TABLE "anbi_gegevens" DROP COLUMN "trade_name";`)
}

use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("allocation_rules", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.float("needs_pct");
            table.float("wants_pct");
            table.float("future_pct");
            table.timestamp("effective_from");
            table.timestamps();

            table.index(["user_id", "effective_from"]);
        })
        .await
}

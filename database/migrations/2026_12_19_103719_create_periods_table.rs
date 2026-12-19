use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("periods", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.date("start_period");
            table.date("end_period");
            table.big_integer("starting_balance");
            table.timestamps();
        })
        .await
}

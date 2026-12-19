use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.string("name");
            table.enumeration("alloc_type",["needs", "wants", "future", "income"]);
            table.big_integer("default_budget");
            table.timestamps();
            table.soft_deletes();
        })
        .await
}

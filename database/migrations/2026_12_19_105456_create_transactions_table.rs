use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("transactions", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.foreign_uuid("category_id").constrained().cascade_on_delete();
            table.small_integer("amount").nullable();
            table.string("note").nullable();
            table.timestamp("transaction_time");
            table.enumeration("status", ["confirmed", "pending_review"]);
            table.timestamps();
            table.soft_deletes();

            table.index(["user_id", "category_id"]);
        })
        .await
}

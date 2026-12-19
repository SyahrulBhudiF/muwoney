use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("period_budgets", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("period_id").constrained().cascade_on_delete();
            table.foreign_uuid("category_id").constrained().cascade_on_delete();
            table.big_integer("budget_amount");
            table.timestamps();

            table.index(["period_id", "category_id"]);
        })
        .await
}

use app::models::{AllocType, AllocationRule, Category, Period, PeriodBudget, Transaction, TransactionStatus, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn user_relationships_load_across_all_models(_app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let rule = AllocationRule::factory()
        .for_(AllocationRule::user, &user)
        .create()
        .await?;
    let period = Period::factory().for_(Period::user, &user).create().await?;
    let category = create!(Category::factory() {
        user: &user,
        name: "Groceries",
        alloc_type: AllocType::Needs,
    })
    .await?;
    let budget = create!(period.period_budgets() {
        category: &category,
        budget_amount: 1_500_000,
    })
    .await?;
    let transaction = create!(category.transactions() {
        user: &user,
        amount: 250_000,
        note: "Weekly market",
        transaction_time: laravel::now(),
        status: TransactionStatus::Confirmed,
    })
    .await?;

    let loaded_user = User::query()
        .with((
            User::allocation_rules,
            User::periods.with(Period::period_budgets.with(PeriodBudget::category)),
            User::categories.with((Category::period_budgets, Category::transactions)),
            User::transactions.with(Transaction::category),
            User::period_budgets,
        ))
        .find_or_fail(user.id)
        .await?;

    assert_eq!(loaded_user.allocation_rules.len(), 1);
    assert_eq!(loaded_user.allocation_rules[0].id, rule.id);

    assert_eq!(loaded_user.periods.len(), 1);
    assert_eq!(loaded_user.periods[0].id, period.id);
    assert_eq!(loaded_user.periods[0].period_budgets.len(), 1);
    assert_eq!(loaded_user.periods[0].period_budgets[0].id, budget.id);
    assert_eq!(loaded_user.periods[0].period_budgets[0].category.id, category.id);

    assert_eq!(loaded_user.categories.len(), 1);
    assert_eq!(loaded_user.categories[0].period_budgets.len(), 1);
    assert_eq!(loaded_user.categories[0].transactions.len(), 1);
    assert_eq!(loaded_user.categories[0].transactions[0].id, transaction.id);

    assert_eq!(loaded_user.transactions.len(), 1);
    assert_eq!(loaded_user.transactions[0].category.id, category.id);

    assert_eq!(loaded_user.period_budgets.len(), 1);
    assert_eq!(loaded_user.period_budgets[0].id, budget.id);

    Ok(())
}

#[laravel::test]
async fn child_belongs_to_relationships_and_factories_work(_app: Application) -> laravel::Result<()> {
    let user = create!(User {
        username: "default_payday_user",
    })
    .await?;
    assert_eq!(user.payday_day, 1);

    let rule = AllocationRule::factory().recycle(&user).create().await?;
    let loaded_rule = AllocationRule::query()
        .with(AllocationRule::user)
        .find_or_fail(rule.id)
        .await?;
    assert_eq!(loaded_rule.user.id, user.id);

    let budget = PeriodBudget::factory().recycle(&user).create().await?;
    let loaded_budget = PeriodBudget::query()
        .with((PeriodBudget::period, PeriodBudget::category))
        .find_or_fail(budget.id)
        .await?;
    assert_eq!(loaded_budget.period.user_id, user.id);
    assert_eq!(loaded_budget.category.user_id, user.id);

    let deleted_category = Category::factory().deleted().recycle(&user).create().await?;
    assert!(deleted_category.deleted_at.is_some());

    let deleted_transaction = Transaction::factory().deleted().recycle(&user).create().await?;
    let loaded_transaction = Transaction::query()
        .with((Transaction::user, Transaction::category))
        .find_or_fail(deleted_transaction.id)
        .await?;
    assert_eq!(loaded_transaction.user.id, user.id);
    assert_eq!(loaded_transaction.category.user_id, user.id);
    assert!(loaded_transaction.deleted_at.is_some());

    Ok(())
}

use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::models::{Period, Category};

#[model]
pub struct PeriodBudget {
    pub id: Uuid,
    pub period_id: Uuid,
    pub category_id: Uuid,
    pub budget_amount: i64,

    #[default]
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub period: BelongsTo<Period>,

    #[belongs_to]
    pub category: BelongsTo<Category>,
}

#[factory(PeriodBudget)]

pub struct PeriodBudgetFactory;

impl PeriodBudgetFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<PeriodBudget> {
        create!(PeriodBudget {
            period: Period::factory(),
            category: Category::factory(),
            budget_amount: fake.number(0..=1_000_000)
        })
    }
}
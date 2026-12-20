use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::{Timestamp, ToSpan, civil::Date};

use crate::models::{PeriodBudget, User};

#[model]
pub struct Period {
    pub id: Uuid,
    pub user_id: Uuid,
    pub start_period: Date,
    pub end_period: Date,
    pub starting_balance: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub period_budgets: HasMany<PeriodBudget>,
}

#[factory(Period)]
pub struct PeriodFactory;

impl PeriodFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Period> {
        let start_period = fake.past_date(30.days());
        let end_period = start_period.checked_add(30.days()).unwrap();

        create!(Period {
            user: User::factory(),
            start_period,
            end_period,
            starting_balance: fake.number(0..=10_000_000),
        })
    }
}

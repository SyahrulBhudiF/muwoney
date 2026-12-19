use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, civil::Date, ToSpan};
use laravel::str::Uuid;

use crate::models::{User};

#[model]
pub struct Period {
    pub id: Uuid,
    pub user_id: Uuid,
    pub start_period: Option<Date>,
    pub end_period: Option<Date>,
    pub starting_balance: i64,

    #[default]
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

#[factory(Period)]

pub struct PeriodFactory;

impl PeriodFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Period> {
        let start_period = fake.past_date(30.days());
        let end_period= start_period.checked_add(30.days()).unwrap();

        create!(Period {
            user: User::factory(),
            start_period,
            end_period,
            starting_balance: fake.number(0..=10_000_000),
        })
    }
}
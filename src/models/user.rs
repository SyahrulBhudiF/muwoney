use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;
use laravel::str::Uuid;

use crate::models::{AllocationRule, Category, Period, PeriodBudget, Transaction};

#[model]
pub struct User {
    pub id: Uuid,
    pub name: String,
    pub username: String,

    #[default]
    pub payday_day: i16,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub allocation_rules: HasMany<AllocationRule>,

    #[has_many]
    pub period: HasMany<Period>,

    #[has_many]
    pub category: HasMany<Category>,

    #[has_many]
    pub transaction: HasMany<Transaction>,
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            username: fake.unique().user_name(),
            payday_day: fake.number(1..=31)
        })
    }
}

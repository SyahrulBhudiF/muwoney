use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, HasMany, HasManyThrough, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::models::{AllocationRule, Category, Period, PeriodBudget, Transaction};

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: Uuid,
    #[auth(username)]
    pub username: String,
    #[default]
    pub payday_day: i16,
    #[serde(skip)]
    pub password: Option<PasswordHash>,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub allocation_rules: HasMany<AllocationRule>,
    #[has_many]
    pub periods: HasMany<Period>,
    #[has_many]
    pub categories: HasMany<Category>,
    #[has_many]
    pub transactions: HasMany<Transaction>,
    #[has_many_through(User::periods, Period::period_budgets)]
    pub period_budgets: HasManyThrough<PeriodBudget>,
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            username: fake.unique().user_name(),
            payday_day: fake.number(1..=31),
            password: "password",
        })
    }
}

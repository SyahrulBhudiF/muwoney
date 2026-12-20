use laravel::Enum;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{PeriodBudget, Transaction, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum AllocType {
    Needs,
    Wants,
    Future,
    Income,
}

#[model]
pub struct Category {
    pub id: Uuid,
    pub user_id: Uuid,
    pub name: String,
    pub alloc_type: AllocType,
    pub default_budget: i64,
    pub deleted_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub period_budgets: HasMany<PeriodBudget>,
    #[has_many]
    pub transactions: HasMany<Transaction>,
}

#[factory(Category)]
pub struct CategoryFactory;

impl CategoryFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Category> {
        create!(Category {
            user: User::factory(),
            name: fake
                .pick(&[
                    "Water bill",
                    "Electricity bill",
                    "Internet",
                    "Fuel",
                    "Groceries",
                    "Coffee",
                    "Rent",
                ])
                .to_string(),
            alloc_type: fake.pick(&[AllocType::Needs, AllocType::Wants, AllocType::Future, AllocType::Income,]),
            default_budget: fake.number(0..=10_000_000),
        })
    }

    pub fn deleted(self) -> Self {
        self.state(|category, _| category.deleted_at(laravel::now()))
    }
}

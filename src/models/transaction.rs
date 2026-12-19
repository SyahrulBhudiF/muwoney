use laravel::{Enum, db::sqlx::types::time::Time, model::{BelongsTo, Faker, IntoCreate, create, factory, model}, str::Uuid, time::{Timestamp, ToSpan}};
use serde::{Deserialize, Serialize};

use crate::models::{User, Category};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Status {
    Confirmed,
    PendingReview,
}

#[model]
pub struct Transaction {
    pub id: Uuid,
    pub user_id: Uuid,
    pub category_id: Uuid,
    pub amount: Option<i64>,
    pub note: Option<String>,
    pub transaction_time: Timestamp,
    pub status: Status,
    pub deleted_at: Option<Timestamp>,

    #[default]
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,

    #[belongs_to]
    pub category: BelongsTo<Category>
}

#[factory(Transaction)]

pub struct TransactionFactory;

impl TransactionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Transaction> {
        create!(Transaction {
            user: User::factory(),
            category: Category::factory(),
            amount: fake.number(0..=10),
            transaction_time: fake.past(1.days()),
            status: fake.pick(&[
                Status::Confirmed,
                Status::PendingReview
            ])
        })
    }

    pub fn deleted(self) -> Self {
        self.state(|transaction, _| transaction.deleted_at(laravel::now()))
    }
}
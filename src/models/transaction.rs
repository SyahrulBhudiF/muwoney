use laravel::Enum;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::{Timestamp, ToSpan};
use serde::{Deserialize, Serialize};

use crate::models::{Category, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum TransactionStatus {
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
    pub status: TransactionStatus,
    pub deleted_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub category: BelongsTo<Category>,
}

#[factory(Transaction)]
pub struct TransactionFactory;

impl TransactionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Transaction> {
        create!(Transaction {
            user: User::factory(),
            category: Category::factory(),
            amount: fake.number(1_000..=1_000_000),
            transaction_time: fake.past(1.day()),
            status: fake.pick(&[TransactionStatus::Confirmed, TransactionStatus::PendingReview]),
        })
    }

    pub fn deleted(self) -> Self {
        self.state(|transaction, _| transaction.deleted_at(laravel::now()))
    }
}

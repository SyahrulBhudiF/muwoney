use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, ToSpan};
use laravel::str::Uuid;

use crate::models::{User};

#[model]
pub struct AllocationRule {
    pub id: Uuid,
    pub user_id: Uuid,
    pub needs_pct: f64,
    pub wants_pct: f64,
    pub future_pct: f64,
    pub effective_from: Timestamp,
    
    #[default]
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

#[factory(AllocationRule)]

pub struct AllocationRuleFactory;

impl AllocationRuleFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<AllocationRule> {
        create!(AllocationRule {
            user: User::factory(),
            needs_pct: 50.0,
            wants_pct: 30.0,
            future_pct: 20.0,
            effective_from: fake.future(1.day())
        })
    }
}
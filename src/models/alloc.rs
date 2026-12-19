use laravel::prelude::*;
use laravel::model::model;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]

pub enum Alloc {
    needs,
    wants,
    future,
    income
}

#[model]
pub struct 
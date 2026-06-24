pub mod repo;
mod diff;

pub use repo::GitService;
pub use diff::{FileDiff, DiffService};

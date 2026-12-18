//! Módulo centralizado de comandos Tauri
//! Registra todos os comandos disponíveis para o frontend

pub mod greet;
pub mod openrouter;
pub mod execute_pipeline;
pub mod file_ops;
pub mod persistence;

// Re-export para uso conveniente no lib.rs
pub use execute_pipeline::execute_pipeline;
pub use greet::greet;
pub use openrouter::chat_completion;
pub use openrouter::fetch_openrouter_models;
pub use file_ops::{read_context, save_context, read_file_safe, validate_path, list_directory};
pub use persistence::{save_json, load_json, delete_json, list_json_files, save_config, load_config, save_cache, load_cache};
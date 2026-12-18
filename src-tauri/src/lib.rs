//! OmniSec - Biblioteca principal do backend Tauri
//! 
//! Registra todos os comandos disponíveis para o frontend React.
//! Módulos organizados em src-tauri/src/commands/

mod commands;

use commands::*;
use commands::openrouter::ModelCatalogCache;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Carrega variáveis de ambiente do arquivo .env na raiz do projeto
    dotenvy::dotenv().ok();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(ModelCatalogCache::default())
        .invoke_handler(tauri::generate_handler![
            // Comando de exemplo (legacy)
            execute_pipeline,
            // OpenRouter API
            chat_completion,
            fetch_openrouter_models,
            // Operações de arquivo seguras
            read_context,
            save_context,
            read_file_safe,
            validate_path,
            list_directory,
            // Persistência JSON
            save_json,
            load_json,
            delete_json,
            list_json_files,
            save_config,
            load_config,
            save_cache,
            load_cache,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

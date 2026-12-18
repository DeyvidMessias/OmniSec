//! Operações seguras de arquivo para o OmniSec
//! 
//! Fornece leitura controlada de arquivos de contexto e validação de caminhos
//! para prevenir directory traversal e acesso não autorizado.

use std::fs;
use std::path::{Path, PathBuf};
use tauri::command;

/// Diretório base permitido para leitura (raiz do projeto)
fn get_allowed_base_dir() -> PathBuf {
    // Em produção, isso viria de configuração ou tauri::api::path::app_dir
    // Por ora, usa o diretório de trabalho atual
    std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."))
}

/// Valida se um caminho está dentro do diretório permitido
/// Previne directory traversal (../../etc/passwd)
/// 
/// Se `must_exist` for true, o caminho deve existir (para leitura).
/// Se false, apenas valida que o diretório pai está dentro do permitido (para escrita).
fn validate_path_internal(requested_path: &Path, must_exist: bool) -> Result<PathBuf, String> {
    let base_dir = get_allowed_base_dir();
    let base_canonical = fs::canonicalize(&base_dir)
        .map_err(|e| format!("Erro ao resolver diretório base: {}", e))?;
    
    let requested_canonical = if must_exist {
        // Para leitura: o arquivo deve existir
        fs::canonicalize(requested_path)
            .map_err(|e| format!("Caminho inválido: {}", e))?
    } else {
        // Para escrita: canonicaliza o diretório pai e reconstrói o caminho
        let parent = requested_path.parent().unwrap_or(Path::new("."));
        let parent_canonical = fs::canonicalize(parent)
            .map_err(|e| format!("Diretório pai inválido: {}", e))?;
        parent_canonical.join(requested_path.file_name().unwrap_or_default())
    };
    
    if !requested_canonical.starts_with(&base_canonical) {
        return Err("Acesso negado: caminho fora do diretório permitido".to_string());
    }
    
    Ok(requested_canonical)
}

/// Valida um caminho relativo sem resolver (para uso prévio)
#[command]
pub fn validate_path(path: String) -> Result<String, String> {
    let requested = PathBuf::from(path);
    let validated = validate_path_internal(&requested, true)?;
    Ok(validated.to_string_lossy().to_string())
}

/// Lê o arquivo de contexto do projeto (contexto.txt na raiz)
#[command]
pub fn read_context() -> Result<String, String> {
    let base_dir = get_allowed_base_dir();
    let context_path = base_dir.join("contexto.txt");
    
    let validated = validate_path_internal(&context_path, true)?;
    
    fs::read_to_string(&validated)
        .map_err(|e| format!("Erro ao ler contexto.txt: {}", e))
}

/// Salva o arquivo de contexto do projeto (contexto.txt na raiz)
#[command]
pub fn save_context(content: String) -> Result<(), String> {
    let base_dir = get_allowed_base_dir();
    let context_path = base_dir.join("contexto.txt");
    
    let validated = validate_path_internal(&context_path, false)?;
    
    fs::write(&validated, content)
        .map_err(|e| format!("Erro ao salvar contexto.txt: {}", e))
}

/// Lê um arquivo de forma segura dentro do diretório permitido
/// 
/// # Argumentos
/// * `relative_path` - Caminho relativo à raiz do projeto (ex: "src-tauri/Cargo.toml")
/// 
/// # Retorna
/// * `Ok(String)` - Conteúdo do arquivo
/// * `Err(String)` - Erro se arquivo não existe, fora do escopo, ou erro de I/O
#[command]
pub fn read_file_safe(relative_path: String) -> Result<String, String> {
    let base_dir = get_allowed_base_dir();
    let requested = base_dir.join(&relative_path);
    
    // Valida se está dentro do diretório permitido
    let validated = validate_path_internal(&requested, true)?;
    
    // Verifica se é arquivo (não diretório)
    if !validated.is_file() {
        return Err("Caminho não é um arquivo válido".to_string());
    }
    
    // Limite de tamanho para segurança (1MB)
    let metadata = fs::metadata(&validated)
        .map_err(|e| format!("Erro ao obter metadados: {}", e))?;
    
    if metadata.len() > 1_048_576 {
        return Err("Arquivo muito grande (máx 1MB)".to_string());
    }
    
    fs::read_to_string(&validated)
        .map_err(|e| format!("Erro ao ler arquivo: {}", e))
}

/// Lista arquivos em um diretório permitido (não recursivo)
#[command]
pub fn list_directory(relative_path: String) -> Result<Vec<String>, String> {
    let base_dir = get_allowed_base_dir();
    let requested = base_dir.join(&relative_path);
    
    let validated = validate_path_internal(&requested, true)?;
    
    if !validated.is_dir() {
        return Err("Caminho não é um diretório válido".to_string());
    }
    
    let entries = fs::read_dir(&validated)
        .map_err(|e| format!("Erro ao listar diretório: {}", e))?;
    
    let mut files = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|e| format!("Erro ao ler entrada: {}", e))?;
        let path = entry.path();
        let name = path.file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("unknown")
            .to_string();
        
        let is_dir = path.is_dir();
        files.push(format!("{}{}", name, if is_dir { "/" } else { "" }));
    }
    
    files.sort();
    // Retorno: Vec<String> onde diretórios terminam com "/" (ex: "src/", "file.txt")
    Ok(files)
}
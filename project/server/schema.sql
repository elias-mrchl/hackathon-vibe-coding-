-- UniSup SQLite Schema (Dynamic Criteria + EU University Categories + Auth)

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    full_name TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'student',
    preferred_lang TEXT NOT NULL DEFAULT 'en',
    grade_avg REAL DEFAULT NULL,
    budget_max_eur REAL DEFAULT NULL,
    home_country TEXT DEFAULT '',
    home_city TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS auth_tokens (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS university_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    description_en TEXT NOT NULL DEFAULT '',
    description_fr TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS universities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    country_code TEXT NOT NULL,
    city TEXT NOT NULL,
    category_id INTEGER NOT NULL,
    is_public INTEGER NOT NULL DEFAULT 1,
    acceptance_rate REAL NOT NULL DEFAULT 50.0,
    min_grade REAL NOT NULL DEFAULT 10.0,
    tuition_annual_eur REAL NOT NULL DEFAULT 0.0,
    website TEXT NOT NULL DEFAULT '',
    summary_en TEXT NOT NULL DEFAULT '',
    summary_fr TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES university_categories(id)
);

CREATE TABLE IF NOT EXISTS exchange_agreements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    university_id INTEGER NOT NULL,
    partner_name TEXT NOT NULL,
    partner_country TEXT NOT NULL,
    program_type TEXT NOT NULL DEFAULT 'Erasmus+',
    min_gpa REAL DEFAULT NULL,
    FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS career_outcomes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    university_id INTEGER NOT NULL,
    profession_en TEXT NOT NULL,
    profession_fr TEXT NOT NULL,
    sector TEXT NOT NULL DEFAULT '',
    company_name TEXT NOT NULL DEFAULT '',
    salary_start_eur REAL DEFAULT NULL,
    salary_5y_eur REAL DEFAULT NULL,
    employment_rate_6m REAL DEFAULT NULL,
    FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS criteria_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS criteria_definitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    code TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    description_en TEXT NOT NULL DEFAULT '',
    description_fr TEXT NOT NULL DEFAULT '',
    value_type TEXT NOT NULL CHECK (value_type IN ('numeric', 'boolean', 'enum', 'text')),
    unit TEXT NOT NULL DEFAULT '',
    min_val REAL DEFAULT NULL,
    max_val REAL DEFAULT NULL,
    enum_options_json TEXT NOT NULL DEFAULT '[]',
    default_weight REAL NOT NULL DEFAULT 1.0,
    higher_is_better INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (group_id) REFERENCES criteria_groups(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS university_criteria_values (
    university_id INTEGER NOT NULL,
    criterion_id INTEGER NOT NULL,
    num_value REAL DEFAULT NULL,
    bool_value INTEGER DEFAULT NULL,
    text_value TEXT DEFAULT NULL,
    PRIMARY KEY (university_id, criterion_id),
    FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE,
    FOREIGN KEY (criterion_id) REFERENCES criteria_definitions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_preferences (
    user_id INTEGER NOT NULL,
    criterion_id INTEGER NOT NULL,
    target_num REAL DEFAULT NULL,
    target_bool INTEGER DEFAULT NULL,
    target_text TEXT DEFAULT NULL,
    weight REAL NOT NULL DEFAULT 1.0,
    min_bound REAL DEFAULT NULL,
    max_bound REAL DEFAULT NULL,
    PRIMARY KEY (user_id, criterion_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (criterion_id) REFERENCES criteria_definitions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ai_tutor_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    lang TEXT NOT NULL DEFAULT 'en',
    prompt_text TEXT NOT NULL,
    response_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_universities_country ON universities(country_code);
CREATE INDEX IF NOT EXISTS idx_universities_category ON universities(category_id);
CREATE INDEX IF NOT EXISTS idx_criteria_group ON criteria_definitions(group_id);
CREATE INDEX IF NOT EXISTS idx_ucv_criterion ON university_criteria_values(criterion_id);


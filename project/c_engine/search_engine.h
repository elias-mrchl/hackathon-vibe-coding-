/*
** EPITECH PROJECT, 2026
** unisup
** File description:
** Header for the dynamic-criteria university search and scoring C engine.
*/

#ifndef UNISUP_SEARCH_ENGINE_H_
    #define UNISUP_SEARCH_ENGINE_H_

    #define CRIT_TYPE_NUM 0
    #define CRIT_TYPE_BOOL 1
    #define CRIT_TYPE_ENUM 2

typedef struct criterion_val_s {
    int criterion_id;
    int value_type;
    double num_val;
    int bool_val;
} criterion_val_t;

typedef struct university_item_s {
    int id;
    int category_id;
    int is_public;
    char country_code[4];
    double acceptance_rate;
    double min_grade;
    double tuition_eur;
    int num_criteria;
    const criterion_val_t *criteria;
} university_item_t;

typedef struct query_pref_s {
    int criterion_id;
    int value_type;
    double target_num;
    int bool_val;
    double weight;
    int higher_is_better;
    int enforce_bounds;
    double min_bound;
    double max_bound;
    double scale_span;
} query_pref_t;

typedef struct search_query_s {
    int category_id;
    int public_filter;
    char country_code[4];
    double student_grade;
    double max_budget;
    int max_results;
    int num_prefs;
    const query_pref_t *prefs;
} search_query_t;

typedef struct search_result_s {
    int university_id;
    double match_score;
    double admission_prob;
} search_result_t;

int search_universities(const university_item_t *unis, int num_unis,
    const search_query_t *query, search_result_t *out_results);

#endif


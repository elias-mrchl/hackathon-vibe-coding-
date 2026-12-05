/*
** EPITECH PROJECT, 2026
** unisup
** File description:
** Dynamic criteria university filtering, scoring, and admission probability.
*/

#include <math.h>
#include <stdlib.h>
#include <string.h>
#include "search_engine.h"

static const double GRADE_LOGIT_SLOPE = 0.55;
static const double NEUTRAL_SCORE = 50.0;

static int matches_filters(const university_item_t *uni,
    const search_query_t *q)
{
    if (q->category_id >= 0 && uni->category_id != q->category_id)
        return 0;
    if (q->public_filter >= 0 && uni->is_public != q->public_filter)
        return 0;
    if (q->country_code[0] != '\0' &&
        strncmp(uni->country_code, q->country_code, 3) != 0)
        return 0;
    if (q->max_budget >= 0.0 && uni->tuition_eur > q->max_budget)
        return 0;
    return 1;
}

static const criterion_val_t *find_criterion(const university_item_t *uni,
    int crit_id)
{
    if (!uni || !uni->criteria || uni->num_criteria <= 0)
        return NULL;
    for (int i = 0; i < uni->num_criteria; i++) {
        if (uni->criteria[i].criterion_id == crit_id)
            return &uni->criteria[i];
    }
    return NULL;
}

static int passes_pref_bounds(const criterion_val_t *val,
    const query_pref_t *pref)
{
    if (!pref->enforce_bounds || pref->value_type != CRIT_TYPE_NUM)
        return 1;
    if (val == NULL)
        return 0;
    if (val->num_val < pref->min_bound || val->num_val > pref->max_bound)
        return 0;
    return 1;
}

static double score_numeric(const criterion_val_t *val,
    const query_pref_t *pref)
{
    double span = pref->scale_span > 0.0 ? pref->scale_span : 100.0;
    double diff = 0.0;

    if (pref->higher_is_better > 0) {
        if (val->num_val >= pref->target_num)
            return 1.0;
        diff = (pref->target_num - val->num_val) / span;
        return fmax(0.0, fmin(1.0, 1.0 - diff));
    }
    if (pref->higher_is_better < 0) {
        if (val->num_val <= pref->target_num)
            return 1.0;
        diff = (val->num_val - pref->target_num) / span;
        return fmax(0.0, fmin(1.0, 1.0 - diff));
    }
    diff = fabs(val->num_val - pref->target_num) / span;
    return fmax(0.0, fmin(1.0, 1.0 - diff));
}

static double score_criterion(const criterion_val_t *val,
    const query_pref_t *pref)
{
    if (val == NULL)
        return 0.0;
    if (pref->value_type == CRIT_TYPE_BOOL)
        return (val->bool_val == pref->bool_val) ? 1.0 : 0.0;
    if (pref->value_type == CRIT_TYPE_ENUM)
        return (fabs(val->num_val - pref->target_num) < 0.001) ? 1.0 : 0.0;
    return score_numeric(val, pref);
}

static double compute_match_score(const university_item_t *uni,
    const search_query_t *q, int *passed)
{
    double weighted_sum = 0.0;
    double total_weight = 0.0;
    const criterion_val_t *val = NULL;

    *passed = 1;
    if (q->num_prefs > 0 && !q->prefs)
        return NEUTRAL_SCORE;
    for (int i = 0; i < q->num_prefs; i++) {
        val = find_criterion(uni, q->prefs[i].criterion_id);
        if (!passes_pref_bounds(val, &q->prefs[i])) {
            *passed = 0;
            return 0.0;
        }
        if (q->prefs[i].weight <= 0.0)
            continue;
        weighted_sum += score_criterion(val, &q->prefs[i]) *
            q->prefs[i].weight;
        total_weight += q->prefs[i].weight;
    }
    if (total_weight <= 0.0)
        return NEUTRAL_SCORE;
    return (weighted_sum / total_weight) * 100.0;
}

static double compute_admission_prob(const university_item_t *uni,
    double grade)
{
    double rate = uni->acceptance_rate;
    double base = 0.5;
    double logit = 0.0;
    double prob = 0.0;

    if (rate <= 0.0)
        rate = 50.0;
    if (grade <= 0.0)
        return rate;
    base = rate / 100.0;
    base = base < 0.05 ? 0.05 : base;
    base = base > 0.95 ? 0.95 : base;
    logit = GRADE_LOGIT_SLOPE * (grade - uni->min_grade) +
        log(base / (1.0 - base));
    prob = 100.0 / (1.0 + exp(-logit));
    return fmax(1.0, fmin(99.0, prob));
}

static int compare_results(const void *a, const void *b)
{
    const search_result_t *ra = (const search_result_t *) a;
    const search_result_t *rb = (const search_result_t *) b;
    int a_nan = isnan(ra->match_score);
    int b_nan = isnan(rb->match_score);

    if (a_nan != b_nan)
        return a_nan ? 1 : -1;
    if (!a_nan) {
        if (rb->match_score > ra->match_score)
            return 1;
        if (rb->match_score < ra->match_score)
            return -1;
    }
    return (ra->university_id > rb->university_id) -
        (ra->university_id < rb->university_id);
}

static void try_add_uni(const university_item_t *uni, const search_query_t *q,
    search_result_t *out, int *count)
{
    int passed = 0;
    double score = 0.0;

    if (!matches_filters(uni, q))
        return;
    score = compute_match_score(uni, q, &passed);
    if (!passed)
        return;
    out[*count].university_id = uni->id;
    out[*count].match_score = score;
    out[*count].admission_prob =
        compute_admission_prob(uni, q->student_grade);
    (*count)++;
}

int search_universities(const university_item_t *unis, int num_unis,
    const search_query_t *query, search_result_t *out_results)
{
    int count = 0;

    if (!unis || !query || !out_results || num_unis <= 0)
        return 0;
    for (int i = 0; i < num_unis; i++)
        try_add_uni(&unis[i], query, out_results, &count);
    qsort(out_results, (size_t) count, sizeof(search_result_t),
        compare_results);
    if (query->max_results > 0 && count > query->max_results)
        return query->max_results;
    return count;
}

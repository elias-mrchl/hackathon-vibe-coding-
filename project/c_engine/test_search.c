/*
** EPITECH PROJECT, 2026
** unisup
** File description:
** Unit tests for the dynamic C university search engine.
*/

#include <assert.h>
#include <stdio.h>
#include "search_engine.h"

static void test_dynamic_ranking(void)
{
    criterion_val_t c1[] = {{10, 0, 1200.0, 0}, {99, 1, 0.0, 1}};
    criterion_val_t c2[] = {{10, 0, 9000.0, 0}, {99, 1, 0.0, 0}};
    university_item_t unis[] = {
        {1, 1, 1, "FR", 25.0, 15.0, 170.0, 2, c1},
        {2, 2, 0, "DE", 60.0, 12.0, 9000.0, 2, c2}
    };
    query_pref_t prefs[] = {
        {10, 0, 2000.0, 0, 2.0, -1, 0, 0.0, 0.0, 10000.0},
        {99, 1, 0.0, 1, 1.0, 0, 0, 0.0, 0.0, 1.0}
    };
    search_query_t q = {-1, -1, "", 16.0, 12000.0, 10, 2, prefs};
    search_result_t res[2];
    int n = search_universities(unis, 2, &q, res);

    assert(n == 2 && res[0].university_id == 1);
    assert(res[0].match_score > 99.0 && res[0].admission_prob > 25.0);
    assert(res[1].university_id == 2);
}

static void test_filters_and_bounds(void)
{
    criterion_val_t c1[] = {{10, CRIT_TYPE_NUM, 500.0, 0}};
    criterion_val_t c2[] = {{10, CRIT_TYPE_NUM, 5000.0, 0}};
    university_item_t unis[] = {
        {1, 1, 1, "FR", 30.0, 14.0, 200.0, 1, c1},
        {2, 1, 1, "FR", 40.0, 14.0, 200.0, 1, c2}
    };
    query_pref_t prefs[] = {
        {10, CRIT_TYPE_NUM, 1000.0, 0, 1.0, -1, 1, 0.0, 2000.0, 5000.0}
    };
    search_query_t q = {1, 1, "FR", 14.0, 1000.0, 10, 1, prefs};
    search_result_t res[2];
    int n = search_universities(unis, 2, &q, res);

    assert(n == 1);
    assert(res[0].university_id == 1);
    assert(res[0].admission_prob > 29.0 && res[0].admission_prob < 31.0);
}

int main(void)
{
    test_dynamic_ranking();
    test_filters_and_bounds();
    printf("All C search engine tests passed.\n");
    return 0;
}

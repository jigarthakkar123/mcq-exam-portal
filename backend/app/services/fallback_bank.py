import copy
import random

from app.services.fallback_infra_security import INFRA_SECURITY_BANK
from app.services.fallback_programming import PROGRAMMING_BANK
from app.services.fallback_qa_design import QA_DESIGN_BANK

ALL_FALLBACK_QUESTIONS: dict[str, list[dict]] = {
    **PROGRAMMING_BANK,
    **QA_DESIGN_BANK,
    **INFRA_SECURITY_BANK,
}


def get_randomized_fallback_questions(subject: str, count: int = 25) -> list[dict]:
    """Return `count` randomized questions for `subject` with shuffled options."""
    pool = ALL_FALLBACK_QUESTIONS.get(subject)
    if not pool:
        raise ValueError(f"No fallback questions configured for subject: {subject}")

    selected = copy.deepcopy(random.sample(pool, min(count, len(pool))))
    while len(selected) < count:
        selected.append(copy.deepcopy(random.choice(pool)))

    random.shuffle(selected)

    randomized: list[dict] = []
    for q in selected:
        options = list(q["options"])
        correct_text = options[q["correct_option_index"]]
        random.shuffle(options)
        new_correct_index = options.index(correct_text)
        randomized.append(
            {
                "question_text": q["question_text"],
                "options": options,
                "correct_option_index": new_correct_index,
                "explanation": q["explanation"],
            }
        )
    return randomized

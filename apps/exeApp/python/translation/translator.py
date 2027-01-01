import time
import argostranslate.translate  # type: ignore[import-not-found]


def detect_language_fallback(text: str, installed_codes: list[str]) -> str:
    # Basic Unicode script heuristic for common languages when auto-detecting.
    for ch in text:
        code = ord(ch)
        if 0x0900 <= code <= 0x097F and "hi" in installed_codes:
            return "hi"
        if 0x0600 <= code <= 0x06FF and "ar" in installed_codes:
            return "ar"
        if 0x4E00 <= code <= 0x9FFF and "zh" in installed_codes:
            return "zh"
        if 0x3040 <= code <= 0x30FF and "ja" in installed_codes:
            return "ja"
        if 0xAC00 <= code <= 0xD7AF and "ko" in installed_codes:
            return "ko"
        if 0x0400 <= code <= 0x04FF and "ru" in installed_codes:
            return "ru"
    return "en" if "en" in installed_codes else (installed_codes[0] if installed_codes else "en")


def translate_text(text: str, from_code: str, to_code: str) -> dict:
    started = time.perf_counter()
    installed = argostranslate.translate.get_installed_languages()
    installed_codes = [lang.code for lang in installed]

    resolved_from = (
        detect_language_fallback(text, installed_codes)
        if from_code == "auto"
        else from_code
    )

    if resolved_from == to_code:
        return {
            "translatedText": text,
            "detectedSourceLang": resolved_from,
            "targetLang": to_code,
            "latencyMs": round((time.perf_counter() - started) * 1000, 1),
        }

    from_lang = next((lang for lang in installed if lang.code == resolved_from), None)
    to_lang = next((lang for lang in installed if lang.code == to_code), None)
    if from_lang is None or to_lang is None:
        raise ValueError(
            f"Language pair {resolved_from} -> {to_code} is not installed."
        )

    translation = from_lang.get_translation(to_lang)
    if translation is None:
        raise ValueError(
            f"No installed translation model for {resolved_from} -> {to_code}."
        )

    result = translation.translate(text)
    return {
        "translatedText": result,
        "detectedSourceLang": resolved_from,
        "targetLang": to_code,
        "latencyMs": round((time.perf_counter() - started) * 1000, 1),
    }

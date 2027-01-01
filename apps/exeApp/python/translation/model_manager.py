import os
import argostranslate.package  # type: ignore[import-not-found]
import argostranslate.translate  # type: ignore[import-not-found]


def configure_storage(models_dir: str) -> None:
    os.makedirs(models_dir, exist_ok=True)
    os.environ["ARGOS_PACKAGES_DIR"] = models_dir


def get_installed_languages():
    argostranslate.translate.load_installed_languages()
    langs = argostranslate.translate.get_installed_languages()
    return [
        {
            "code": lang.code,
            "name": lang.name,
            "targets": [t.to_lang.code for t in lang.translations_from],
        }
        for lang in langs
    ]


def get_available_packages():
    argostranslate.package.update_package_index()
    available = argostranslate.package.get_available_packages()
    installed = {
        (pkg.from_code, pkg.to_code)
        for pkg in argostranslate.package.get_installed_packages()
    }
    return [
        {
            "fromCode": pkg.from_code,
            "fromName": pkg.from_name,
            "toCode": pkg.to_code,
            "toName": pkg.to_name,
            "packageVersion": str(pkg.package_version),
            "installed": (pkg.from_code, pkg.to_code) in installed,
        }
        for pkg in available
    ]


def install_package(from_code: str, to_code: str) -> dict:
    argostranslate.package.update_package_index()
    available = argostranslate.package.get_available_packages()
    match = next(
        (p for p in available if p.from_code == from_code and p.to_code == to_code),
        None,
    )
    if match is None:
        raise ValueError(f"No Argos Translate package found for {from_code} -> {to_code}.")
    download_path = match.download()
    argostranslate.package.install_from_path(download_path)
    argostranslate.translate.load_installed_languages()
    return {"ok": True, "fromCode": from_code, "toCode": to_code}


def uninstall_package(from_code: str, to_code: str) -> dict:
    installed = argostranslate.package.get_installed_packages()
    match = next(
        (p for p in installed if p.from_code == from_code and p.to_code == to_code),
        None,
    )
    if match is None:
        raise ValueError(f"Package {from_code} -> {to_code} is not installed.")
    argostranslate.package.uninstall(match)
    argostranslate.translate.load_installed_languages()
    return {"ok": True, "fromCode": from_code, "toCode": to_code}

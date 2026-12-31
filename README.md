# Gestion de tournage

Dépôt des mises à jour automatiques de l'application Mac « Gestion de tournage ».

- `mac/index.html` : dernière version de l'application
- `tests/` : contrôles automatiques à lancer avant chaque version (`python3 tests/controles.py mac/index.html`)
- `mac/version.json` : numéro de version, contrôle d'intégrité (SHA-256) et notes

L'application Mac vérifie ce dossier au démarrage, puis chaque heure, et propose la mise à jour.

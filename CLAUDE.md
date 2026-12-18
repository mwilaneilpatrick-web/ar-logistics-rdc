# Règles de travail (mémoire permanente)

- Ne JAMAIS passer par l'agent Lovable (send_message, backfill IA /admin/translations, etc.) : ça consomme des crédits.
  Pour toutes les tâches et tous les projets, appliquer les modifications directement :
  - code → git (commit/push sur GitHub ; Lovable se synchronise depuis `main`) ;
  - base de données → outil `mcp__Lovable__query_database` (SQL direct, sans crédits d'agent).
- Les permissions `query_database` sont toujours autorisées (pas de demande).
- Les migrations SQL (`supabase/migrations/`) vont directement sur `main` et sont appliquées en base sans demander.
- Les autres changements de code : branche dédiée, demander avant de fusionner sur `main`.
- Répondre à l'utilisateur en français.

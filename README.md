# CalKula (كالكولا)

Application mobile **Android & iOS** (React Native + Expo) dédiée aux calculs de paie et finance au Maroc (**Barème LF 2025/2026**), bilingue **Français / العربية**.

## Fonctionnalités principales

- **Simulateur de Paie Maroc (`Brut ↔ Net`)** :
  - **CNSS** : `4,48%` plafonné à `6 000 DH/mois` (`268,80 DH` max) + part patronale.
  - **AMO** : `2,26%` salarié / `4,11%` employeur (sans plafond).
  - **CIMR** : régimes **Al Kamil** (sur le total) et **Al Mounassib** (tranche > `6 000 DH`), taux de `3%` à `12%`.
  - **IR (Loi de Finances 2025/2026)** : frais professionnels (`35%` ≤ `78 000 DH/an`, sinon `25%`, plafond `35 000 DH/an`), barème progressif (`0%` → `37%`), déduction pour charges de famille (`600 DH/an` soit `50 DH/mois` par personne, max `6`).
  - **Options avancées** : prime d'ancienneté (Code du Travail), primes imposables, indemnités exonérées, mutuelle, et coût total employeur.
- **Outils Financiers Automatiques** :
  - **Crédit & Prêt** : mensualité, assurance, taux d'endettement (alerte 40%), tableau d'amortissement annuel.
  - **TVA & Auto-Entrepreneur** : conversion `HT ↔ TTC` (`7%`, `10%`, `14%`, `20%`) et impôt Auto-Entrepreneur (`0,5%` commerce / `1%` services + suivi plafond).
  - **Épargne & Intérêts Composés** : projection de capital année par année.
  - **Heures Sup & Congés Payés** : majorations `+25%`, `+50%`, `+100%` (base `191 h/mois`) et estimation de congé (`1,5 j/mois`).
  - **Calculatrice Universelle** : évaluation mathématique en temps réel.
- **Confort d'utilisation** : Historique local, partage de fiches récapitulatives, mode Sombre/Clair, et changement instantané **FR ↔ العربية**.

## Démarrer en local

```bash
npm install
npx expo start
```

- Scannez le QR code avec **Expo Go** sur Android ou iOS.
- Pour tester sur navigateur : `npm run web`

## Tests & Vérifications

```bash
npm run doctor
npm run typecheck
npm test
```

## Générer un APK Android ou IPA iOS (EAS Build)

```bash
npx eas-cli@latest login
npm run build:apk
```

Pour générer un AAB Play Store ou un build iOS :

```bash
npm run build:aab
npm run build:ios
```

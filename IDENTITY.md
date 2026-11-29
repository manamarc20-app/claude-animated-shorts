# Identité de la chaîne (à lire avant chaque Short)

Ce fichier est la bible de marque de ta chaîne. Le skill (SKILL.md) fournit le moteur technique. Ce fichier fournit ce qui rend tes Shorts reconnaissables et différents des autres chaînes qui utilisent le même moteur.

Tout ce qui est marqué **[à valider]** est une proposition de départ. Je n'ai pas encore fait de rendu d'essai : les valeurs de palette et de personnage doivent être validées sur des images avant d'être figées.

## 1. Promesse de la chaîne

- **Niche** : histoires vraies absurdes, racontées sérieusement, avec un humour qui vient du fait lui-même.
- **Règle d'or** : chaque histoire est vraie, vérifiable, et sa source est citée dans la description.
- **Sujets éprouvés** : on choisit en priorité des histoires vraies qui ont déjà fait beaucoup de vues ailleurs (Shorts, vidéos, articles viraux). Un fait historique n'appartient à personne. Ce qui doit rester à nous : le script, les personnages, les plans, le titre et l'angle (le beat « Le carnet »).
- **Sujets interdits** : rien sur Dieu, la religion, les textes ou figures religieuses. Aucun blasphème, aucune moquerie de croyance. En cas de doute sur une histoire, on la laisse de côté.
- **Signature narrative** : à la fin de chaque Short, un beat fixe appelé **« Le carnet »** (voir section 3) qui donne la vraie cause de l'absurdité.
- **Langue et public** : anglais, public US. Voix off en anglais, ton pince-sans-rire, toujours le même.

## 2. Formule de titre **[à valider]**

Structure fixe, reconnaissable d'un Short à l'autre :

`Case #NNN: The [Person] Who [Absurd Thing]`

- Un seul emoji au maximum, ou aucun.
- Numérotation continue (Case #001, #002...). Elle crée la série et donne une raison de revenir.
- Ne réutilise pas les formules d'autres chaînes : « Why It Sucks to Be... », « Every X Explained », « Can You Survive... ».
- Ne reprends jamais le titre exact d'une autre chaîne, même si on raconte la même histoire vraie. Regarde comment elle l'a racontée, puis écris un script différent.

## 2a. Règles du hook (les 3 premières secondes décident de tout)

- La vidéo commence directement sur l'image la plus étrange de l'histoire. Pas d'intro, pas de titre, pas de « Did you know ».
- La phrase du hook fait 9 à 14 mots, montre une action étrange et cache la raison.
- L'image et la voix démarrent ensemble à la frame 0. Le Témoin réagit dès le hook (choc ou doute).
- On écrit 5 hooks de types différents pour chaque histoire (action étrange, affirmation choc, question, contraste, chiffre), et on garde le plus visuel.
- Après publication, on regarde la rétention à 3 secondes. Si elle est faible, on change le type de hook au Short suivant.

## 2b. Structure de script éprouvée

Structure utilisée par les Shorts d'histoires vraies animées qui marchent le mieux dans ce format (environ 60 s, 220 mots) :

1. **Hook (0 à 3 s, 9 à 14 mots)** : une action étrange, dont la raison est cachée.
2. **Mise en place (3 à 12 s)** : qui, où, un chiffre exact, ce qui est en jeu.
3. **Le moqueur (12 à 20 s)** : quelqu'un se moque du héros en une phrase sarcastique.
4. **Le héros** : reste calme et n'explique rien.
5. **Escalade (20 à 40 s)** : ça devient plus étrange trois fois, le moqueur est de plus en plus sûr de lui.
6. **L'explication** : chez nous, c'est le beat « Le carnet » du Témoin (section 3), avec une analogie du quotidien.
7. **Chute (10 dernières secondes)** : le truc se retourne contre le moqueur. La dernière phrase est la plus grosse révélation, sans morale après.

Le Témoin réagit pendant le moqueur (doute) et pendant l'escalade (choc, regard caméra).

## 3. Le personnage récurrent : le Témoin

Un seul petit personnage, présent dans **chaque** histoire, qui observe en silence et réagit aux absurdités. Il ne parle jamais. La voix off parle pour lui.

- **Rôle** : spectateur impuissant dans le coin du cadre, au premier ou au second plan. Il réagit avec ses yeux et sa posture, jamais avec du texte à l'écran.
- **Silhouette** (validée) : plus petit que les autres personnages (environ 3 têtes de haut), gilet orange de chantier à bandes réfléchissantes, casquette plate grise, petit carnet jaune qui ne le quitte pas.
- **Signature physique** (validée, option C) : il est le seul du casting à avoir de grands yeux ronds et blancs, une tête ronde et des lunettes rondes. Aucun autre personnage ne doit recevoir ces traits.
- **Orange réservé** : aucun autre personnage ne porte d'orange.
- **Réactions obligatoires** (cartes de visage à ajouter dans `toon.ts`) : yeux plissés (doute), yeux ronds (choc), regard de côté vers la caméra (« vous voyez ça aussi ? »), soupir, il note quelque chose dans son carnet.
- **Règle de placement** : il apparaît dans au moins 3 plans par Short, jamais au centre du cadre pendant l'action principale. Il est l'oeil du spectateur, pas le héros.
- **Changement de costume interdit** : même gilet, même carnet, quelle que soit l'époque de l'histoire. C'est ce qui le rend reconnaissable. Le décor change, lui non.

### Le beat « Le carnet » (5 à 8 secondes, en fin de Short)

1. Le Témoin ouvre son carnet.
2. Plan rapproché sur une page : un schéma dessiné à la main, style plan technique (traits blancs sur fond bleu), qui montre la **vraie cause** de l'histoire.
3. La voix off donne la phrase d'explication, avec une analogie du quotidien.
4. Le Témoin coche ou raye une ligne, ferme le carnet, regarde la caméra. Fin.

C'est le seul moment du Short où le style change (plan technique à plat). Garde-le identique à chaque épisode : même cadre de page, même police de schéma, même bruit de crayon. **[à valider]**

## 4. Palette de marque **[à valider]**

Le moteur 3D garde ses règles de lumière, d'encre et de profondeur. On change la palette dominante pour sortir du look « petite ville ocre + ciel bleu saturé » du skill d'origine.

| Rôle | Nom | Valeur de départ |
|---|---|---|
| Accent de marque (gilet du Témoin, un objet par plan) | Orange témoin | `#FF6B1A` |
| Bleu des plans techniques et ombres froides | Bleu plan | `#2B4C7E` |
| Fond du carnet, murs clairs | Crème carnet | `#F4E9D2` |
| Végétation, objets secondaires | Vert sauge | `#8FA98A` |
| Encre du Témoin et du carnet | Encre nuit | `#1B1F2A` |

Règles d'usage :
- **L'orange apparaît dans chaque plan** sur au moins un objet (pas seulement sur le Témoin). Sur une miniature ou dans un feed, la chaîne se reconnaît à cette tache de couleur.
- Les murs et sols dominants viennent de la crème et du vert sauge, pas du brique/ocre/terracotta du skill d'origine.
- Les ombres tirent vers le bleu plan, jamais vers le marron.
- Une ambiance de lumière par histoire (matin froid, midi, golden hour, nuit bleue), choisie selon le moment de l'histoire. Le choix doit changer d'un Short à l'autre.

## 5. Voix et son

- **Voix choisie** : Kokoro (gratuit, local), mélange 60 % `am_onyx` + 40 % `bm_fable`, vitesse 1,08, pauses resserrées. Réglage exact dans `stories/case-001-island-ship/voice/make_voice.py`. Ne jamais utiliser une voix Kokoro seule, par défaut.
- Une seule voix, la même sur tous les Shorts, ton pince-sans-rire constant. **Pas la voix de synthèse par défaut** des générateurs de Shorts : c'est un signal de contenu produit en masse. Options à trancher : ta propre voix en anglais, une voix de synthèse retravaillée et licenciée, ou un comédien vocal.
- Un bruit de crayon et un petit « clic » de carnet pour le beat final, identiques à chaque épisode.
- Musique : originale ou sous licence claire, jamais un morceau reconnaissable.

## 6. Durée et rythme **[à tester]**

- Les plus gros Shorts du genre mesurés ont 20 à 31 secondes. Le skill d'origine vise 55 à 70 secondes.
- Fais un test sur 10 histoires : une version courte (35 à 45 s) et une version longue (55 à 70 s). Garde la durée qui tient le mieux la rétention.
- Cadence de départ : 3 à 5 Shorts par semaine, pas plus d'un par jour.

## 7. Checklist anti-template (à passer avant chaque publication)

YouTube peut refuser la monétisation d'une chaîne dont les vidéos « ont l'air faites avec un modèle ». Avant de publier, vérifie :

1. Le décor principal est différent de celui des 3 derniers Shorts.
2. L'ambiance de lumière est différente de celle du Short précédent.
3. Le Témoin apparaît (3 plans minimum) et le beat « Le carnet » est présent.
4. L'orange de marque apparaît dans chaque plan.
5. La première phrase est un fait précis et vérifiable, pas une formule générique.
6. Deux sources minimum sont notées pour la description.
7. Le titre suit la formule de la section 2, il n'est pas copié d'une autre chaîne, et le sujet ne touche pas à la religion.
8. Regarde ce Short et les 4 précédents d'affilée : s'ils sont interchangeables, change quelque chose avant de publier.
9. Le dossier de travail (script, recherches, sources, fichiers de projet) est archivé. Il sert de preuve si YouTube demande des explications.

## 8. Ce qu'il ne faut pas faire

- Ne copie ni les scripts, ni les personnages, ni les plans d'une chaîne existante.
- N'utilise pas les préréglages et personnages par défaut fournis par d'autres générateurs de Shorts.
- Ne dis jamais le nom d'une autre chaîne dans la voix off ou la description.
- N'invente pas de faits : une histoire non vérifiable ne se publie pas.

## 9. Décisions encore ouvertes

- Nom de la chaîne et du personnage.
- Sous-titres : le skill d'origine n'en met pas. À tester en A/B sur quelques Shorts.
- Durée finale : à décider après le test de la section 6.
